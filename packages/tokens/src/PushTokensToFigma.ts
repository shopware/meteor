import type { FileSystem } from './common/domain/file-system/FileSystem.js';
import { Dictionary } from './dictionary/domain/Dictionary.js';
import { toDesiredVariable } from './figma/domain/DesiredVariable.js';
import { VariablesPlan } from './figma/domain/VariablesPlan.js';
import type { FigmaApi } from './figma/infrastructure/FigmaApi.js';
import { Resolver } from './resolver/domain/Resolver.js';

const RESOLVER_PATH = './tokens/meteor.resolver.json';

/**
 * The mode in Figma for each context of the `theme` modifier.
 * A context without a mode, such as the contrast themes, stays in the repo.
 */
const MODE_NAMES: Record<string, string> = {
  light: 'Light mode',
  dark: 'Dark mode',
};

type Token = ReturnType<Dictionary['tokens']>[number];

type Options = {
  fileKey: string;
  /** Writes the changes. Without it the plan is only returned. */
  apply?: boolean;
  deleteRemoved?: boolean;
};

/**
 * Brings the semantic variables of a Figma file in line with the token files of the themes.
 *
 * A token that points at a primitive is written with the value of the primitive:
 * the REST API refuses an alias to a library variable that the file does not use yet.
 * An alias to another semantic token stays an alias.
 *
 * Shadows stay in the repo: Figma holds them as effect styles, not as variables.
 */
export class PushTokensToFigma {
  public constructor(
    private readonly fileSystem: FileSystem,
    private readonly figmaApi: FigmaApi,
  ) {}

  public async execute(options: Options) {
    const resolver = Resolver.fromJSON(
      this.fileSystem.readFile(RESOLVER_PATH),
      RESOLVER_PATH,
    );

    const primitives = this.readTokens(resolver.setFiles());

    const themes = resolver.contexts('theme').flatMap((context) => {
      const modeName = MODE_NAMES[context.name];

      return modeName
        ? [{ modeName, tokens: this.readTokens(context.files) }]
        : [];
    });

    if (themes.length !== Object.keys(MODE_NAMES).length) {
      throw new Error(
        `Failed to push the tokens; The resolver needs the themes ${Object.keys(MODE_NAMES).join(' and ')}.`,
      );
    }

    const desired = [...(themes[0]?.tokens.values() ?? [])].map((token) =>
      toDesiredVariable(
        token,
        Object.fromEntries(
          themes.map((theme) => {
            const inTheme = theme.tokens.get(token.path);

            if (!inTheme) {
              throw new Error(
                `Failed to push the tokens; "${token.path}" has no value for "${theme.modeName}".`,
              );
            }

            return [
              theme.modeName,
              withPrimitiveValue(inTheme, theme.tokens, primitives),
            ];
          }),
        ),
      ),
    );

    const plan = VariablesPlan.create(
      await this.figmaApi.getLocalVariablesOfFile(options.fileKey),
      desired,
      { collectionName: 'Tokens', deleteRemoved: options.deleteRemoved },
    );

    const applied = Boolean(options.apply) && !plan.isEmpty;
    if (applied) {
      for (const request of plan.toRequests()) {
        await this.figmaApi.postVariables(options.fileKey, request);
      }
    }

    return { plan, applied };
  }

  private readTokens(paths: string[]) {
    const tokens = Dictionary.merge(
      ...paths.map((path) =>
        Dictionary.fromDesignTokens(this.fileSystem.readFile(path)),
      ),
    )
      .withoutType('shadow')
      .tokens();

    return new Map(tokens.map((token) => [token.path, token]));
  }
}

/** The value of the token, with an alias to a primitive replaced by the value of that primitive. */
function withPrimitiveValue(
  token: Token,
  semantic: Map<string, Token>,
  primitives: Map<string, Token>,
): Token['$value'] {
  const alias =
    typeof token.$value === 'string' && /^\{(.+)\}$/.exec(token.$value)?.[1];

  if (!alias || semantic.has(alias)) return token.$value;

  const primitive = primitives.get(alias);

  if (!primitive) {
    throw new Error(
      `Failed to push the tokens; "${token.path}" points at "${alias}", which is neither a token nor a primitive.`,
    );
  }

  return withPrimitiveValue(primitive, new Map(), primitives);
}
