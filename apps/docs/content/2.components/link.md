---
title: Link
description: A text-level navigation control that moves users to another page, route, or destination.
---

::component-example{name="link-basic-example"}
::

## Usage

**Link** is a text-level navigation control that moves users to another page, route, or destination. Use it for inline links, secondary navigation, and text-level actions where the destination should feel lightweight and text-like instead of button-like, and use the `type` prop when an internal or external destination should be signaled visually.

```ts
import { MtLink } from "@shopware-ag/meteor-component-library";
```

## Examples

### Variants

The `primary` variant is the default. Use `critical` for links that lead to a destructive or risky destination. Use `neutral` when the link does not need to stand out from the surrounding text, or when it should not draw attention away from nearby elements that carry a semantic color, such as the icon of a [**Banner**](/components/banner) or a [**Badge**](/components/badge).

::component-example{name="link-variants-example" class="flex-col items-start!"}
::

### Disabled

::component-example{name="link-disabled-example" class="flex-col items-start!"}
::

### External

::component-example{name="link-external-example" class="flex-col items-start!"}
::

### Internal

::component-example{name="link-internal-example" class="flex-col items-start!"}
::

## API reference

:component-api

## Best practices

::do-dont{vertical}
#do

- Use link text that clearly describes the destination or result.
- Use the `type` prop when an internal or external destination should be signaled visually.
- Keep **Link** close to the content or context it belongs to.
- Use the `neutral` variant when the link does not need emphasis, or when it sits next to elements with a semantic color, so it does not compete with them.

#dont

- Do not use **Link** for actions that stay on the current page.
- Do not use vague text such as `Click here` when the destination matters.
- Do not disable a link unless removing navigation is genuinely necessary.
- Do not use the `neutral` variant when the link is the main way forward and people need to find it quickly.

::

## Behavior

- **Link** can render different elements through the `as` prop and defaults to a `router-link`.
- `variant` changes the visual emphasis, while `type` can add an internal or external direction cue.
- `disabled` removes the active destination and click behavior.

## Accessibility

- Link text should make sense out of context so screen reader users can understand the destination.
- Use **Link** only when the control actually navigates somewhere.
- Make sure disabled links are used sparingly, since unavailable navigation can be confusing.

## Related components

- [**Button**](/components/button): when the user should trigger an action on the current page.
- [**Breadcrumb**](/components/breadcrumb): when the user should see and move along the path to the current page.
