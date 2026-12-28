---
name: review-component
description: |
  Review a new or changed component of the Meteor component library against
  the component guidelines. Use when asked to "review a component", "check
  this component" or "review this pull request" for changes in
  packages/component-library, and before opening a pull request that adds or
  changes a component. Covers the rules that lint cannot check and reports
  findings with file and line.
---

# Review a component

The rules are on the guidelines page: `apps/docs/content/1.documentation/2.guidelines/4.components.md`. The checks below are grouped under the headings of that page. Read a section before you report against it.

All paths start at the repo root.

## Steps

1. Find what changed: the diff against `main`, or the files you were given.
2. Run the tools and report what they print:

   ```sh
   pnpm lint:all --filter=@shopware-ag/meteor-component-library
   pnpm lint:types --filter=@shopware-ag/meteor-component-library
   pnpm --dir packages/component-library exec vitest run src/components/mt-<name> src/public-api.spec.ts
   ```

3. Go through the checks for everything the change adds or touches.
4. Report the findings.

## Checks

### Status

- The diff of `packages/component-library/src/__snapshots__/public-api.spec.ts.snap` lists every change to the exports and to the props, events and slots. Check each one against "What counts as breaking".
- On a stable component, every prop, slot and event is still there, with the same name, the same values and the same payload.
- No dependency was removed from the package.
- A class name or custom property of a stable component was not renamed.
- The docs page of a new component starts with the experimental banner.

### Files and names

- Parts that an app puts together are components of their own, named `mt-{parent}-{part}` and placed in the folder of the parent. They are not props such as `showTrigger` and `triggerLabel` on one component.
- Every public part is exported from `packages/component-library/src/index.ts`.
- Parts share their state with `provide` and `inject`.
- A part that apps do not use directly is not exported and sits in `_internal/`: in the folder of its component, or in `src/components/_internal/` when several components share it.

### Props

- A prop is named after what the component does, not after why the app sets it.
- An array is a plural noun, a single object a singular one.
- A boolean is a positive adjective, ends in `-able` for something the user can do, or is `show` plus the part. Not set, it reads correctly as `false`.
- An option prop uses the name and the values from the Options table. `type`, `kind`, `mode` and `style` do not stand in for them, and `"default"` is not a value.
- `size` uses the names from `2xs` to `3xl`, and the docs page says what each one means and which one is the default.
- Text props and the other standard props use the names and types from their tables.
- The JSDoc comment tells an app developer what the prop does. It does not just repeat the name.

### Slots

- A slot is named after the part it fills, with the same word as the prop and the class of that part.
- A position is only in the name when the part has two slots.
- A part from the list of names to reuse has that name.
- A slot passes state to its content when the content needs it.

### Events

- A change of a value or a state is only reported with `update:<prop>`.
- An action of the user is a verb in its base form, with the part in front, and uses a verb from the list when one fits.
- `change` only exists on fields a user types in. It fires when editing is finished and passes the value.
- Every payload is typed.
- A native event is only declared in the two cases the page names. It then keeps its native name and passes the native event object.

### State

- Every value an app can control is a model written with `defineModel`.
- A component that wraps another one passes a model on with `v-model`.
- The docs page of a component with a model explains what passing only the value does.

### Styling

- A modifier is the value alone. The prop name is only added when two props can have the same value.
- `is--` and `has--` classes are only used for states, and each for the right case. Option values are modifiers.
- A state the browser knows is a pseudo-class, not a class.
- A custom property that apps may set is listed on the docs page of the component.

### Interaction states

- Every state the component can be in is styled: resting, hover, focus, pressed and disabled, each with the token of the matching name.
- Focus is shown with `:focus-visible` and the focus ring from the Interactions page. Only the offset differs.

### Accessibility

- The component starts from the semantic HTML element. ARIA is only added where HTML has nothing to offer.
- Every control has an accessible name. A control that only shows an icon requires an `aria-label`.
- State is exposed through native attributes or ARIA.
- Everything works with the keyboard alone, and the spec tests it.
- The Accessibility section of the docs page describes the keyboard behavior.

### Built-in texts

- Every text a user reads or hears, `aria-label` texts included, is read with `t()` and exists in English and in German.

### Component code

- Behavior that reka-ui offers is built on reka-ui: overlays, menus, focus handling, keyboard navigation.
- Nothing is written by hand that the table "Existing helpers" names, or that Vue, reka-ui or VueUse offer.
- A code comment says why the code is the way it is, not what it does, in one or two lines.

### Tests

The rules for the kind of a test and for stories are on the Testing page: `apps/docs/content/1.documentation/2.guidelines/5.testing.md`. Read it before you report against a story or against the kind of a test.

- The spec covers what an app and a user can do with the component: props that change behavior, slots, events, models, the keyboard, and role, name and state.
- No test is one the page rules out: a test of the look, one test per value of a prop, a test of internals, a test of what Vue, reka-ui or the browser already do, a test of config.
- A new test covers behavior from the page's list that no test covered before. A fix or a small change does not need a test of its own.
- Every new test has the right kind: a spec by default, an interaction story when the behavior needs a real browser, a visual test story when the look is what could break.
- No behavior is checked twice: not in a spec and in a story, and not again in a component that uses a shared part.
- A new visual test story shows a look that no other screenshot shows. Variants that fit on one screen share a story.
- No check passes whatever happens, such as `toBeDefined()` on an element that was just looked up. No test waits a fixed time.
- No test was removed, skipped or weakened without a reason in the pull request.
- The spec follows [the test style guide](../create-component/references/test-style-guide.md).
- The interactive stories file has a `VisualTest` story that shows the variants.

### Documentation

- The component has a docs page that follows `apps/docs/DOCS_STANDARD.md` and is listed in its sidebar section.

### Changeset

- A change that reaches apps has a changeset in `.changeset/` that says what changes for them. This rule is in the root `AGENTS.md`, not on the guidelines page.

## Not findings

- A name or a pattern on a stable component that the change did not add. Stable components keep their API.
- Code the change does not touch, and findings that are recorded in `eslint-suppressions.json` or `stylelint-suppressions.json`.
- Anything lint or Prettier checks. Run them, do not check casing, prefixes, tokens or formatting by eye.
- A missing test per variant. The visual test shows the variants.
- A fix or a small change without a new test.
- Missing support for right-to-left layouts.
- A preference that no rule on the guidelines page backs.

## Report

List the findings, the most serious first: a changed API of a stable component, then rules that are not met, then missing files. Give each one with file and line, what is wrong, and the section of the guidelines page that defines the rule.

Do not list what is fine. If there are no findings, say so. Change nothing unless you were asked to fix the findings.
