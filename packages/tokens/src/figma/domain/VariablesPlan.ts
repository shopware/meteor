import { kebabCase } from '../../common/domain/utils/string.js';
import { Color } from '../../dictionary/domain/Color.js';
import type { DesiredValue, DesiredVariable } from './DesiredVariable.js';
import type {
  FigmaApiResponse,
  FigmaVariable,
  FigmaVariableChange,
  FigmaVariableValue,
  FigmaVariablesRequest,
} from '../infrastructure/FigmaApi.js';

type Options = {
  collectionName: string;
  /**
   * Token groups, such as `color`, whose variables in Figma are moved to `legacy/`
   * and created again. Their ids stay, so aliases keep the old values.
   */
  replaceGroups?: string[];
  /** Deletes the variables that only exist in Figma. Without it they are kept. */
  deleteRemoved?: boolean;
};

type Update = {
  variable: FigmaVariable;
  desired: DesiredVariable;
  changes: ('value' | 'description' | 'hidden')[];
  /** The names of the modes whose value differs. */
  modes: string[];
};

const LEGACY_PREFIX = 'legacy/';

/** The changes that bring the variables of one Figma collection in line with the token files. */
export class VariablesPlan {
  private constructor(
    private readonly collectionId: string,
    private readonly modeIds: Map<string, string>,
    private readonly aliasIds: Map<string, string>,
    public readonly moves: FigmaVariable[],
    public readonly creates: DesiredVariable[],
    public readonly updates: Update[],
    public readonly deletes: FigmaVariable[],
    public readonly unchanged: FigmaVariable[],
    public readonly onlyInFigma: FigmaVariable[],
  ) {}

  public static create(
    response: FigmaApiResponse,
    desired: DesiredVariable[],
    options: Options,
  ): VariablesPlan {
    const collection = Object.values(response.meta.variableCollections).find(
      (candidate) => candidate.name === options.collectionName,
    );

    if (!collection) {
      throw new Error(
        `Failed to plan the push; The file has no collection with the name "${options.collectionName}".`,
      );
    }

    const existing = Object.values(response.meta.variables).filter(
      (variable) => variable.variableCollectionId === collection.id,
    );
    const replaceGroups = options.replaceGroups ?? [];
    const isReplaced = (path: string) =>
      replaceGroups.some((group) => path.startsWith(`${group}.`));

    const alreadyMoved = existing.find(
      (variable) =>
        variable.name.startsWith(LEGACY_PREFIX) &&
        isReplaced(kebabCase(variable.name.slice(LEGACY_PREFIX.length))),
    );

    if (alreadyMoved) {
      throw new Error(
        `Failed to plan the push; "${alreadyMoved.name}" shows that this group was replaced before. Run the push without replacing it.`,
      );
    }

    const moves = existing.filter((variable) =>
      isReplaced(kebabCase(variable.name)),
    );
    const byPath = new Map(
      existing
        .filter((variable) => !moves.includes(variable))
        .map((variable) => [kebabCase(variable.name), variable]),
    );

    const modeIds = new Map<string, string>();
    for (const modeName of new Set(
      desired.flatMap((token) => Object.keys(token.values)),
    )) {
      const mode = collection.modes.find(({ name }) => name === modeName);

      if (!mode) {
        throw new Error(
          `Failed to plan the push; The collection "${collection.name}" has no mode with the name "${modeName}".`,
        );
      }

      modeIds.set(modeName, mode.modeId);
    }

    const aliasIds = new Map(
      desired.map((token) => [
        token.path,
        byPath.get(token.path)?.id ?? temporaryId(token),
      ]),
    );

    const unknownAliases = [
      ...new Set(
        desired.flatMap((token) =>
          Object.values(token.values)
            .filter(isAlias)
            .filter(({ alias }) => !aliasIds.has(alias))
            .map(({ alias }) => `{${alias}} in "${token.path}"`),
        ),
      ),
    ];

    if (unknownAliases.length > 0) {
      const LIMIT = 5;
      const more = unknownAliases.length - LIMIT;

      throw new Error(
        `Failed to plan the push; ${unknownAliases.length} aliases point at variables the collection does not have: ${unknownAliases.slice(0, LIMIT).join(', ')}${more > 0 ? ` and ${more} more` : ''}.`,
      );
    }

    const creates: DesiredVariable[] = [];
    const updates: Update[] = [];
    const unchanged: FigmaVariable[] = [];

    for (const token of desired) {
      const variable = byPath.get(token.path);

      if (!variable) {
        creates.push(token);
        continue;
      }

      if (variable.resolvedType !== token.type) {
        throw new Error(
          `Failed to plan the push; "${variable.name}" is ${variable.resolvedType} in Figma and ${token.type} in the token files. Figma cannot change the type of a variable.`,
        );
      }

      const modes = Object.entries(token.values)
        .filter(([modeName, value]) => {
          const current = variable.valuesByMode[modeIds.get(modeName) ?? ''];

          return !hasValue(current, toFigmaValue(token.type, value, aliasIds));
        })
        .map(([modeName]) => modeName);

      const changes: Update['changes'] = [];
      if (modes.length > 0) changes.push('value');
      if (variable.description !== token.description) {
        changes.push('description');
      }
      if (variable.hiddenFromPublishing !== token.hidden)
        changes.push('hidden');

      if (changes.length === 0) unchanged.push(variable);
      else updates.push({ variable, desired: token, changes, modes });
    }

    const desiredPaths = new Set(desired.map((token) => token.path));
    const leftOver = existing.filter(
      (variable) =>
        !moves.includes(variable) &&
        !desiredPaths.has(kebabCase(variable.name)),
    );

    return new this(
      collection.id,
      modeIds,
      aliasIds,
      moves,
      creates,
      updates,
      options.deleteRemoved ? leftOver : [],
      unchanged,
      options.deleteRemoved ? [] : leftOver,
    );
  }

  public get isEmpty() {
    return (
      this.moves.length +
        this.creates.length +
        this.updates.length +
        this.deletes.length ===
      0
    );
  }

  /**
   * Figma checks the names of a request against the file as it is, not against the changes before them.
   * So the moves go first in a request of their own, to free the names the new variables take.
   */
  public toRequests(): FigmaVariablesRequest[] {
    const modeValues = (
      variableId: string,
      token: DesiredVariable,
      modeNames = Object.keys(token.values),
    ) =>
      modeNames.map((modeName) => ({
        variableId,
        modeId: this.modeIds.get(modeName) ?? '',
        value: toFigmaValue(
          token.type,
          token.values[modeName] ?? '',
          this.aliasIds,
        ),
      }));

    const moves: FigmaVariableChange[] = this.moves.map((variable) => ({
      action: 'UPDATE' as const,
      id: variable.id,
      name: LEGACY_PREFIX + variable.name,
    }));

    const variables: FigmaVariableChange[] = [
      ...this.creates.map((token) => ({
        action: 'CREATE' as const,
        id: temporaryId(token),
        name: token.path.replaceAll('.', '/'),
        variableCollectionId: this.collectionId,
        resolvedType: token.type,
        description: token.description,
        hiddenFromPublishing: token.hidden,
      })),
      ...this.updates
        .filter(({ changes }) => changes.some((change) => change !== 'value'))
        .map(({ variable, desired, changes }) => ({
          action: 'UPDATE' as const,
          id: variable.id,
          ...(changes.includes('description') && {
            description: desired.description,
          }),
          ...(changes.includes('hidden') && {
            hiddenFromPublishing: desired.hidden,
          }),
        })),
      ...this.deletes.map((variable) => ({
        action: 'DELETE' as const,
        id: variable.id,
      })),
    ];

    const variableModeValues = [
      ...this.creates.flatMap((token) => modeValues(temporaryId(token), token)),
      ...this.updates.flatMap(({ variable, desired, modes }) =>
        modeValues(variable.id, desired, modes),
      ),
    ];

    return [
      { variables: moves, variableModeValues: [] },
      { variables, variableModeValues },
    ].filter(
      (request) =>
        request.variables.length > 0 || request.variableModeValues.length > 0,
    );
  }

  public toReport(): string {
    const names = (list: string[]) => {
      const LIMIT = 6;
      const shown = list.slice(0, LIMIT).join(', ');

      return list.length > LIMIT
        ? `${shown} and ${list.length - LIMIT} more`
        : shown;
    };

    const rows: [string, string[]][] = [
      [`move to ${LEGACY_PREFIX}`, this.moves.map((variable) => variable.name)],
      ['create', this.creates.map((token) => token.path.replaceAll('.', '/'))],
      [
        'update',
        this.updates.map(
          ({ variable, changes }) => `${variable.name} (${changes.join(', ')})`,
        ),
      ],
      ['delete', this.deletes.map((variable) => variable.name)],
      ['unchanged', this.unchanged.map((variable) => variable.name)],
      [
        'only in Figma, kept',
        this.onlyInFigma.map((variable) => variable.name),
      ],
    ];

    return rows
      .map(
        ([label, list]) =>
          `${label.padEnd(20)}${String(list.length).padStart(4)}${list.length > 0 ? `   ${names(list)}` : ''}`,
      )
      .join('\n');
  }
}

function temporaryId(token: DesiredVariable) {
  return `new:${token.path}`;
}

function isAlias(value: DesiredValue): value is { alias: string } {
  return typeof value === 'object';
}

function hasValue(
  current: FigmaVariable['valuesByMode'][string] | undefined,
  desired: FigmaVariableValue,
) {
  if (typeof desired !== 'object') return current === desired;
  if (typeof current !== 'object') return false;

  if ('id' in desired) return 'id' in current && current.id === desired.id;
  if (!('r' in current)) return false;

  // Figma stores channels as 32 bit floats, so colors are compared as hex values
  const toHex = (color: { r: number; g: number; b: number; a: number }) =>
    Color.fromRGB(color.r * 255, color.g * 255, color.b * 255, color.a).toHex();

  return toHex(current) === toHex(desired);
}

function toFigmaValue(
  type: DesiredVariable['type'],
  value: DesiredValue,
  aliasIds: Map<string, string>,
): FigmaVariableValue {
  if (isAlias(value)) {
    return { type: 'VARIABLE_ALIAS', id: aliasIds.get(value.alias) ?? '' };
  }

  if (type !== 'COLOR') return value;

  const hex = String(value);
  const channel = (start: number) =>
    parseInt(hex.slice(start, start + 2), 16) / 255;

  return {
    r: channel(1),
    g: channel(3),
    b: channel(5),
    a: hex.length === 9 ? channel(7) : 1,
  };
}
