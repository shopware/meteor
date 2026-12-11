import type { FileSystem } from './common/domain/file-system/FileSystem.js';
import { Dictionary } from './dictionary/domain/Dictionary.js';
import {
  VariablesPlan,
  type DesiredVariable,
} from './figma/domain/VariablesPlan.js';
import type { FigmaApi } from './figma/infrastructure/FigmaApi.js';
import { Resolver } from './resolver/domain/Resolver.js';

const RESOLVER_PATH = './tokens/meteor.resolver.json';

const FIGMA_TYPES: Record<string, DesiredVariable['type']> = {
  color: 'COLOR',
  dimension: 'FLOAT',
  fontWeight: 'FLOAT',
  number: 'FLOAT',
  fontFamily: 'STRING',
};

type Options = {
  fileKey: string;
  /** Writes the changes. Without it the plan is only returned. */
  apply?: boolean;
  replaceGroups?: string[];
  deleteRemoved?: boolean;
};

/** Brings the primitive variables of a Figma file in line with the primitive token files. */
export class PushPrimitivesToFigma {
  public constructor(
    private readonly fileSystem: FileSystem,
    private readonly figmaApi: FigmaApi,
  ) {}

  public async execute(options: Options) {
    const resolver = Resolver.fromJSON(
      this.fileSystem.readFile(RESOLVER_PATH),
      RESOLVER_PATH,
    );

    const primitives = Dictionary.merge(
      ...resolver
        .setFiles()
        .map((path) =>
          Dictionary.fromDesignTokens(this.fileSystem.readFile(path)),
        ),
    );

    const plan = VariablesPlan.create(
      await this.figmaApi.getLocalVariablesOfFile(options.fileKey),
      primitives.tokens().map(toDesiredVariable),
      {
        collectionName: 'Primitives',
        modeName: 'Value',
        replaceGroups: options.replaceGroups,
        deleteRemoved: options.deleteRemoved,
      },
    );

    const applied = Boolean(options.apply) && !plan.isEmpty;
    if (applied) {
      for (const request of plan.toRequests()) {
        await this.figmaApi.postVariables(options.fileKey, request);
      }
    }

    return { plan, applied };
  }
}

function toDesiredVariable(
  token: ReturnType<Dictionary['tokens']>[number],
): DesiredVariable {
  const type = FIGMA_TYPES[token.$type];

  if (!type) {
    throw new Error(
      `Failed to push the primitives; The type "${token.$type}" of "${token.path}" has no counterpart in Figma.`,
    );
  }

  const isAlias =
    typeof token.$value === 'string' && /^\{.+\}$/.test(token.$value);

  if (isAlias) {
    throw new Error(
      `Failed to push the primitives; "${token.path}" is an alias, and aliases are not pushed yet.`,
    );
  }

  return {
    path: token.path,
    type,
    value: token.$value,
    // Figma has no field for deprecations, so the note goes into the description
    description: token.$deprecated
      ? `Deprecated: ${token.$deprecated === true ? 'There is no direct replacement.' : token.$deprecated}`
      : (token.$description ?? ''),
    hidden: Boolean(token.$deprecated),
  };
}
