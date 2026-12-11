import { parseArgs } from 'node:util';
import { env } from '../env.js';
import { PushPrimitivesToFigma } from '../PushPrimitivesToFigma.js';
import { HardDiskFileSystem } from '../common/infrastructure/file-system/HardDiskFileSystem.js';
import { HttpClientUsingFetch } from '../common/infrastructure/http-client/HttpClientUsingFetch.js';
import { FigmaApi } from '../figma/infrastructure/FigmaApi.js';

const { values } = parseArgs({
  options: {
    // A branch of the file has its own key
    'file-key': { type: 'string' },
    'replace-group': { type: 'string', multiple: true },
    'delete-removed': { type: 'boolean', default: false },
    apply: { type: 'boolean', default: false },
  },
});

const fileKey = values['file-key'] ?? env.PRIMITIVE_TOKENS_FILE_KEY;

const figmaApi = new FigmaApi(
  { apiKey: env.FIGMA_TOKEN },
  new HttpClientUsingFetch(),
);

try {
  const { plan, applied } = await new PushPrimitivesToFigma(
    new HardDiskFileSystem(),
    figmaApi,
  ).execute({
    fileKey,
    apply: values.apply,
    replaceGroups: values['replace-group'],
    deleteRemoved: values['delete-removed'],
  });

  console.log(`Primitives -> Figma file ${fileKey}\n`);
  console.log(plan.toReport());
  console.log('');

  if (plan.isEmpty) {
    console.log('Figma matches the token files. There is nothing to write.');
  } else if (applied) {
    console.log('The changes are written to Figma.');
  } else {
    console.log(
      'Dry run: nothing was written. Run again with --apply to write these changes.',
    );
  }
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
}
