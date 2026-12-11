This repository contains the Design Tokens for the Meteor Design System at shopware.

## Installation

```sh
npm install @shopware-ag/meteor-tokens
```

## Usage

Import the CSS file with the semantic tokens. It holds the light and the dark theme.

```js
import '@shopware-ag/meteor-tokens/tokens.css';
```

Now, you're able to make use of the Design Tokens through
CSS custom properties, like this:

```css
.sw-button {
  background-color: var(--color-interaction-primary-default);
}
```

To switch to the dark mode add the attribute `data-theme="dark"` to
a DOM element as far up in the DOM tree as possible.

```html
<body data-theme="dark">
  <!-- Your application -->
</body>
```

## Contrast mode

`tokens.css` also holds a contrast mode for both themes. It makes colored text
and icons and the neutral borders stronger, and in the dark theme also the
colored borders and the focus ring. In this mode text reaches a contrast of
4.5:1 on every neutral fill, and the border of form controls 3:1 on every
surface and neutral background.

The mode follows the system setting (`prefers-contrast: more`). To set it
yourself, add `data-contrast` to the root element: `more` turns the mode on,
`no-preference` turns it off whatever the system says.

```html
<html data-contrast="more"></html>
```

`data-contrast="more"` also works on any other element, next to or inside
`data-theme="dark"`.

If you load the themes through `administration/light.css` and
`administration/dark.css`, import `contrast.css` as well.

## Files

| Path                                                  | Contents                                                  |
| ----------------------------------------------------- | --------------------------------------------------------- |
| `@shopware-ag/meteor-tokens/tokens.css`               | Semantic tokens, light and dark theme, with contrast mode |
| `@shopware-ag/meteor-tokens/contrast.css`             | The tokens that the contrast mode changes, on their own   |
| `@shopware-ag/meteor-tokens/administration/light.css` | Semantic tokens of the light theme only                   |
| `@shopware-ag/meteor-tokens/administration/dark.css`  | Semantic tokens of the dark theme only                    |
| `@shopware-ag/meteor-tokens/primitives.css`           | Primitive tokens: color palettes, scale, font weights     |
| `@shopware-ag/meteor-tokens/tailwind`                 | Primitive tokens as a Tailwind theme                      |
| `@shopware-ag/meteor-tokens/tailwind/tokens`          | Semantic tokens as a Tailwind theme                       |
| `@shopware-ag/meteor-tokens/tailwind/administration`  | The same Tailwind theme under its previous path           |
| `@shopware-ag/meteor-tokens/tokens/*`                 | The token files and the resolver file they are built from |

The primitive tokens are not a stable API. Their number and values can change
in any release, so use the semantic tokens in product code.

## Token files

The token files in `tokens/` are the source of truth. They follow the
[Design Tokens format 2025.10](https://www.designtokens.org/):

- `primitives.tokens.json` holds the primitive tokens.
- `light.tokens.json` and `dark.tokens.json` hold the semantic tokens of each theme, as references to the primitives.
- `light-contrast.tokens.json` and `dark-contrast.tokens.json` hold only the tokens that the contrast mode changes in each theme.
- `meteor.resolver.json` names the themes and the files that belong to them. The context `light-contrast` is the light theme with its contrast file on top, and `dark-contrast` the same for dark.

Colors are stored as OKLCH with a hex value next to it. The CSS files use the hex value.

After a change to the token files, rebuild the CSS files and run the tests,
which check the contrast of the color tokens:

```sh
pnpm --filter @shopware-ag/meteor-tokens build:deliverables
pnpm --filter @shopware-ag/meteor-tokens test:unit
```

## License

Shopware 6 is completely free and released under the [MIT License](./LICENSE.md).
