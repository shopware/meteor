---
name: create-component
description: |
  Add a new component, or a new part of an existing component, to the Meteor
  component library in packages/component-library. Use when asked to "create a
  component", "add a new component", "build a new mt- component" or "add a part
  to a component". Lists the files a component consists of, the order to build
  them in and the checks to run.
---

# Create a component

The rules for components are on the guidelines page: `apps/docs/content/1.documentation/2.guidelines/4.components.md`. Read the whole page before you write code. This skill does not repeat the rules. It lists what a new component consists of and the order to build it in.

All paths start at the repo root. `<name>` is the component name without the prefix, such as `inline-alert`.

## 1. Settle the API

Write down the props, slots, events and models before you build, with the names from the guidelines page. Do not take a name from an existing component: stable components keep names that the rules no longer allow.

Start with the smallest API that covers the request. If the request leaves the API open, propose it and wait for an answer.

## 2. Component

Create `packages/component-library/src/components/mt-<name>/mt-<name>.vue`. A part of an existing component is `mt-<parent>-<part>.vue` in the folder of its parent.

Before you write behavior or a helper by hand, read the table "Existing helpers" on the guidelines page and check what the dependencies offer, reka-ui first. The root `AGENTS.md` lists them with their docs under "Component library".

`packages/component-library/src/components/mt-inline-alert/` shows how the four files of a component are laid out. For everything else the guidelines page and lint decide, not the example.

## 3. Export

Import the component in `packages/component-library/src/index.ts` and add it to the export list. Do the same for every public part and for every type an app needs.

The test `src/public-api.spec.ts` records the exports and the props, events and slots of every component, so it fails now. When the API of the component is final, add it to the snapshot:

```sh
pnpm --dir packages/component-library exec vitest run src/public-api.spec.ts -u
```

## 4. Spec

`mt-<name>.spec.ts` tests what the component does. The section "Tests" of the guidelines page lists what a spec tests and what it leaves out. Read it before you write a test, and do not add a test it rules out. The spec follows [the test style guide](references/test-style-guide.md).

A spec is the default for every behavior. The Testing page says when a behavior gets a story instead: `apps/docs/content/1.documentation/2.guidelines/5.testing.md`. Test a behavior in one place, not in the spec and in a story.

## 5. Stories

- `mt-<name>.stories.ts` holds the meta with `title: "Components/<Display Name>"` and a `Default` story.
- `mt-<name>.interactive.stories.ts` spreads that meta and sets `title: "Components/<Display Name>/Interaction tests"` and `tags: ["!autodocs"]`.

A story in the second file whose export name starts with `VisualTest` becomes a screenshot test. Add one that shows all variants together, not one per variant.

Every other story in the second file is an interaction story: its checks run in a real browser and no screenshot is taken. Only add one for behavior that a spec cannot show, such as scrolling or what fits into the available width, and start its export name with `Test`. The Testing page has the rules for both kinds of story.

The screenshots are created in the pipeline. The label `update-snapshots` on the pull request starts it.

## 6. Docs page

A new component is experimental, so its page starts with the experimental banner.

- The page is `apps/docs/content/2.components/<name>.md` and follows `apps/docs/DOCS_STANDARD.md`. The skill `create-docs` lists the steps.
- The examples are in `apps/docs/app/components/content/examples/<name>/`.
- The sidebar section of the page is set in `apps/docs/app/utils/groupComponentNavigation.ts`.

The docs site reads the built library. Build it after the export, or the docs cannot find the component:

```sh
pnpm build --filter=@shopware-ag/meteor-component-library
```

## 7. Changeset

Add `.changeset/<name>.md`:

```md
---
"@shopware-ag/meteor-component-library": minor
---

Add `mt-<name>`, one sentence on what it is for.
```

## 8. Checks

```sh
pnpm lint:all --filter=@shopware-ag/meteor-component-library
pnpm lint:types --filter=@shopware-ag/meteor-component-library
pnpm --dir packages/component-library exec vitest run src/components/mt-<name> src/public-api.spec.ts src/component-files.spec.ts
pnpm lint:all --filter=meteor-docs
pnpm --dir apps/docs exec vitest run test/component-pages.spec.ts
```

The new files pass without a disable comment and without an entry in `eslint-suppressions.json` or `stylelint-suppressions.json`. `src/component-files.spec.ts` checks that the component has a spec and a visual test story, `apps/docs/test/component-pages.spec.ts` that it has a docs page. Do not add the component to the lists in these tests.

Then go through the skill `review-component`. It covers the rules that lint cannot check.
