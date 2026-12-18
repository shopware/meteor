---
name: create-docs
description: |
  Add or change a page of the Meteor docs site in apps/docs: the page of a
  component, or a documentation page such as a guideline. Use when asked to
  "write the docs page", "document this component", "add a docs example" or
  "update the docs" for something in apps/docs. Lists where the files go, the
  order to write them in and the checks to run. Not for the Admin SDK docs in
  docs/admin-sdk.
---

# Create a docs page

The rules for pages are in the docs standard: `apps/docs/DOCS_STANDARD.md`. Read it before you write. This skill does not repeat the rules. It lists the files a page consists of and the order to write them in.

All paths start at the repo root. `<name>` is the component name without the prefix, such as `inline-alert`.

## 1. Find the page

- A component: `apps/docs/content/2.components/<name>.md`. The file name decides the URL and which component the page documents.
- A utility component, such as inset or scroll area: `apps/docs/content/3.utilities/components/<name>.md`.
- A part of a component has no page of its own. It is documented on the page of its parent.
- A documentation page: a folder in `apps/docs/content/1.documentation/`. The number in front of a file name sets its position in the sidebar.

`apps/docs/content/2.components/button.md` is a full page that follows the standard. Copy its structure, not its text.

## 2. Read the component

Read the component and its spec in `packages/component-library/src/components/mt-<name>/` before you write. Everything the page says about props, events, slots, defaults and the keyboard has to be true for that code.

The texts of the API tables come from the JSDoc comments in the component. To improve a description, change the comment there.

## 3. Examples

Every example is a single-file component: `apps/docs/app/components/content/examples/<name>/<PascalName>Example.vue`. The page shows it with `::component-example{name="<kebab-name>-example"}`.

Import from the package root, as an app does:

```ts
import { MtButton } from "@shopware-ag/meteor-component-library";
```

The docs site reads the built library. After a change to a component, build it, or the example shows the old state:

```sh
pnpm build --filter=@shopware-ag/meteor-component-library
```

## 4. Write the page

Write the sections in the order of the standard and leave out the optional ones that add nothing. A new component is experimental, so its page starts with the experimental banner from the standard.

`::component-example`, `:component-api` and `::do-dont` are Meteor's own and described in the standard. Callouts, tabs and code groups come from Nuxt UI: https://ui.nuxt.com/raw/docs/typography.md

## 5. Sidebar

Add a new component page to its section in `apps/docs/app/utils/groupComponentNavigation.ts`.

## 6. Checks

```sh
pnpm lint:all --filter=meteor-docs
pnpm --dir apps/docs exec vitest run test/component-pages.spec.ts
```

Prettier does not format `apps/docs/content/`. Do not run a formatter over it.

Then go through the skill `review-docs`.
