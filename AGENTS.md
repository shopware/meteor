# Meteor

High-level repo guide for orientation. Stay at this level first; read package-local docs only when working in that area.

## Repo layout

- `packages/` — reusable Meteor packages
- `apps/docs/` — documentation site (meteor.shopware.com)
- `examples/` — reference consumers for the packages
- `examples/playground-template` — the starting point for new playground apps; copy it
- `docs/admin-sdk/` — hand-written Admin SDK docs
- `scripts/` — repo maintenance

## Main packages

- `packages/admin-sdk` — Shopware Administration SDK
- `packages/component-library` — Vue 3 component library
- `packages/tokens` — design tokens pipeline and outputs
- `packages/icon-kit` — icon assets and sync/build tooling
- `packages/stylelint-plugin-meteor` — stylelint rules for Meteor token usage
- `packages/create-meteor-extension` — scaffolding CLI and templates
- `packages/prettier-config` — shared Prettier config

## Commands

Run from the repo root. The scripts in the root `package.json` call Turborepo, which first builds the packages a task reads. `--filter` limits a script to one package; the examples use the component library.

- Install: `pnpm install`
- Build: `pnpm build --filter=@shopware-ag/meteor-component-library`
- Lint and format check: `pnpm lint:all --filter=@shopware-ag/meteor-component-library`
- Type check: `pnpm lint:types --filter=@shopware-ag/meteor-component-library`
- Tests of a package: `pnpm test:unit --filter=@shopware-ag/meteor-component-library`
- Tests of one component: `pnpm --dir packages/component-library exec vitest run src/components/mt-button`
- Interaction stories and visual tests: `pnpm --dir packages/component-library run test:storybook`, while `pnpm --dir packages/component-library run storybook` runs

Building the docs needs more memory: `NODE_OPTIONS=--max-old-space-size=8192`.

## Every change

- `lint:all`, `lint:types` and the tests of the changed package pass.
- A change that reaches the users of a package has a changeset in `.changeset/`.
- A new lint finding is fixed. It is never added to `eslint-suppressions.json` or `stylelint-suppressions.json`, which only hold findings from before a rule existed.
- Fixing a recorded finding leaves an entry behind that the pipeline rejects. Remove it with `pnpm --dir packages/component-library exec eslint . --prune-suppressions` for ESLint and `pnpm --dir packages/component-library run lint:css:prune` for Stylelint.
- When SDK behavior changes, update `docs/admin-sdk/` too.

## Component library

Before you write behavior or a helper by hand, or add a dependency, check what is already there.

- What Meteor has: every export is in `packages/component-library/src/index.ts`, and the pages of the components are in `apps/docs/content/2.components/` and `apps/docs/content/3.utilities/components/`.
- Which helper to use for a common need: the table "Existing helpers" in `apps/docs/content/1.documentation/2.guidelines/4.components.md`.
- What the dependencies have: the table lists them with their docs. `node_modules/<name>` holds the installed version with its types.

| Dependency                             | Used for                                                                                               | Docs                                  |
| -------------------------------------- | ------------------------------------------------------------------------------------------------------ | ------------------------------------- |
| `reka-ui`                              | Behavior of interactive components: menus, overlays, collapsibles, focus handling, keyboard navigation | https://reka-ui.com/llms.txt          |
| `@vueuse/core`, `@vueuse/components`   | Composables for browser APIs, observers, timing and clicks outside                                     | https://vueuse.org/functions          |
| `@floating-ui/vue`, `@floating-ui/dom` | Position of floating elements such as tooltips and popovers                                            | https://floating-ui.com/docs/vue      |
| `vue-i18n`                             | Built-in texts of components                                                                           | https://vue-i18n.intlify.dev/llms.txt |
| `@shopware-ag/meteor-tokens`           | Design tokens as CSS custom properties                                                                 | `packages/tokens`                     |
| `@shopware-ag/meteor-icon-kit`         | Icons of `mt-icon`                                                                                     | `packages/icon-kit`                   |

Some dependencies serve a single component: Tiptap and CodeMirror (text editor), `@vuepic/vue-datepicker` and `date-fns` (datepicker), ApexCharts (chart), `focus-trap` (modal, colorpicker), `convert-units` (unit field).

For Vue itself: https://vuejs.org/llms.txt

## Public API

The packages are published to npm and used outside this repo: by the Shopware Administration, by plugins and by apps. Exports, props, slots, events and token names stay compatible. A breaking change only ships in a major version.

For components, the details are under "Status" on the guidelines page. For the SDK, they are in `packages/admin-sdk/AGENTS.md`.

The test `packages/component-library/src/public-api.spec.ts` records the exports of the component library and the props, events and slots of every component. It fails when one of them changes. If the change is not breaking, update the snapshot and commit it:

```sh
pnpm --dir packages/component-library exec vitest run src/public-api.spec.ts -u
```

## Tests

The rules for the tests of the component library are on the Testing page: `apps/docs/content/1.documentation/2.guidelines/5.testing.md`. The ones that are missed most often:

- Not every change needs a test. A fix or a small change only gets a new test when it changes behavior that no test covers yet. Read the spec and the stories of the component before you add one.
- A behavior is tested in one place: a spec by default, an interaction story when it needs a real browser, a visual test story when the look is what could break.
- A test is not edited, skipped or deleted to make a change pass. If a test is wrong, say why.
- Name the tests you added in your summary, each with what makes it fail.

## Generated files

Tools write these files. Do not edit them by hand.

- `packages/tokens/dictionaries/` and `packages/tokens/deliverables/`: the workflow "Sync tokens from Figma" writes them.
- `packages/icon-kit/icons/`: the workflow "Sync icons from Figma" writes them.
- `CHANGELOG.md` of every package: Changesets writes it on release, from the files in `.changeset/`.
- `packages/component-library/__snapshots__/`: the screenshots of the visual tests. The label `update-snapshots` on a pull request updates them. Only delete the image of a visual test story that was renamed or removed.

## Read before you start

| Working on                                     | Read                                                                                                                               |
| ---------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| A component in `packages/component-library`    | The rules: `apps/docs/content/1.documentation/2.guidelines/4.components.md`. The skills `create-component` and `review-component`. |
| A test in `packages/component-library`         | The rules: `apps/docs/content/1.documentation/2.guidelines/5.testing.md`.                                                          |
| A docs page in `apps/docs`                     | The rules: `apps/docs/DOCS_STANDARD.md`. The skills `create-docs` and `review-docs`.                                               |
| `packages/admin-sdk`                           | `packages/admin-sdk/AGENTS.md`                                                                                                     |
| `docs/admin-sdk/`                              | `docs/AGENTS.md`                                                                                                                   |
| Local setup, testing a package inside Shopware | `CONTRIBUTING.md`                                                                                                                  |

The skills are in `.agents/skills/`, with a link to each in `.claude/skills/`.

## Notes

- This is a `pnpm` workspace with Turborepo (`pnpm-workspace.yaml`, `turbo.json`).
- Prefer source files over generated output.
- Usually ignore: `dist/`, `build/`, `es/`, `umd/`, `coverage/`, `.nuxt/`, `.output/`, `storybook-static/`, `node_modules/`, `.turbo/`.
- Format with the scripts of a package (`format`, `format:check`), not from the repo root. The Prettier ignore files belong to the packages.
- Commit and pull request titles follow `type(scope): subject`, for example `fix(component-library): ...`.
