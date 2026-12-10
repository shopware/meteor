import type { FileSystem } from './common/domain/file-system/FileSystem.js';
import { Dictionary } from './dictionary/domain/Dictionary.js';
import { CSSDeliverable } from './deliverable/domain/CSSDeliverable.js';
import { TailwindDeliverable } from './deliverable/domain/TailwindDeliverable.js';
import { TailwindThemedDeliverable } from './deliverable/domain/TailwindThemedDeliverable.js';

/** Builds every deliverable from the dictionaries on disk, so it also works without Figma. */
export class GenerateDeliverables {
  public constructor(private readonly fileSystem: FileSystem) {}

  public execute() {
    const primitiveDictionary = this.readDictionary(
      './dictionaries/foundation/primitives.tokens.json',
    );
    const adminLightModeDictionary = this.readDictionary(
      './dictionaries/administration/light.tokens.json',
    );
    const adminDarkModeDictionary = this.readDictionary(
      './dictionaries/administration/dark.tokens.json',
    );

    this.fileSystem.saveFile(
      './deliverables/foundation/primitives.css',
      CSSDeliverable.fromDictionary(primitiveDictionary).toString(),
    );

    this.fileSystem.saveFile(
      './deliverables/tailwind.css',
      TailwindDeliverable.fromDictionary(primitiveDictionary).toString(),
    );

    this.fileSystem.saveFile(
      './deliverables/administration/light.css',
      CSSDeliverable.fromDictionary(adminLightModeDictionary, {
        selector: ':root',
        additionalDictionaries: [primitiveDictionary],
      }).toString(),
    );

    this.fileSystem.saveFile(
      './deliverables/administration/dark.css',
      CSSDeliverable.fromDictionary(adminDarkModeDictionary, {
        selector: "[data-theme='dark']",
        additionalDictionaries: [primitiveDictionary],
      }).toString(),
    );

    this.fileSystem.saveFile(
      './deliverables/tailwind-administration.css',
      TailwindThemedDeliverable.fromDictionaries(
        adminLightModeDictionary,
        adminDarkModeDictionary,
        { additionalDictionaries: [primitiveDictionary] },
      ).toString(),
    );
  }

  private readDictionary(path: string) {
    return Dictionary.fromJSON(this.fileSystem.readFile(path));
  }
}
