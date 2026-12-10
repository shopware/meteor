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

## Files

| Path                                                  | Contents                                                  |
| ----------------------------------------------------- | --------------------------------------------------------- |
| `@shopware-ag/meteor-tokens/tokens.css`               | Semantic tokens, light and dark theme                     |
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
- `meteor.resolver.json` names the themes and the files that belong to them.

Colors are stored as OKLCH with a hex value next to it. The CSS files use the hex value.

After a change to the token files, rebuild the CSS files and run the tests,
which check the contrast of the color tokens:

```sh
pnpm --filter @shopware-ag/meteor-tokens build:deliverables
pnpm --filter @shopware-ag/meteor-tokens test:unit
```

## License

Shopware 6 is completely free and released under the [MIT License](./LICENSE.md).
