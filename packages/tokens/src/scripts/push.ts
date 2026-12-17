import { parseArgs } from 'node:util';
import { env } from '../env.js';
import { PushPrimitivesToFigma } from '../PushPrimitivesToFigma.js';
import { PushTokensToFigma } from '../PushTokensToFigma.js';
import { HardDiskFileSystem } from '../common/infrastructure/file-system/HardDiskFileSystem.js';
import { HttpClientUsingFetch } from '../common/infrastructure/http-client/HttpClientUsingFetch.js';
import { FigmaApi } from '../figma/infrastructure/FigmaApi.js';

const USAGE =
  'Usage: pnpm push:figma <primitives|tokens> [--file-key <key>] [--replace-group <group>] [--delete-removed] [--apply]';

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    // A branch of the file has its own key
    'file-key': { type: 'string' },
    'replace-group': { type: 'string', multiple: true },
    'delete-removed': { type: 'boolean', default: false },
    apply: { type: 'boolean', default: false },
  },
});

const fileSystem = new HardDiskFileSystem();
const figmaApi = new FigmaApi(
  { apiKey: env.FIGMA_TOKEN },
  new HttpClientUsingFetch(),
);

const targets = {
  primitives: {
    fileKey: values['file-key'] ?? env.PRIMITIVE_TOKENS_FILE_KEY,
    push: (fileKey: string) =>
      new PushPrimitivesToFigma(fileSystem, figmaApi).execute({
        fileKey,
        apply: values.apply,
        replaceGroups: values['replace-group'],
        deleteRemoved: values['delete-removed'],
      }),
  },
  tokens: {
    fileKey: values['file-key'] ?? env.ADMIN_TOKENS_FILE_KEY,
    push: (fileKey: string) =>
      new PushTokensToFigma(fileSystem, figmaApi).execute({
        fileKey,
        apply: values.apply,
        deleteRemoved: values['delete-removed'],
      }),
  },
};

const targetName = positionals[0] ?? '';
const target = Object.hasOwn(targets, targetName)
  ? targets[targetName as keyof typeof targets]
  : null;

try {
  if (!target) throw new Error(USAGE);

  if (targetName === 'tokens' && values['replace-group']?.length) {
    throw new Error('--replace-group only works with the primitives target.');
  }

  const { plan, applied } = await target.push(target.fileKey);

  console.log(`${targetName} -> Figma file ${target.fileKey}\n`);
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
