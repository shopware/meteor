import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { inlinedServerModule } from "../modules/component-examples/serverModule";

/**
 * Checks the `#component-example/nitro` module of a production build. The
 * deployed server has no build dir to read from, so the module has to carry
 * the examples itself: it is loaded here from an otherwise empty folder, and
 * the source files it was made from do not exist.
 */

interface ExamplesModule {
  getComponentExample(
    name: string,
  ): { code: string; pascalName: string } | null;
  listComponentExamples(): {
    name: string;
    pascalName: string;
    kind: string;
    component?: string;
  }[];
}

const buttonCode = [
  "<template>",
  "  <mt-button>It's `done` \u2028 ${now}</mt-button>",
  "</template>",
  "",
].join("\n");

describe("inlined component examples module", () => {
  let dir: string;
  let examples: ExamplesModule;

  beforeAll(async () => {
    const source = inlinedServerModule([
      {
        pascalName: "ButtonBasicExample",
        filePath: "/not/on/this/machine/ButtonBasicExample.vue",
        kind: "example",
        component: "button",
        code: buttonCode,
      },
      {
        pascalName: "LoginBlock",
        filePath: "/not/on/this/machine/LoginBlock.vue",
        kind: "block",
        component: "auth",
        code: "<template><login /></template>\n",
      },
    ]);

    dir = mkdtempSync(join(tmpdir(), "component-examples-"));
    const file = join(dir, "examples.mjs");
    writeFileSync(file, source, "utf-8");
    examples = (await import(pathToFileURL(file).href)) as ExamplesModule;
  });

  afterAll(() => {
    rmSync(dir, { recursive: true, force: true });
  });

  it("returns the source of an example unchanged", () => {
    expect(examples.getComponentExample("ButtonBasicExample")).toEqual({
      code: buttonCode,
      pascalName: "ButtonBasicExample",
    });
  });

  it("returns the source of a block", () => {
    expect(examples.getComponentExample("LoginBlock")?.code).toBe(
      "<template><login /></template>\n",
    );
  });

  it("returns null for a name that is not an example", () => {
    expect(examples.getComponentExample("Missing")).toBeNull();
    expect(examples.getComponentExample("constructor")).toBeNull();
    expect(examples.getComponentExample("__proto__")).toBeNull();
  });

  it("lists examples and blocks with their kind and group", () => {
    expect(examples.listComponentExamples()).toEqual([
      {
        name: "button-basic-example",
        pascalName: "ButtonBasicExample",
        kind: "example",
        component: "button",
      },
      {
        name: "login-block",
        pascalName: "LoginBlock",
        kind: "block",
        component: "auth",
      },
    ]);
  });
});
