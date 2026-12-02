---
title: Help Text
description: A small help trigger that reveals brief supporting guidance in a tooltip.
---

::component-example{name="help-text-basic-example"}
::

## Usage

**Help Text** is a small help trigger that reveals brief supporting guidance in a tooltip. Use it next to a label or control for short explanatory details that are helpful but not essential at first glance, keeping interfaces compact while still offering lightweight guidance.

```ts
import { MtHelpText } from "@shopware-ag/meteor-component-library";
```

## Examples

### Label

Pass a `label` to show that text with a dotted underline instead of the help icon, for example to explain a term inside a sentence.

::component-example{name="help-text-label-example"}
::

### Label with custom typography

Wrap **Help Text** in [**Text**](/components/text) to give the label a different size, weight, or color.

::component-example{name="help-text-typography-example" class="flex-col items-start!"}
::

## API reference

:component-api

## Best practices

::do-dont{vertical}
#do

- Use **Help Text** for brief, supplementary explanations.
- Place it near the element it describes, such as next to a label.
- Keep the tooltip text short and specific so users can understand it quickly.

#dont

- Do not use **Help Text** for critical information users must always see.
- Do not put lengthy content in the tooltip.
- Do not use it as a substitute for a clear label or necessary inline guidance.

::

## Behavior

- **Help Text** uses a [**Tooltip**](/components/tooltip) internally and shows the provided text on hover, click, or keyboard focus.
- While the trigger has focus, the tooltip stays open until the user presses `Escape`. A click, `Enter`, or `Space` opens it again.
- `placement`, `width`, `showDelay`, and `hideDelay` can adjust how the tooltip behaves.
- The trigger is a small icon button by default. When `label` is set, the trigger is that text with a dotted underline instead of the icon. It wraps across lines like the text around it.
- The label takes the font and color of the surrounding text, for example of a [**Text**](/components/text) around it. On hover, only the underline changes.
- Keep the content concise and contextual with either trigger.

## Accessibility

- Only use **Help Text** for optional supporting guidance, not for instructions users must read to complete a task.
- Keep the tooltip text short enough to be understood quickly when focus moves to the trigger.
- Make sure the nearby label or surrounding UI still makes sense without opening the tooltip.
- The icon trigger has the accessible name "Help". Pass `aria-label` to replace it.
- When set, the `label` is the accessible name of the trigger, so keep it a meaningful term rather than a generic word like "here".
- An `aria-describedby` you pass is added to the tooltip description and does not replace it.

## Related components

- [**Tooltip**](/components/tooltip): when you need more flexible tooltip behavior or a different trigger element.
