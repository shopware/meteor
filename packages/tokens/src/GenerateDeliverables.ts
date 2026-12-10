import type { FileSystem } from './common/domain/file-system/FileSystem.js';
import { Dictionary } from './dictionary/domain/Dictionary.js';
import { CSSDeliverable } from './deliverable/domain/CSSDeliverable.js';
import { TailwindDeliverable } from './deliverable/domain/TailwindDeliverable.js';
import { TailwindThemedDeliverable } from './deliverable/domain/TailwindThemedDeliverable.js';
import { Resolver } from './resolver/domain/Resolver.js';

const RESOLVER_PATH = './tokens/meteor.resolver.json';

/** Builds every deliverable from the token files the resolver names. */
export class GenerateDeliverables {
  public constructor(private readonly fileSystem: FileSystem) {}

  public execute() {
    const resolver = Resolver.fromJSON(
      this.fileSystem.readFile(RESOLVER_PATH),
      RESOLVER_PATH,
    );

    const primitives = this.readDictionary(resolver.setFiles());
    const themes = resolver.contexts('theme').map((context) => ({
      name: context.name,
      dictionary: this.readDictionary(context.files),
      css: '',
      selector: context.isDefault ? ':root' : `[data-theme='${context.name}']`,
    }));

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

    this.fileSystem.saveFile(
      './deliverables/tokens.css',
      themes.map((theme) => theme.css).join('\n'),
    );

    const tailwindTheme = TailwindThemedDeliverable.fromDictionaries(
      this.themeDictionary(themes, 'light'),
      this.themeDictionary(themes, 'dark'),
      { additionalDictionaries: [primitives] },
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

  private themeDictionary(
    themes: { name: string; dictionary: Dictionary }[],
    name: string,
  ) {
    const theme = themes.find((candidate) => candidate.name === name);

    if (!theme) {
      throw new Error(
        `Failed to generate deliverables; The Tailwind theme needs a "${name}" context in the resolver.`,
      );
    }

    return theme.dictionary;
  }
}
