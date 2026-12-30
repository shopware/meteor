---
name: review-docs
description: |
  Review a new or changed page of the Meteor docs site in apps/docs against
  the docs standard. Use when asked to "review the docs", "check this docs
  page" or "review this pull request" for changes in apps/docs/content, and
  before opening a pull request that adds or changes a page. Compares the page
  with the standard and with the component source and reports findings with
  file and line. Not for the Admin SDK docs in docs/admin-sdk.
---

# Review a docs page

The rules are in the docs standard: `apps/docs/DOCS_STANDARD.md`. After one group that compares the page with the component, the checks below are grouped under the headings of the standard. Read a section before you report against it.

All paths start at the repo root.

## Steps

1. Find what changed: the diff against `main`, or the pages you were given.
2. Run the tools and report what they print:

   ```sh
   pnpm lint:all --filter=meteor-docs
   pnpm --dir apps/docs exec vitest run test/component-pages.spec.ts
   ```

3. For the page of a component, read the component and its spec in `packages/component-library/src/components/mt-<name>/`.
4. Go through the checks for everything the change adds or touches.
5. Report the findings.

## Checks

### Matches the component

- Every statement about a prop, an event, a slot, a default value or a state is true for the component source.
- The keyboard behavior the page describes is what the component does.
- Every example uses the current API: no prop, slot or event that does not exist.
- The status banner matches the status of the component.

### Where pages live

- The file name is the component name without the prefix, so the API table and the examples resolve.

### Section order

- `Usage`, `API reference` and `Best practices` are there, and the page opens with the basic example.
- The sections are in the order of the standard.

### Frontmatter

- The page has no H1 of its own.
- `description` is one sentence that starts with a noun phrase.
- A new component page is in its section in `apps/docs/app/utils/groupComponentNavigation.ts`.

### Status banner

- An experimental or deprecated component has the banner with the text from the standard.
- A replacement is only linked when one is documented.

### Basic example

- One example without a heading, directly after the frontmatter and the banner.

### Usage

- Short prose, not a bullet list, followed by the import statement.

### Migration

- A deprecated component with a replacement has the section. The table says so when something has no equivalent.

### Examples

- Every example is a single-file component in `apps/docs/app/components/content/examples/`, not an inline code block.
- An example shows the least markup a developer needs. No loop generates the markup.
- Links in examples point to `#`.

### API reference

- The tables come from `:component-api`. No table is written by hand.

### Best practices

- `::do-dont` with short, parallel entries that do not restate the API.

### Accessibility

- A component that can be operated with the keyboard has the section, and it describes the keyboard behavior.

### Related components

- One bullet per component, with a link and a note on when to use that component instead.

### Prose rules

- No emojis and no em dashes.
- A component is named by its display name in bold, and linked when its page exists.

## Not findings

- Search engine topics and translations. The site has one language.
- An optional section that the page leaves out.
- The formatting of files in `apps/docs/content/`. Prettier does not format them.
- A page or a section the change does not touch.
- A wording preference that no rule of the standard backs.

## Report

List the findings, the most serious first: statements that are wrong for the component, then rules that are not met, then missing sections. Give each one with file and line, what is wrong, and the section of the standard that defines the rule.

Do not list what is fine. If there are no findings, say so. Change nothing unless you were asked to fix the findings.
