import { isObject, set } from '../../common/domain/utils/object.js';
import { kebabCase } from '../../common/domain/utils/string.js';
import { FigmaApiResponse } from '../../figma/infrastructure/FigmaApi.js';
import { Color } from './Color.js';

type DictionaryValue = {
  $value: string | number;
  $type: string;
  $description?: string;
  $deprecated?: string | boolean;
};

type DictionaryTree = {
  [key: string]: DictionaryValue | DictionaryTree;
};

export class Dictionary {
  private constructor(public readonly value: DictionaryTree) {}

  public static fromFigmaApiResponse(
    response: FigmaApiResponse,
    options: {
      mode: string;
      remoteFiles?: FigmaApiResponse[];
      onWarning?: (message: string) => void;
    },
  ): Dictionary {
    const modeIdByCollection = new Map<string, string>();

    for (const collection of Object.values(response.meta.variableCollections)) {
      const modeId = collection.modes.find(
        (mode) => mode.name === options.mode,
      )?.modeId;

      if (modeId) {
        modeIdByCollection.set(collection.id, modeId);
      } else {
        options.onWarning?.(
          `Skipped the collection "${collection.name}"; It has no mode with the name "${options.mode}".`,
        );
      }
    }

    if (modeIdByCollection.size === 0)
      throw new Error(
        `Failed to create Dictionary; Could not find mode with the name "${options.mode}"`,
      );

    const variables = Object.values(
      response.meta.variables,
    ).reduce<DictionaryTree>((accumulator, variable) => {
      const modeId = modeIdByCollection.get(variable.variableCollectionId);
      if (!modeId) return accumulator;

      const rawValue = variable.valuesByMode[modeId];

      const isStringValue = variable.resolvedType === 'STRING';
      if (isStringValue) {
        set(accumulator, kebabCase(variable.name), {
          $value: rawValue,
          $type: variable.resolvedType.toLocaleLowerCase(),
          $description: variable.description,
        });
      }

      const isFloatValue = variable.resolvedType === 'FLOAT';
      if (isFloatValue) {
        set(accumulator, kebabCase(variable.name), {
          $value: rawValue,
          $type: variable.resolvedType.toLocaleLowerCase(),
          $description: variable.description,
        });
      }

      const isColorValue =
        variable.resolvedType === 'COLOR' &&
        typeof rawValue === 'object' &&
        'r' in rawValue;

      if (isColorValue) {
        set(accumulator, kebabCase(variable.name), {
          $value: Color.fromRGB(
            rawValue.r * 255,
            rawValue.g * 255,
            rawValue.b * 255,
            rawValue.a,
          ).toHex(),
          $type: variable.resolvedType.toLocaleLowerCase(),
          $description: variable.description,
        });
      }

      const isAliasedValue = typeof rawValue === 'object' && 'type' in rawValue;
      if (isAliasedValue) {
        const pathToAliasedToken = [
          response,
          ...(options.remoteFiles ?? []),
        ].reduce<undefined | string>((accumulator, remoteFile) => {
          if (accumulator) return accumulator;

          const referencingVariableFromSameFile = !rawValue.id.includes('/');
          if (referencingVariableFromSameFile) {
            const resolvedVariable = Object.values(
              remoteFile.meta.variables,
            ).find((variable) => variable.id === rawValue.id);

            if (!resolvedVariable) return undefined;

            return kebabCase(resolvedVariable.name);
          }

          const START_OF_KEY = 11;
          const END_OF_KEY = 51;
          const variableKey = rawValue.id.slice(START_OF_KEY, END_OF_KEY);

          const resolvedVariable = Object.values(
            remoteFile.meta.variables,
          ).find((variable) => variable.key === variableKey);

          if (!resolvedVariable) return undefined;

          return kebabCase(resolvedVariable.name);
        }, undefined);

        if (!pathToAliasedToken)
          throw new Error(
            `Failed to resolve aliased Token; Could not find token with the id "${rawValue.id}".`,
          );

        set(accumulator, kebabCase(variable.name), {
          $value: `{${pathToAliasedToken}}`,
          $type: variable.resolvedType.toLocaleLowerCase(),
          $description: variable.description,
        });
      }

      return accumulator;
    }, {});

    return new this(variables);
  }

  public static fromJSON(json: string): Dictionary {
    return new this(JSON.parse(json) as DictionaryTree);
  }

  /**
   * Reads a file in the Design Tokens format 2025.10 and reduces every value to a hex color, a number of pixels or a string.
   * A shadow becomes the value of `box-shadow`; an alias inside one of its layers stays an alias.
   */
  public static fromDesignTokens(json: string): Dictionary {
    function convert(
      input: Record<string, unknown>,
      path: string[],
      inheritedType?: string,
    ): DictionaryTree {
      const groupType =
        typeof input.$type === 'string' ? input.$type : inheritedType;

      return Object.entries(input).reduce<DictionaryTree>(
        (accumulator, [key, node]) => {
          if (key.startsWith('$') || !isObject(node)) return accumulator;

          const child = node as Record<string, unknown>;
          const name = [...path, key];

          if (!('$value' in child)) {
            accumulator[key] = convert(child, name, groupType);
            return accumulator;
          }

          const type =
            typeof child.$type === 'string' ? child.$type : groupType;

          if (!type) {
            throw new Error(
              `Failed to create Dictionary; The token "${name.join('.')}" has no type.`,
            );
          }

          accumulator[key] = {
            $value: toPlainValue(child.$value, name.join('.')),
            $type: type,
            ...(typeof child.$description === 'string' && {
              $description: child.$description,
            }),
            ...((typeof child.$deprecated === 'string' ||
              typeof child.$deprecated === 'boolean') && {
              $deprecated: child.$deprecated,
            }),
          };

          return accumulator;
        },
        {},
      );
    }

    return new this(convert(JSON.parse(json) as Record<string, unknown>, []));
  }

  public static merge(...dictionaries: Dictionary[]): Dictionary {
    function mergeTrees(
      target: DictionaryTree,
      source: DictionaryTree,
    ): DictionaryTree {
      return Object.entries(source).reduce<DictionaryTree>(
        (accumulator, [key, node]) => {
          const existing = accumulator[key];
          const bothAreGroups =
            existing && !('$value' in existing) && !('$value' in node);

          accumulator[key] = bothAreGroups
            ? mergeTrees(existing as DictionaryTree, node as DictionaryTree)
            : node;

          return accumulator;
        },
        { ...target },
      );
    }

    return new this(
      dictionaries.reduce<DictionaryTree>(
        (accumulator, dictionary) => mergeTrees(accumulator, dictionary.value),
        {},
      ),
    );
  }

  public toJSON() {
    const EMPTY_NEW_LINE = '\n';

    return JSON.stringify(this.value, null, 2) + EMPTY_NEW_LINE;
  }

  /** Every token with its path, plain value, type and notes. */
  public tokens() {
    function collect(
      input: DictionaryTree,
      path: string[],
    ): (DictionaryValue & { path: string })[] {
      return Object.entries(input).flatMap(([key, node]) =>
        '$value' in node
          ? [{ ...(node as DictionaryValue), path: [...path, key].join('.') }]
          : collect(node, [...path, key]),
      );
    }

    return collect(this.value, []);
  }

  /** A dictionary that holds only the tokens with the given paths. */
  public pick(paths: string[]): Dictionary {
    const wanted = new Set(paths);

    return new Dictionary(
      this.tokens()
        .filter((token) => wanted.has(token.path))
        .reduce<DictionaryTree>((accumulator, { path, ...token }) => {
          set(accumulator, path, token);
          return accumulator;
        }, {}),
    );
  }

  /** A dictionary without the tokens of the given type. */
  public withoutType(type: string): Dictionary {
    return this.pick(
      this.tokens()
        .filter((token) => token.$type !== type)
        .map((token) => token.path),
    );
  }

  /** The paths of the tokens whose value differs from the other dictionary, with aliases followed through the given dictionaries. */
  public changedPaths(other: Dictionary, shared: Dictionary[] = []): string[] {
    const sharedTokens = Object.assign(
      {},
      ...shared.map((dictionary) => dictionary.flat()),
    ) as Record<string, string | number>;

    const mine = { ...sharedTokens, ...this.flat() };
    const theirs = { ...sharedTokens, ...other.flat() };

    return Object.keys(this.flat()).filter(
      (path) => resolveAlias(path, mine) !== resolveAlias(path, theirs),
    );
  }

  public flat() {
    function getToken(
      input: unknown,
      accumulator: Record<string, string | number>,
      path?: string,
    ) {
      if (isObject(input)) {
        const entries = Object.entries(input);

        for (let index = 0; index < entries.length; index++) {
          const [key, value] = entries[index] as [string, unknown];

          if (isObject(value)) {
            const newPath = `${path ?? ''}${path ? '.' : ''}${key}`;

            getToken(value, accumulator, newPath);
          }

          if (
            key === '$value' &&
            typeof path === 'string' &&
            (typeof value === 'string' || typeof value === 'number')
          ) {
            accumulator[path] = value;
          }
        }

        return accumulator;
      }

      return accumulator;
    }

    return getToken(this.value, {});
  }
}

function resolveAlias(
  path: string,
  tokens: Record<string, string | number>,
): string | number | undefined {
  const value = tokens[path];
  if (typeof value !== 'string') return value;

  const alias = WHOLE_ALIAS.exec(value)?.[1];
  if (alias) return resolveAlias(alias, tokens);

  // A shadow can point at another token from inside one of its layers
  return value.replace(EMBEDDED_ALIAS, (match, embedded: string) =>
    String(resolveAlias(embedded, tokens) ?? match),
  );
}

const WHOLE_ALIAS = /^\{([^{}]+)\}$/;
const EMBEDDED_ALIAS = /\{([^{}]+)\}/g;

function toPlainValue(value: unknown, name: string): string | number {
  if (typeof value === 'number') return value;
  if (typeof value === 'string') return value;
  if (Array.isArray(value)) {
    return value
      .map((item: unknown) =>
        isShadowLayer(item)
          ? toShadow(item as Record<string, unknown>, name)
          : item,
      )
      .join(', ');
  }

  if (isObject(value)) {
    const object = value as Record<string, unknown>;

    if ('colorSpace' in object) return toHex(object, name);
    if (isShadowLayer(object)) return toShadow(object, name);

    if (typeof object.value === 'number' && object.unit === 'px') {
      return object.value;
    }

    if (typeof object.value === 'number' && object.unit === 'rem') {
      return object.value * 16;
    }
  }

  throw new Error(
    `Failed to create Dictionary; The value of the token "${name}" is not supported.`,
  );
}

function isShadowLayer(value: unknown): boolean {
  return isObject(value) && 'offsetX' in value && 'offsetY' in value;
}

/** One layer of a shadow as CSS writes it: the lengths in pixels, then the color. */
function toShadow(layer: Record<string, unknown>, name: string) {
  const length = (key: string) => {
    const pixels = toPlainValue(layer[key], `${name}.${key}`);

    if (typeof pixels !== 'number') {
      throw new Error(
        `Failed to create Dictionary; The shadow of the token "${name}" needs a length for "${key}".`,
      );
    }

    return pixels === 0 ? '0' : `${pixels.toString()}px`;
  };

  const isAlias = typeof layer.color === 'string';
  const color = isAlias
    ? (layer.color as string)
    : toPlainValue(layer.color, `${name}.color`);

  return [
    ...(layer.inset === true ? ['inset'] : []),
    length('offsetX'),
    length('offsetY'),
    length('blur'),
    length('spread'),
    color,
  ].join(' ');
}

function toHex(value: Record<string, unknown>, name: string) {
  const alpha = typeof value.alpha === 'number' ? value.alpha : 1;

  if (typeof value.hex === 'string') {
    return Color.fromHex(value.hex, alpha).toHex();
  }

  const components = value.components;
  const isOklch =
    value.colorSpace === 'oklch' &&
    Array.isArray(components) &&
    components.length === 3;

  if (!isOklch) {
    throw new Error(
      `Failed to create Dictionary; The color of the token "${name}" needs a hex value or OKLCH components.`,
    );
  }

  const [lightness, chroma, hue] = components.map((component) =>
    typeof component === 'number' ? component : 0,
  ) as [number, number, number];

  return Color.fromOklch(lightness, chroma, hue, alpha).toHex();
}
