import type { FileSystem } from './common/domain/file-system/FileSystem.js';
import { Dictionary } from './dictionary/domain/Dictionary.js';
import { ContrastCSSDeliverable } from './deliverable/domain/ContrastCSSDeliverable.js';
import { CSSDeliverable } from './deliverable/domain/CSSDeliverable.js';
import { TailwindDeliverable } from './deliverable/domain/TailwindDeliverable.js';
import { TailwindThemedDeliverable } from './deliverable/domain/TailwindThemedDeliverable.js';
import { Resolver } from './resolver/domain/Resolver.js';

const RESOLVER_PATH = './tokens/meteor.resolver.json';

/** The context `<theme>-contrast` holds the theme in the contrast mode. */
const CONTRAST_SUFFIX = '-contrast';

export class GenerateDeliverables {
  public constructor(private readonly fileSystem: FileSystem) {}

  public execute() {
    const resolver = Resolver.fromJSON(
      this.fileSystem.readFile(RESOLVER_PATH),
      RESOLVER_PATH,
    );

    const primitives = this.readDictionary(resolver.setFiles());
    const contexts = resolver.contexts('theme').map((context) => ({
      ...context,
      dictionary: this.readDictionary(context.files),
    }));

    const themes = contexts
      .filter((context) => !context.name.endsWith(CONTRAST_SUFFIX))
      .map((context) => ({
        name: context.name,
        isDefault: context.isDefault,
        dictionary: context.dictionary,
        contrast: contexts.find(
          (candidate) => candidate.name === context.name + CONTRAST_SUFFIX,
        )?.dictionary,
        css: '',
        selector: context.isDefault
          ? ':root'
          : `[data-theme='${context.name}']`,
      }));

    const unknownContrast = contexts.find(
      (context) =>
        context.name.endsWith(CONTRAST_SUFFIX) &&
        !themes.some((theme) => theme.name + CONTRAST_SUFFIX === context.name),
    );

    if (unknownContrast) {
      throw new Error(
        `Failed to generate deliverables; The context "${unknownContrast.name}" has no theme it belongs to.`,
      );
    }

    this.fileSystem.saveFile(
      './deliverables/foundation/primitives.css',
      CSSDeliverable.fromDictionary(primitives).toString(),
    );

    this.fileSystem.saveFile(
      './deliverables/tailwind.css',
      TailwindDeliverable.fromDictionary(primitives).toString(),
    );

    themes.forEach((theme) => {
      theme.css = CSSDeliverable.fromDictionary(theme.dictionary, {
        selector: theme.selector,
        additionalDictionaries: [primitives],
      }).toString();

      // These paths are public and stay, next to tokens.css
      this.fileSystem.saveFile(
        `./deliverables/administration/${theme.name}.css`,
        theme.css,
      );
    });

    const contrastThemes = themes.flatMap((theme) =>
      theme.contrast ? [{ ...theme, contrast: theme.contrast }] : [],
    );
    const contrastCss = contrastThemes.length
      ? ContrastCSSDeliverable.fromThemes(contrastThemes, {
          additionalDictionaries: [primitives],
        }).toString()
      : undefined;

    if (contrastCss) {
      // For everyone who loads the themes through the administration paths
      this.fileSystem.saveFile('./deliverables/contrast.css', contrastCss);
    }

    this.fileSystem.saveFile(
      './deliverables/tokens.css',
      [...themes.map((theme) => theme.css), contrastCss]
        .filter((css) => css !== undefined)
        .join('\n'),
    );

    const light = this.theme(themes, 'light');
    const dark = this.theme(themes, 'dark');

    const tailwindTheme = TailwindThemedDeliverable.fromDictionaries(
      light.dictionary,
      dark.dictionary,
      {
        additionalDictionaries: [primitives],
        // A theme without a contrast context stays as it is in the contrast mode
        contrast:
          light.contrast || dark.contrast
            ? {
                light: light.contrast ?? light.dictionary,
                dark: dark.contrast ?? dark.dictionary,
              }
            : undefined,
      },
    ).toString();

    this.fileSystem.saveFile(
      './deliverables/tailwind-tokens.css',
      tailwindTheme,
    );
    this.fileSystem.saveFile(
      './deliverables/tailwind-administration.css',
      tailwindTheme,
    );
  }

  private readDictionary(paths: string[]) {
    return Dictionary.merge(
      ...paths.map((path) =>
        Dictionary.fromDesignTokens(this.fileSystem.readFile(path)),
      ),
    );
  }

  private theme<Theme extends { name: string }>(themes: Theme[], name: string) {
    const theme = themes.find((candidate) => candidate.name === name);

    if (!theme) {
      throw new Error(
        `Failed to generate deliverables; The Tailwind theme needs a "${name}" context in the resolver.`,
      );
    }

    return theme;
  }
}
