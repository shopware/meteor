# Docs content standard

Every public component should have a docs page that helps developers choose the right component, implement it without reading source code, and understand important behavior and accessibility constraints.

This is the authoring standard for the docs site in `apps/docs`.

## Related guides

Two agent skills in `.agents/skills/` at the repo root build on this standard:

- `create-docs` lists the files a page consists of, the order to write them in, and the checks to run.
- `review-docs` holds the rules of this standard as checks and compares a page with the component source.

Use `create-docs` when adding a page and `review-docs` before considering it done.

## Where pages live

- Component pages live under `content/2.components/` as Markdown files, one per component. Pages of utility components, such as **Inset** or **Scroll Area**, live under `content/3.utilities/components/`.
- The files have no numeric prefix, so the slug is the file name: `button.md` serves at `/components/button`. The sidebar groups and orders them as described in [Frontmatter](#frontmatter).
- The slug also resolves the documented component: `button` maps to `MtButton`. Keep the slug aligned with the component name so `:component-api` and examples resolve automatically.

## Section order

Component pages use this order:

1. Frontmatter
2. Status banner (optional)
3. Basic example
4. Usage
5. Migration (deprecated components only)
6. Examples (optional)
7. Anatomy (optional)
8. API reference
9. Best practices
10. Behavior (optional)
11. Accessibility (required when the component can be operated with the keyboard)
12. Related components (optional)

`Basic example`, `Usage`, `API reference`, and `Best practices` are always present. `Accessibility` is present whenever the component can be operated with the keyboard. `Examples` is included whenever the component has more than its basic usage to show. The optional sections are included when they add value. Keep the order stable: if a section is not needed, omit it instead of moving sections around.

Each section is described below in this order. For a full page that follows the standard, copy the structure of `content/2.components/button.md`.

## Frontmatter

The `title` and `description` frontmatter own the page heading and lead. Do not write your own H1; the page opens with the basic example, and the first heading is `## Usage`.

`title` is the component's display name. `description` is a single sentence that defines what the component is, written so the title and description read together as a pair:

```md
---
title: Button
description: The standard action trigger for Meteor interfaces.
---
```

The sidebar groups the component pages into the sections `Content`, `Navigation`, `Forms`, `Status` and `Overlays`, without changing their URLs. The sections and the pages in each are set in `app/utils/groupComponentNavigation.ts`, and each section lists its pages alphabetically. Add a new component to its section there; until then, it shows after the sections.

Write the description as a definition of the component, not as instructions. Start with a noun phrase ("The standard action trigger for...", "A compact status label for..."), not a verb ("Use this to..."). Keep richer framing for the `Usage` section.

## Status banner

Components that are not generally available carry a status banner as the first content on the page, directly after the frontmatter and before `Import`. Mirror the component's status from the library (the Storybook `status`): `experimental` or `deprecated`. Available components get no banner.

Use a Nuxt UI callout: `::warning` for experimental, `::caution` for deprecated. Every experimental banner starts with the same text. A short page-specific sentence may follow it. When a preferred alternative or replacement exists, link it (see [Prose rules](#prose-rules)); do not invent one if the component has no documented successor.

```md
::warning
**Experimental:** This component is in a testing phase, and its API and behavior are not stable yet. Props, events, slots, visual behavior, or accessibility details may change without notice, and the component may be removed at any time. Prefer [**Action Menu**](/components/action-menu) or [**Floating UI**](/components/floating-ui) when they fit your use case.
::
```

```md
::caution
**Deprecated.** Use [**Snackbar**](/components/snackbar) instead.
::
```

## Basic example

The single most representative usage of the component renders at the top of the page, directly after the frontmatter (and the status banner, when present) and before `Import`. It gives readers an immediate live preview before the reference material that follows.

Show it with `::component-example` and no heading; the page title and description already introduce the component, and any further examples belong in [Examples](#examples):

```md
::component-example{name="action-menu-basic-example"}
::
```

It is a live example like any other, authored as a real Single File Component (see [Examples](#examples) for how the files are created and referenced). Keep it to the single clearest, most representative usage.

## Usage

Write `Usage` as short prose, not a bullet list. Open with a sentence stating what the component does, then cover what to use it for and any constraint worth knowing up front. Keep it tight, a sentence or two; move longer explanations to `Behavior`.

```md
**Action Menu** reveals a short list of contextual actions for a specific record, card, row, or view. Use it for secondary actions like `Duplicate`, `Move`, `Export`, or `Delete` that should stay available without claiming permanent visual priority.
```

Follow the text with the import statement, showing how to import the component from the library:

````md
```ts
import { MtComponentName } from "@shopware-ag/meteor-component-library";
```
````

## Migration

Deprecated components that have a replacement get a `Migration` section directly after `Usage`. Open with a short paragraph on how the setup differs, then map each part of the old API to its replacement in a table. Say plainly when something has no equivalent instead of leaving it out.

```md
| Toast         | Snackbar                                                      |
| ------------- | ------------------------------------------------------------- |
| `msg`         | `message`                                                     |
| `dismissible` | No equivalent. Snackbars close on their own after `duration`. |
```

## Examples

`Examples` holds the additional examples beyond the [basic example](#basic-example) at the top of the page, and is included whenever the component has more than its basic usage to show. Put each example under an `H3` labelled by what it shows. An `H3` may be followed by a short sentence describing what the example demonstrates, when that is not obvious from the heading alone. Keep it to one line and place it above the example.

Live examples are real Single File Components, not inline code blocks:

1. Create the example under `app/components/content/examples/<group>/<PascalName>.vue`, for example `app/components/content/examples/button/ButtonVariantsExample.vue`.
2. Reference it by its kebab-case name, optionally preceded by a one-line description:

   ```md
   ### Variants

   Each variant signals a different level of emphasis and intent.

   ::component-example{name="button-variants-example"}
   ::
   ```

- The component renders a live preview and the example's source as a copyable code block. You do not write the code block yourself; it is extracted from the SFC.
- Keep example SFCs clean, focused, and copy-friendly. Show the minimum markup a developer needs and avoid generating markup through loops.
- Use `#` as the target of links in examples, not real URLs or routes, so clicking around in an example never leaves the page. Values a component works with, such as the value of a URL field, can stay real.
- Use props to tune the display: `preview`, `source`, `collapse`, and `class`. By default the code sits behind a "Show code" toggle.
- Provide a manual `#code` slot only when the auto-extracted source is not what a reader should copy.

## Anatomy

Use `Anatomy` when structure, composition, or internal parts need explanation, for example a component with companion exports that are used together.

## API reference

Use the `:component-api` component instead of hand-writing tables:

```md
:component-api
```

- It infers the component from the page slug (`button` resolves `MtButton`). Override with `:component-api{name="MtCustomName"}` when the slug does not match.
- It renders Props, Events, Slots, and Exposed members as separate tables, omitting any section the component does not have.
- Hide internal members with `:component-api{ignore="someProp,anotherProp"}`.
- The metadata, including types, defaults, and descriptions, comes from the component source and its JSDoc comments. Improve the docs by improving the comments in the component, not by editing tables here.

## Best practices

Use the `:do-dont` component for usage guidance. Each slot accepts plain Markdown, either a bullet list or a short paragraph:

```md
::do-dont
#do

- Recommended usage.

#dont

- Discouraged usage.

::
```

- Provide both slots to contrast recommended and discouraged usage; the cards stack vertically. If you provide only one slot, only that card renders.
- Keep entries short and parallel. Prefer concrete guidance over restating the API.

## Behavior

Use `Behavior` when behavior is non-obvious, stateful, or easy to misuse. Explain state changes, defaults that affect outcomes, timing, and edge cases a reader would not infer from the example.

## Accessibility

Every component that can be operated with the keyboard has an `Accessibility` section that describes its keyboard behavior. Other components get one when screen reader or content constraints are not obvious from the example alone. Explicitly call out:

- keyboard behavior
- screen reader behavior when relevant
- whether the component is appropriate for critical information
- any content limitations that affect usability or accessibility

Do not assume that accessibility behavior is obvious from the example alone.

## Related components

Use `Related components` when users are likely to choose between this component and another public component. Keep it short: a single bullet list, one bullet per related component. Link the component to its page (see [Prose rules](#prose-rules)) and follow it with a brief note on when to reach for that component instead. Do not restate when to use the current component, and do not write a full feature comparison, the whole page already covers the current component.

```md
## Related components

- [**Radio Group**](/components/radio-group): when a small set of options should stay visible so users can compare them directly.
- [**Checkbox**](/components/checkbox): when users toggle independent options on and off rather than choosing from a shared option set.
```

## Prose rules

- Do not use emojis.
- Do not use em dashes or similar characters. Use commas, parentheses, or separate sentences.
- In body copy, refer to public components by their capitalized display name in bold, such as **Button** or **Badge**. Avoid `mt-*` tag names in prose unless the tag itself is what you are explaining.
- When you mention another component or another docs page that exists on the site, link the name to its page, for example `[**Radio Group**](/components/radio-group)` or `[the introduction](/getting-started/introduction)`. Do not link the current page to itself, and do not link a name when its page does not exist yet.
- Write for a developer who is choosing and implementing the component, not reading its source.
