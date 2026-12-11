import { Dictionary } from '../../dictionary/domain/Dictionary.js';
import { CSSDeliverable } from './CSSDeliverable.js';
import { Deliverable } from './Deliverable.js';

type Theme = {
  name: string;
  isDefault: boolean;
  dictionary: Dictionary;
  /** The theme with the tokens of the contrast mode applied. */
  contrast: Dictionary;
};

type Options = {
  additionalDictionaries?: Dictionary[];
};

const MORE = `[data-contrast='more']`;
const NOT_OPTED_OUT = `:root:not([data-contrast='no-preference'])`;

/**
 * The tokens that the contrast mode changes, once for `data-contrast="more"`
 * and once for the system setting `prefers-contrast: more`.
 */
export class ContrastCSSDeliverable implements Deliverable {
  private constructor(
    private readonly themes: Theme[],
    private readonly options: Options,
  ) {}

  public static fromThemes(themes: Theme[], options: Options = {}) {
    return new this(themes, options);
  }

  toString(): string {
    const additional = this.options.additionalDictionaries ?? [];

    // Every block sets every token that any theme changes. A block of one theme can
    // match the element of another theme, and then it must not leave a value behind.
    const changed = [
      ...new Set(
        this.themes.flatMap((theme) =>
          theme.contrast.changedPaths(theme.dictionary, additional),
        ),
      ),
    ];

    const block = (theme: Theme, selectors: string[]) =>
      CSSDeliverable.fromDictionary(theme.contrast.pick(changed), {
        selector: selectors.join(',\n'),
        additionalDictionaries: [...additional, theme.contrast],
      })
        .toString()
        .trimEnd();

    const forSystemSetting = this.themes.map((theme) => {
      const themed = `[data-theme='${theme.name}']`;

      return block(
        theme,
        theme.isDefault
          ? [NOT_OPTED_OUT]
          : [`${NOT_OPTED_OUT}${themed}`, `${NOT_OPTED_OUT} ${themed}`],
      );
    });

    const forAttribute = this.themes.map((theme) => {
      const themed = `[data-theme='${theme.name}']`;

      return block(
        theme,
        theme.isDefault
          ? [`:root${MORE}`, MORE]
          : [`${themed}${MORE}`, `${MORE} ${themed}`, `${themed} ${MORE}`],
      );
    });

    return `@media (prefers-contrast: more) {
${indent(forSystemSetting.join('\n\n'))}
}

${forAttribute.join('\n\n')}
`;
  }
}

function indent(css: string) {
  return css
    .split('\n')
    .map((line) => (line ? `  ${line}` : line))
    .join('\n');
}
