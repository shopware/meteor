import { dirname } from 'node:path';
import { z } from 'zod';

const reference = z.object({ $ref: z.string() });

const schema = z.object({
  version: z.literal('2025.10'),
  sets: z.record(z.object({ sources: z.array(reference) })).default({}),
  modifiers: z
    .record(
      z.object({
        contexts: z.record(z.array(reference)),
        default: z.string().optional(),
      }),
    )
    .default({}),
  resolutionOrder: z.array(reference),
});

type Context = {
  name: string;
  isDefault: boolean;
  files: string[];
};

/** A resolver file of the Design Tokens format 2025.10, limited to sources that point at files. */
export class Resolver {
  private constructor(
    private readonly value: z.infer<typeof schema>,
    private readonly directory: string,
  ) {}

  public static fromJSON(json: string, path: string): Resolver {
    const result = schema.safeParse(JSON.parse(json));

    if (!result.success) {
      throw new Error(
        `Failed to create Resolver; The file "${path}" is not a supported resolver: ${result.error.issues
          .map((issue) => `${issue.path.join('.')}: ${issue.message}`)
          .join(', ')}`,
      );
    }

    return new this(result.data, dirname(path));
  }

  /** The files of every set, in the order the resolver applies them. */
  public setFiles(): string[] {
    return this.value.resolutionOrder.flatMap(({ $ref }) => {
      if ($ref.startsWith('#/modifiers/')) return [];

      const name = /^#\/sets\/(.+)$/.exec($ref)?.[1];
      if (!name) {
        throw new Error(
          `Failed to read Resolver; The resolution order names "${$ref}", which is neither a set nor a modifier.`,
        );
      }

      const set = this.value.sets[name];
      if (!set) {
        throw new Error(
          `Failed to read Resolver; The set "${name}" does not exist.`,
        );
      }

      return set.sources.map((source) => this.toPath(source.$ref));
    });
  }

  /** The contexts of a modifier, with the default context first. */
  public contexts(modifierName: string): Context[] {
    const modifier = this.value.modifiers[modifierName];

    if (!modifier) {
      throw new Error(
        `Failed to read Resolver; The modifier "${modifierName}" does not exist.`,
      );
    }

    const names = Object.keys(modifier.contexts);
    const defaultName = modifier.default ?? names[0];

    if (defaultName !== undefined && !names.includes(defaultName)) {
      throw new Error(
        `Failed to read Resolver; The default context "${defaultName}" of the modifier "${modifierName}" does not exist.`,
      );
    }

    return names
      .map((name) => ({
        name,
        isDefault: name === defaultName,
        files: (modifier.contexts[name] ?? []).map((source) =>
          this.toPath(source.$ref),
        ),
      }))
      .sort((a, b) => Number(b.isDefault) - Number(a.isDefault));
  }

  private toPath(reference: string) {
    return `${this.directory}/${reference}`;
  }
}
