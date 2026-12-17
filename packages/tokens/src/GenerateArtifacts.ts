import type { FileSystem } from './common/domain/file-system/FileSystem.js';
import { Dictionary } from './dictionary/domain/Dictionary.js';
import { FigmaApi } from './figma/infrastructure/FigmaApi.js';
import { env } from './env.js';

type Options = {
  onWarning?: (message: string) => void;
};

/**
 * Reads the variables from Figma for a comparison with the token files.
 * The token files in `tokens/` are the source, so nothing here feeds the deliverables.
 */
export class GenerateArtifacts {
  public constructor(
    private readonly fileSystem: FileSystem,
    private readonly figmaApi: FigmaApi,
    private readonly options: Options = {},
  ) {}

  public async execute() {
    const [primitiveTokenResponse, adminTokenResponse] = await Promise.all(
      [env.PRIMITIVE_TOKENS_FILE_KEY, env.ADMIN_TOKENS_FILE_KEY].map(
        (fileKey) => this.figmaApi.getLocalVariablesOfFile(fileKey),
      ),
    );

    if (!primitiveTokenResponse || !adminTokenResponse)
      throw new Error(
        'Failed to generate artifacts: Primitive or Admin Tokens are undefined.',
      );

    const { onWarning } = this.options;

    const primitiveDictionary = Dictionary.fromFigmaApiResponse(
      primitiveTokenResponse,
      { mode: 'Value', onWarning },
    );

    this.fileSystem.saveFile(
      './figma-import/primitives.tokens.json',
      primitiveDictionary.toJSON(),
    );

    const adminLightModeDictionary = Dictionary.fromFigmaApiResponse(
      adminTokenResponse,
      { mode: 'Light mode', remoteFiles: [primitiveTokenResponse], onWarning },
    );

    this.fileSystem.saveFile(
      './figma-import/light.tokens.json',
      adminLightModeDictionary.toJSON(),
    );

    const adminDarkModeDictionary = Dictionary.fromFigmaApiResponse(
      adminTokenResponse,
      { mode: 'Dark mode', remoteFiles: [primitiveTokenResponse], onWarning },
    );

    this.fileSystem.saveFile(
      './figma-import/dark.tokens.json',
      adminDarkModeDictionary.toJSON(),
    );
  }
}
