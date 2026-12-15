import { readdirSync, readFileSync } from 'node:fs';
import { relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, test } from 'vitest';
import { GenerateDeliverables } from './GenerateDeliverables.js';

const packageRoot = fileURLToPath(new URL('../', import.meta.url));

function read(path: string) {
  return readFileSync(new URL(path, `file://${packageRoot}`), 'utf8');
}

const generated = new Map<string, string>();

new GenerateDeliverables({
  readFile: read,
  saveFile: (path, content) => generated.set(path, content),
}).execute();

describe('checked-in deliverables (run "pnpm build:deliverables" if one fails)', () => {
  test.each([...generated.keys()])(
    '%s is generated from the token files',
    (path) => {
      expect(read(path)).toBe(generated.get(path));
    },
  );

  test('the folder holds no file the generator does not write', () => {
    const checkedIn = readdirSync(`${packageRoot}deliverables`, {
      recursive: true,
      withFileTypes: true,
    })
      .filter((entry) => entry.isFile())
      .map(
        (entry) =>
          `./${relative(packageRoot, `${entry.parentPath}/${entry.name}`)}`,
      );

    expect(checkedIn.sort()).toStrictEqual([...generated.keys()].sort());
  });
});
