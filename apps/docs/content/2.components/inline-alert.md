---
title: Inline Alert
description: A short, borderless message with a status icon that sits in the flow of the content.
---

::component-example{name="inline-alert-basic-example"}
::

## Usage

**Inline Alert** shows a short message with a status icon in front of it, directly next to the content it is about, such as inside a card. Use it for hints and notices that need less visual weight than a [**Banner**](/components/banner). The message goes in the default slot, so it can contain links and tooltips.

```ts
import { MtInlineAlert } from "@shopware-ag/meteor-component-library";
```

## Examples

### Variants

::component-example{name="inline-alert-variants-example" class="flex-col items-start! gap-2!"}
::

### Links and tooltips

The default slot takes any inline content. [**Link**](/components/link) and [**Tooltip**](/components/tooltip) work inside it.

::component-example{name="inline-alert-rich-content-example"}
::

## API reference

:component-api

## Best practices

::do-dont{vertical}
#do

- Place it right next to the content it is about.
- Keep the message to one or two short sentences.
- Choose the `variant` that matches the meaning of the message.
- Write the message so it is clear without the icon.

#dont

- Do not use **Inline Alert** for messages that are important for the whole page; use [**Banner**](/components/banner) instead.
- Do not use it for temporary feedback after an action; use [**Snackbar**](/components/snackbar) instead.
- Do not put buttons or form fields inside it.
- Do not change the font size or the icon size with your own styles.

::

## Behavior

- The message uses the `xs` font size. Content in the slot inherits it, so links and other inline elements match the text.
- When the message wraps, the icon stays aligned with the first line.

## Accessibility

- The icon is decorative and hidden from assistive technology, so the text must carry the meaning on its own. Start critical messages with words that make the severity clear.
- **Inline Alert** has no live region role. Screen readers do not announce it when it appears. If the message shows up in response to an action and users need to hear it, render it inside a container with `role="status"` that is already on the page before the message appears.

## Related components

- [**Banner**](/components/banner): when the message needs a title, a close button, or more visual weight.
- [**Help Text**](/components/help-text): when the hint should stay hidden behind an icon until users ask for it.
