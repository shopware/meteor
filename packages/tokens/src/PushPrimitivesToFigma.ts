import type { FileSystem } from './common/domain/file-system/FileSystem.js';
import { Dictionary } from './dictionary/domain/Dictionary.js';
import { toDesiredVariable } from './figma/domain/DesiredVariable.js';
import { VariablesPlan } from './figma/domain/VariablesPlan.js';
import type { FigmaApi } from './figma/infrastructure/FigmaApi.js';
import { Resolver } from './resolver/domain/Resolver.js';

const RESOLVER_PATH = './tokens/meteor.resolver.json';

const MODE_NAME = 'Value';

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
      primitives
        .tokens()
        .map((token) =>
          toDesiredVariable(token, { [MODE_NAME]: token.$value }),
        ),
      {
        collectionName: 'Primitives',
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
