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

After a change to the token files, rebuild the CSS files and run the tests.
They check the contrast of the color tokens and fail if the committed CSS files
do not match the token files:

```sh
pnpm --filter @shopware-ag/meteor-tokens build:deliverables
pnpm --filter @shopware-ag/meteor-tokens test:unit
```

## Push to Figma

Figma follows the token files. `push:figma` writes them to the variables of the
Primitives file or of the Tokens file:

```sh
pnpm --filter @shopware-ag/meteor-tokens push:figma primitives
pnpm --filter @shopware-ag/meteor-tokens push:figma tokens
```

Without `--apply` the command only prints what it would change.

1. Check out an up-to-date `main`. A push from another state overwrites Figma with values that are not released.
2. Create `packages/tokens/.env`. You need edit access to both Figma files. The key of a file is the part after `/design/` in its URL. Create the token in Figma under Settings, Security, Personal access tokens. A plan access token from `figma.com/developers/tokens` cannot write variables.

   ```sh
   FIGMA_TOKEN=<personal access token with the scope file_variables:write>
   PRIMITIVE_TOKENS_FILE_KEY=<key of the Primitives file>
   ADMIN_TOKENS_FILE_KEY=<key of the Tokens file>
   ```

3. Run the command and read the report.
4. Run it again with `--apply`.
5. Publish the library in Figma. The command cannot do that.

What the push does:

- It matches variables by name, so a variable keeps its id, its scopes and every place it is used in.
- It hides a deprecated token from publishing and starts its description with `Deprecated:`.
- It keeps a variable that exists only in Figma. `--delete-removed` deletes it.
- It writes a semantic token that points at a primitive with the value of that primitive, so the Tokens file does not depend on the Primitives library.
- It writes the light and the dark theme. The contrast mode and the shadow tokens are not in Figma.

To try a change first, create a branch of the Figma file and pass its key with `--file-key <key>`.

The same push runs from GitHub without a local setup: start the workflow
"Push tokens to Figma" under Actions. Its summary shows the dry run. On `main`
it then waits for a reviewer of the `figma` environment before it writes; on
any other branch it stops after the dry run.

The workflow writes with a personal access token that is stored as
`FIGMA_WRITE_TOKEN` in the `figma` environment. Figma limits such a token to 90
days, so it has to be renewed there when the write job fails to authenticate.

## License

Shopware 6 is completely free and released under the [MIT License](./LICENSE.md).
