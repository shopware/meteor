---
title: Brand
description: A logo with the name of the shop or app next to it, and an optional second line below the name.
---

::warning
**Experimental:** This component is in a testing phase, and its API and behavior are not stable yet. Props, events, slots, visual behavior, or accessibility details may change without notice, and the component may be removed at any time.
::

::component-example{name="brand-basic-example"}
::

## Usage

**Brand** shows the logo of the app with a heading, such as the name of the shop, and a subheading, such as the name of the product. The `heading` is required, the `subheading` is optional. It is made for the `header` slot of [**App Sidebar**](/components/app-sidebar) and the `header-start` slot of [**App Header**](/components/app-header), but works anywhere the name of the shop is shown with a logo.

```ts
import { MtBrand } from "@shopware-ag/meteor-component-library";
```

The default logo is the Shopware logo. The `variant` prop shows the logo of another Shopware product instead: `copilot`, `intelligence`, `nexus` or `payments`. The `appearance` prop sets how much it stands out, `primary` by default. The `logo` slot replaces the logo as a whole, including its box.

## Examples

### Variants

Each variant shows the logo of one Shopware product.

::component-example{name="brand-variants-example" class="flex-col items-start!"}
::

### Appearances

`primary` shows a white mark on a blue box, `secondary` a blue mark on a white box. Use `secondary` on dark backgrounds.

::component-example{name="brand-appearances-example" fullWidth inset}
::

### Compact

Only the logo shows.

::component-example{name="brand-compact-example"}
::

## API reference

:component-api

## Best practices

::do-dont{vertical}
#do

- Use the name of the shop or app as the heading.
- Use the subheading for one short fact, such as the product or the environment.
- Use the variant of the Shopware product the app belongs to.
- Use the `logo` slot for the logo of another brand.

#dont

- Do not put links or actions into the heading or subheading.
- Do not use **Brand** as the heading of a page. Its heading is plain text, not a heading element.

::

## Behavior

- A heading or subheading that does not fit is cut off with an ellipsis.

## Accessibility

- The logo of every variant is decorative and hidden from screen readers, as the heading next to it names the shop.
- When compact, the heading and subheading are hidden visually but still read by screen readers.
- A custom logo in the `logo` slot brings its own accessibility, for example an image with an `alt` text, or an empty `alt` when it only repeats the heading.
