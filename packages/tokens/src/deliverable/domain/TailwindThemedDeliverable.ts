import { Dictionary } from '../../dictionary/domain/Dictionary.js';
import { Deliverable } from './Deliverable.js';

type Options = {
  additionalDictionaries?: Dictionary[];
  /** The two themes with the tokens of the contrast mode applied. */
  contrast?: { light: Dictionary; dark: Dictionary };
};

type Variable = {
  declaration: string;
  /** Tailwind copies a shadow of the theme into its utility, where no later block can change it. */
  outsideTheme: boolean;
};

export class TailwindThemedDeliverable implements Deliverable {
  constructor(
    private readonly lightDictionary: Dictionary,
    private readonly darkDictionary: Dictionary,
    private readonly options: Options = {},
  ) {}

  public static fromDictionaries(
    lightDictionary: Dictionary,
    darkDictionary: Dictionary,
    options: Options = {},
  ): Deliverable {
    return new this(lightDictionary, darkDictionary, options);
  }

  toString(): string {
    const variables = this.variables(this.lightDictionary, this.darkDictionary);

    const INDENTATION = '  ';
    const EMPTY_NEW_LINE = '\n';

    const declarations = (outsideTheme: boolean) =>
      variables
        .filter((variable) => variable.outsideTheme === outsideTheme)
        .map((variable) => INDENTATION + variable.declaration);

    return `@theme {
${declarations(false).join('\n')}
}

:root {
${[`${INDENTATION}color-scheme: light;`, ...declarations(true)].join('\n')}
}

[data-theme="dark"] {
${INDENTATION}color-scheme: dark;
}${EMPTY_NEW_LINE}${this.contrastBlocks()}`;
  }

  /** The tokens that the contrast mode changes, for the system setting and for `data-contrast="more"`. */
  private contrastBlocks(): string {
    const contrast = this.options.contrast;
    if (!contrast) return '';

    const changed = this.pathsChangedByContrast();

    const variables = this.variables(
      contrast.light.pick(changed),
      contrast.dark.pick(changed),
      [contrast.light, contrast.dark],
    );

    const declarations = (indentation: string) =>
      variables
        .map((variable) => indentation + variable.declaration)
        .join('\n');

    return `
@media (prefers-contrast: more) {
  :root:not([data-contrast="no-preference"]) {
${declarations('    ')}
  }
}

:root[data-contrast="more"],
[data-contrast="more"] {
${declarations('  ')}
}
`;
  }

  private pathsChangedByContrast(): string[] {
    const contrast = this.options.contrast;
    if (!contrast) return [];

    const additional = this.options.additionalDictionaries ?? [];

    return [
      ...new Set([
        ...contrast.light.changedPaths(this.lightDictionary, additional),
        ...contrast.dark.changedPaths(this.darkDictionary, additional),
      ]),
    ];
  }

  private variables(
    lightDictionary: Dictionary,
    darkDictionary: Dictionary,
    aliasTargets: [Dictionary, Dictionary] = [lightDictionary, darkDictionary],
  ): Variable[] {
    const flatten = (dictionaries: Dictionary[]) =>
      dictionaries.reduce<Record<string, unknown>>(
        (accumulator, dictionary) => ({
          ...accumulator,
          ...dictionary.flat(),
        }),
        {},
      );

    const additional = this.options.additionalDictionaries ?? [];
    const allLightTokens = flatten([...additional, aliasTargets[0]]);
    const allDarkTokens = flatten([...additional, aliasTargets[1]]);

    const lightTokens = lightDictionary.flat();
    const darkTokens = darkDictionary.flat();
    const types = new Map(
      lightDictionary.tokens().map((token) => [token.path, token.$type]),
    );
    const changedByContrast = this.pathsChangedByContrast();

    return Object.entries(lightTokens).map(([key, lightValue]) => {
      let variableName = key.replace(/\./g, '-');

      if (variableName.startsWith('scale')) {
        variableName = `spacing-${variableName}`;
      }

      if (variableName.startsWith('font-line-height-')) {
        variableName = variableName.replace('font-line-height-', 'leading-');
      }

      const darkValue = darkTokens[key];

      if (darkValue === undefined) {
        throw new Error(
          `Failed to create TailwindThemedDeliverable; Dark mode value missing for token: ${key}`,
        );
      }

      const resolvedLightValue = this.resolveAliasedTokenValue(
        lightValue,
        allLightTokens,
      );
      const resolvedDarkValue = this.resolveAliasedTokenValue(
        darkValue,
        allDarkTokens,
      );

      if (types.get(key) === 'shadow') {
        const shadow = this.shadow(
          resolvedLightValue.toString(),
          resolvedDarkValue.toString(),
        );

        return {
          declaration: `--${variableName}: ${shadow.value};`,
          outsideTheme: !shadow.sameLengths || changedByContrast.includes(key),
        };
      }

      const formattedLightValue = this.formatValue(
        resolvedLightValue,
        variableName,
      );

      if (variableName.startsWith('color-')) {
        const formattedDarkValue = this.formatValue(
          resolvedDarkValue,
          variableName,
        );

        return {
          declaration: `--${variableName}: light-dark(${formattedLightValue}, ${formattedDarkValue});`,
          outsideTheme: false,
        };
      }

      return {
        declaration: `--${variableName}: ${formattedLightValue};`,
        outsideTheme: false,
      };
    });
  }

  /**
   * One shadow for both themes. light-dark() only takes colors, so it switches the color
   * of each layer. When the themes differ in more than the colors, every theme gets
   * its own layers, which are transparent in the other theme.
   */
  private shadow(
    light: string,
    dark: string,
  ): { value: string; sameLengths: boolean } {
    const layers = (value: string) =>
      value.split(', ').map((layer) => {
        const startOfColor = layer.lastIndexOf(' ') + 1;

        return {
          lengths: layer.slice(0, startOfColor),
          color: layer.slice(startOfColor),
        };
      });

    const ofLight = layers(light);
    const ofDark = layers(dark);

    const sameLengths =
      ofLight.length === ofDark.length &&
      ofLight.every((layer, index) => layer.lengths === ofDark[index]?.lengths);

    if (sameLengths) {
      const value = ofLight
        .map((layer, index) => {
          const darkColor = ofDark[index]?.color ?? layer.color;

          return (
            layer.lengths +
            (layer.color === darkColor
              ? layer.color
              : `light-dark(${layer.color}, ${darkColor})`)
          );
        })
        .join(', ');

      return { value, sameLengths };
    }

    const value = [
      ...ofLight.map(
        (layer) => `${layer.lengths}light-dark(${layer.color}, transparent)`,
      ),
      ...ofDark.map(
        (layer) => `${layer.lengths}light-dark(transparent, ${layer.color})`,
      ),
    ].join(', ');

    return { value, sameLengths };
  }

  private formatValue(value: string | number, variableName: string): string {
    if (typeof value === 'string' && value.startsWith('#')) {
      return value;
    }

    if (typeof value === 'number') {
      if (!variableName.includes('weight')) {
        return `${(value / 16).toString()}rem`;
      }

      return value.toString();
    }

    return `'${value}'`;
  }

  private resolveAliasedTokenValue(
    value: string | number,
    tokens: Record<string, unknown>,
  ): string | number {
    const itIsAnAliasedToken =
      typeof value === 'string' && /^\{[^{}]+\}$/.test(value);

    if (itIsAnAliasedToken) {
      const pathToAliasedTokenValue = value.replace('{', '').replace('}', '');
      const resolvedValue = tokens[pathToAliasedTokenValue];

      if (
        typeof resolvedValue !== 'string' &&
        typeof resolvedValue !== 'number'
      ) {
        throw new Error(
          `Failed to create TailwindThemedDeliverable; Could not resolve value of aliased token: ${pathToAliasedTokenValue}`,
        );
      }

      // The value can be an alias again, or a shadow with an alias in one of its layers
      return this.resolveAliasedTokenValue(resolvedValue, tokens);
    }

    if (typeof value === 'string') {
      return value.replace(/\{([^{}]+)\}/g, (alias) =>
        this.resolveAliasedTokenValue(alias, tokens).toString(),
      );
    }

    return value;
  }
}
