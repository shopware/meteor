# Changelog

## 5.14.0

### Minor Changes

- [#1462](https://github.com/shopware/meteor/pull/1462) [`18f2f57`](https://github.com/shopware/meteor/commit/18f2f5772a77279128e0c3e46e1f517fd7d20324) Thanks [@fabianhueske](https://github.com/fabianhueske)! - Add an `icon` to `BreadcrumbItem` that shows an icon in front of the item's label, always in the regular variant and sized to the breadcrumb's `size`. The label now renders in its own `span` inside the link or the current-page element. Add a `hideCurrent` prop to `mt-breadcrumb` that visually hides the current page and the separator before it, while both keep their space.

- [#1462](https://github.com/shopware/meteor/pull/1462) [`18f2f57`](https://github.com/shopware/meteor/commit/18f2f5772a77279128e0c3e46e1f517fd7d20324) Thanks [@fabianhueske](https://github.com/fabianhueske)! - Add experimental components for the structure of an application. They are still in development and not ready for use yet: their API may change or be removed in any release without notice.

  - Components: `mt-app`, `mt-page`, `mt-panel`, `mt-app-panel-trigger`, `mt-app-header`, `mt-app-sidebar`, `mt-brand`, `mt-user`, `mt-user-menu`, `mt-announcement`, `mt-content-header`, `mt-container`
  - Composables: `useApp`, `useAppRegions`, `useAppLoading`, `useUnsavedChanges`, `usePage`
  - Types: `MtAppContext`, `MtAppPanel`, `MtAppRegions`, `MtPageContext`, `MtPagePanel`

- [#1462](https://github.com/shopware/meteor/pull/1462) [`18f2f57`](https://github.com/shopware/meteor/commit/18f2f5772a77279128e0c3e46e1f517fd7d20324) Thanks [@fabianhueske](https://github.com/fabianhueske)! - With Vue Router, `mt-navigation` now highlights the item of the current page on its own: the item whose `to` points to the current route or to a page above it, the most specific one when several do. This applies on every page where neither `active` nor `is-active` names an item, so navigations with their own rule start highlighting an item on pages their rule doesn't cover.

- [#1462](https://github.com/shopware/meteor/pull/1462) [`18f2f57`](https://github.com/shopware/meteor/commit/18f2f5772a77279128e0c3e46e1f517fd7d20324) Thanks [@fabianhueske](https://github.com/fabianhueske)! - Add an `orientation` prop to `mt-navigation`. With `orientation="horizontal"` the top-level rows run in a line and open their nested rows in a floating panel on hover, or on click with the keyboard or touch. Tab moves from a row into its open panel and on to the next row, the arrow keys move between the rows of the bar and of the panel, and Escape closes the panel and returns the focus to its row. A row of `mt-navigation` now either links to a page or holds nested rows: the `NavigationItem` type no longer allows `to` or `href` together with `children`.

- [#1462](https://github.com/shopware/meteor/pull/1462) [`18f2f57`](https://github.com/shopware/meteor/commit/18f2f5772a77279128e0c3e46e1f517fd7d20324) Thanks [@fabianhueske](https://github.com/fabianhueske)! - Rename the experimental `mt-nav` component to `mt-navigation`. Import it as `MtNavigation` instead of `MtNav`. Its CSS classes and custom properties now start with `mt-navigation` instead of `mt-nav`, and its types are renamed to match: `NavItem`, `NavSection`, `NavActiveMatcher`, `NavLinkComponent`, `NavLinkTarget` and `NavOrientation` are now `NavigationItem`, `NavigationSection`, `NavigationActiveMatcher`, `NavigationLinkComponent`, `NavigationLinkTarget` and `NavigationOrientation`.

### Patch Changes

- [#1462](https://github.com/shopware/meteor/pull/1462) [`18f2f57`](https://github.com/shopware/meteor/commit/18f2f5772a77279128e0c3e46e1f517fd7d20324) Thanks [@fabianhueske](https://github.com/fabianhueske)! - Console messages from the component library now share one format: `[Meteor] <component>: <message>`, for example ``[Meteor] mt-checkbox: The `checked` prop is deprecated and will be removed. Use `v-model` (modelValue / update:modelValue) instead.`` Warnings about how a component is used, including deprecations, now show once per message and only in development, so they no longer appear in production builds. Errors from failed requests or icons that can't be loaded still show in production. If you filter or test console output by the old message text, update it to the new format. Because each warning shows only once per page, a test that expects the same warning as an earlier test in the same file won't see it again.

- [#1575](https://github.com/shopware/meteor/pull/1575) [`887f30b`](https://github.com/shopware/meteor/commit/887f30bde3f986ee03168b44292b026ab7bcbb84) Thanks [@alastair-simon](https://github.com/alastair-simon)! - Don't render the empty `headerRight` wrapper in `mt-card` so it no longer adds a gap to the card header

- [#1575](https://github.com/shopware/meteor/pull/1575) [`887f30b`](https://github.com/shopware/meteor/commit/887f30bde3f986ee03168b44292b026ab7bcbb84) Thanks [@alastair-simon](https://github.com/alastair-simon)! - Fix `mt-text-editor` flagging empty and plain-text content as custom code, which locked the visual editor until the user applied a code change.

- [#1575](https://github.com/shopware/meteor/pull/1575) [`887f30b`](https://github.com/shopware/meteor/commit/887f30bde3f986ee03168b44292b026ab7bcbb84) Thanks [@alastair-simon](https://github.com/alastair-simon)! - Fix `mt-modal-action`, `mt-modal-trigger` and `mt-modal-close` dropping named slots. Only the default slot reached the component passed with `as`, so an `iconFront` or `iconBack` slot for an `mt-button` was not rendered.

- [#1462](https://github.com/shopware/meteor/pull/1462) [`18f2f57`](https://github.com/shopware/meteor/commit/18f2f5772a77279128e0c3e46e1f517fd7d20324) Thanks [@fabianhueske](https://github.com/fabianhueske)! - `mt-navigation` no longer scrolls or fades its edges on its own. It grows with its rows, so the surrounding container decides how overflowing rows scroll.

- [#1575](https://github.com/shopware/meteor/pull/1575) [`887f30b`](https://github.com/shopware/meteor/commit/887f30bde3f986ee03168b44292b026ab7bcbb84) Thanks [@alastair-simon](https://github.com/alastair-simon)! - Fix `mt-tabs` showing the "More" button although all tabs fit. The tab widths were only measured once on mount, so after the items or their labels changed, tabs were moved into the more menu based on outdated widths. The widths are now measured again whenever the items change. They are also measured again when a web font finishes loading, because the labels get a different width once the font replaces the fallback font.

- [#1575](https://github.com/shopware/meteor/pull/1575) [`887f30b`](https://github.com/shopware/meteor/commit/887f30bde3f986ee03168b44292b026ab7bcbb84) Thanks [@alastair-simon](https://github.com/alastair-simon)! - Fix `mt-url-field` corrupting internationalized domain names while typing. Every keystroke wrote the punycode host back into the input, so typing `müller-test.de` ended up as `xn--m-ehaller-test.de`. The input now keeps the typed text until the value is committed (enter key or leaving the field), while the model value is still normalized on every keystroke. A typed or pasted protocol still moves into the protocol button right away.

- [#1575](https://github.com/shopware/meteor/pull/1575) [`887f30b`](https://github.com/shopware/meteor/commit/887f30bde3f986ee03168b44292b026ab7bcbb84) Thanks [@alastair-simon](https://github.com/alastair-simon)! - Fix `mt-url-field` breaking on a URL with a lone `%`, such as `example.com/100%`. Decoding the value for display threw an error, so the field failed to render.

- [#1575](https://github.com/shopware/meteor/pull/1575) [`887f30b`](https://github.com/shopware/meteor/commit/887f30bde3f986ee03168b44292b026ab7bcbb84) Thanks [@alastair-simon](https://github.com/alastair-simon)! - Fix `mt-url-field` dropping ports while typing. Typing `localhost:4433` ended up as `localhost3`, because the default port was removed from the input mid-typing. The `change` event still emits the normalized value, and a value set from outside replaces the text the user is typing.

- [#1462](https://github.com/shopware/meteor/pull/1462) [`18f2f57`](https://github.com/shopware/meteor/commit/18f2f5772a77279128e0c3e46e1f517fd7d20324) Thanks [@fabianhueske](https://github.com/fabianhueske)! - `mt-theme-provider` now follows changes of its `future` prop after it has mounted. Before, only the value it had when it mounted applied.

## 5.13.0

### Minor Changes

- [#1518](https://github.com/shopware/meteor/pull/1518) [`3fef4ee`](https://github.com/shopware/meteor/commit/3fef4ee142f7e00775fca7ffde68e2ce31937a46) Thanks [@joberthel](https://github.com/joberthel)! - Add `constrainToViewport` to `mt-floating-ui`. It is disabled by default; when enabled, floating content flips and shifts to stay at least 16 pixels within the viewport. The default slot receives the available space as `availableWidth` and `availableHeight`, also set as the CSS variables `--mt-floating-ui-available-width` and `--mt-floating-ui-available-height`, so consumers can limit and scroll their own content.

- [#1549](https://github.com/shopware/meteor/pull/1549) [`56a4026`](https://github.com/shopware/meteor/commit/56a40264ea7f739a94f8bde1c72efcb307bc3f7d) Thanks [@fabianhueske](https://github.com/fabianhueske)! - Add a `label` prop to `mt-help-text`. When set, the trigger shows that text with a dotted underline instead of the help icon and reveals the tooltip on hover or focus. Clicking the trigger or pressing Enter or Space on it now opens the tooltip instead of closing it. On a touch screen, a tap elsewhere closes it again. Attributes and listeners passed to `mt-help-text` now apply to the trigger only and no longer to the tooltip as well. An `id` or `aria-describedby` passed to `mt-help-text` no longer breaks its tooltip. The icon trigger now has the accessible name "Help".

- [#1557](https://github.com/shopware/meteor/pull/1557) [`71753e5`](https://github.com/shopware/meteor/commit/71753e57d852dd581f231a62b98ce9c4ee9c2f3e) Thanks [@fabianhueske](https://github.com/fabianhueske)! - Add `mt-inline-alert`, a short message with a status icon in front of it. The message goes in the default slot, so it can contain links and tooltips.

### Patch Changes

- [#1551](https://github.com/shopware/meteor/pull/1551) [`efb1633`](https://github.com/shopware/meteor/commit/efb1633393fd6e5922c09b8eadcd3f83e721a317) Thanks [@fabianhueske](https://github.com/fabianhueske)! - Center the icon and the close button of mt-banner on the first line of text, with or without a title. Content in the `customIcon` slot is centered the same way. A banner without default slot content no longer has extra space below its title. The padding of mt-banner is reduced from 20px to 14px, the gap between icon, text and close button from 12px to 10px, the gap between title and text from 4px to 2px, and the icon from 16px to 14px. The title of mt-banner is now semibold instead of bold. The close button of mt-banner now has a hover and pressed background that is tinted from the text color, so it fits every variant.

- [#1544](https://github.com/shopware/meteor/pull/1544) [`3ab509b`](https://github.com/shopware/meteor/commit/3ab509bf36f4bb597487158b2952e39699130f21) Thanks [@fabianhueske](https://github.com/fabianhueske)! - Increase the specificity of the mt-banner title styles so they no longer get overridden by mt-text when stylesheets load in a different order, as in the Shopware Administration

- [#1539](https://github.com/shopware/meteor/pull/1539) [`5d5a868`](https://github.com/shopware/meteor/commit/5d5a868d424577b9622a0c77a79d51f9133d4b15) Thanks [@fabianhueske](https://github.com/fabianhueske)! - Fix `mt-collapsible-content` playing its open animation again when a hidden parent, such as a closed drawer, shows it. It now only animates when it opens or closes while it is visible

- [#1540](https://github.com/shopware/meteor/pull/1540) [`0e6ee7a`](https://github.com/shopware/meteor/commit/0e6ee7acac53ca151527080230fbf5e43e2844c2) Thanks [@fabianhueske](https://github.com/fabianhueske)! - `mt-select` and `mt-tooltip` now call `preventDefault()` on the Escape `keydown` event when Escape closes their result list or tooltip. Your own Escape handlers can check `event.defaultPrevented` to leave that press alone, so one press doesn't also close a surrounding dialog.

- [#1513](https://github.com/shopware/meteor/pull/1513) [`b6fbc86`](https://github.com/shopware/meteor/commit/b6fbc864d100540c594440873aca90a738cfe964) Thanks [@AydinHassan](https://github.com/AydinHassan)! - Fix the copy button of fields such as `mt-text-field` copying nothing inside `mt-modal` while saying the text was copied. It now copies through the Clipboard API, falls back to `execCommand` where the API is unavailable (plain `http://`) or refuses (an iframe without `clipboard-write`), and only says so when copying worked.

- [#1566](https://github.com/shopware/meteor/pull/1566) [`d6d256c`](https://github.com/shopware/meteor/commit/d6d256c1d4e3575e597044f61ff0936ba34b8dea) Thanks [@mstegmeyer](https://github.com/mstegmeyer)! - Keep the radio circle of mt-radio-group-item and mt-radio-group-indicator at its full size next to a label or content that wraps onto several lines. The radio circle of mt-radio-group-item is now centered on the first line of its label instead of on the whole label.

- [#1549](https://github.com/shopware/meteor/pull/1549) [`56a4026`](https://github.com/shopware/meteor/commit/56a40264ea7f739a94f8bde1c72efcb307bc3f7d) Thanks [@fabianhueske](https://github.com/fabianhueske)! - `mt-tooltip` now closes when you press Escape, Enter or Space on the focused trigger while the pointer rests on the tooltip. Before, the tooltip stayed open and the Escape press was still marked as handled.

- [#1540](https://github.com/shopware/meteor/pull/1540) [`0e6ee7a`](https://github.com/shopware/meteor/commit/0e6ee7acac53ca151527080230fbf5e43e2844c2) Thanks [@fabianhueske](https://github.com/fabianhueske)! - Fix the unit dropdown of `mt-unit-field` opening behind modals. When Escape closes the dropdown, it now calls `preventDefault()` on the `keydown` event before other listeners see it, so a surrounding dialog can leave that press alone.

- [#1541](https://github.com/shopware/meteor/pull/1541) [`e246edd`](https://github.com/shopware/meteor/commit/e246edde2698e7ea95ac725702fbc6db6dab121a) Thanks [@fabianhueske](https://github.com/fabianhueske)! - Update `reka-ui` from `^2.6.0` to `^2.10.5`. The components built on it now use this version: `MtDropdownMenuRoot`, `MtDropdownMenuPortal`, `MtDropdownMenuTrigger`, `MtDropdownMenuSub`, `MtActionMenu`, the collapsed items menu of `MtBreadcrumb` and `MtCollapsible`.

- Updated dependencies [[`c89d9b0`](https://github.com/shopware/meteor/commit/c89d9b0ba99eea88abb007b37be8f049ecb48180), [`ce0674a`](https://github.com/shopware/meteor/commit/ce0674a6fa8986cb7579bc4c0d30df2f1ab354a3)]:
  - @shopware-ag/meteor-admin-sdk@6.20.0

## 5.12.0

### Minor Changes

- [#1521](https://github.com/shopware/meteor/pull/1521) [`ea994f9`](https://github.com/shopware/meteor/commit/ea994f93442c2d600c79ef8622ed8f323b235ab3) Thanks [@fabianhueske](https://github.com/fabianhueske)! - Add the `mt-file-icon` component, a page with a folded corner that shows the category and format of a file, resolved from its file name, extension or MIME type, with a broken preview for files that failed to load

- [#1481](https://github.com/shopware/meteor/pull/1481) [`fdfe795`](https://github.com/shopware/meteor/commit/fdfe7955ab08cea34e7b4b023b6185408735313d) Thanks [@fabianhueske](https://github.com/fabianhueske)! - Add the `mt-scroll-area` component, a scroll container that fades its content out at the edges while there is more to scroll, with the scrollbar hidden by default and the native scrollbar available through the `scrollbar` prop

- [#1525](https://github.com/shopware/meteor/pull/1525) [`5416a4d`](https://github.com/shopware/meteor/commit/5416a4d5c5dd818fe813866c5d05d5d6df0fda07) Thanks [@daniel3010](https://github.com/daniel3010)! - Add the `mt-stepper` component, which shows the steps of a multi-step process in a vertical or horizontal list and marks them as completed, current, or upcoming. It only displays progress: the page passes the current step and moves it with its own controls.

- [#1500](https://github.com/shopware/meteor/pull/1500) [`70f2ea7`](https://github.com/shopware/meteor/commit/70f2ea789d96a8592ecebd7b263f4ba250d22cce) Thanks [@fabianhueske](https://github.com/fabianhueske)! - Components now set the style of the icons passed to them: `mt-banner`, `mt-badge` and the field hints always show solid icons, `mt-empty-state` and `mt-action-menu-item` regular ones, and the rows of `mt-nav` regular icons that turn solid while active. Icon names work with or without a style, such as `cog` or `regular-cog`

- [#1511](https://github.com/shopware/meteor/pull/1511) [`82ab84e`](https://github.com/shopware/meteor/commit/82ab84e48905068611f6f2dcf0136967aa9acd74) Thanks [@alastair-simon](https://github.com/alastair-simon)! - Add the `plainDate` prop to `mt-datepicker`. With `date-type="date"` and `plain-date` the picker reads and emits the plain calendar day as `yyyy-MM-dd`, for example `2000-01-15`, independent of the `time-zone` and of the browser. Use it for days that are the same everywhere, such as birthdays. Pass the value as a `yyyy-MM-dd` string, because a Date object is read as its day on the user's clock. Without it, the picker keeps its current value, so existing pickers are unchanged.

- [#1470](https://github.com/shopware/meteor/pull/1470) [`666c171`](https://github.com/shopware/meteor/commit/666c17172be5c34f21003c8f83fb83a47b02f721) Thanks [@fabianhueske](https://github.com/fabianhueske)! - Deprecate `mt-toast` and its `Toast` type. They will be removed in the next major version. Use `mt-snackbar` with the `useSnackbar` composable instead. The Toast docs page lists how each Toast field maps to a Snackbar option.

- [#1531](https://github.com/shopware/meteor/pull/1531) [`7f2be11`](https://github.com/shopware/meteor/commit/7f2be1157ce94cf0afc560403cf014c0e6c6189d) Thanks [@fabianhueske](https://github.com/fabianhueske)! - Add a `neutral` variant to `mt-link`. It renders the link in the primary text color for places where the brand color would compete with the surrounding content. The underline stays, and the color changes to the new `--color-text-primary-hover` token on hover and while pressed.

### Patch Changes

- [#1516](https://github.com/shopware/meteor/pull/1516) [`a96d21b`](https://github.com/shopware/meteor/commit/a96d21b2f4c7cfe7fc0ba64ee5dcb7a78700009d) Thanks [@gweiermann](https://github.com/gweiermann)! - Fix `mt-modal` pulling focus away from the content of an `mt-floating-ui` that is opened inside the modal. The floating content is teleported to `<body>`, so the modal's focus trap treated it as outside and inputs in it could not be focused or typed into. An open `mt-floating-ui` now adds its content to the focus trap of the enclosing modal, which also covers `mt-popover` and other components built on it.

- [#1492](https://github.com/shopware/meteor/pull/1492) [`6be2a64`](https://github.com/shopware/meteor/commit/6be2a6402453a42e4650a1983b45975e2349c86d) Thanks [@gweiermann](https://github.com/gweiermann)! - Fix `mt-tabs` throwing a render error when the active item is added to `items` after mount, for example when a tab only appears once the page data has loaded.

- Updated dependencies [[`eb75f0c`](https://github.com/shopware/meteor/commit/eb75f0c58705eb18fb30d19990ab8f1cf626c1ce), [`559ac79`](https://github.com/shopware/meteor/commit/559ac79a13ad32095f006b1187614ff668d4983e), [`ca6bdb0`](https://github.com/shopware/meteor/commit/ca6bdb0127c45a27fea8ea1da26d8ac845507961)]:
  - @shopware-ag/meteor-admin-sdk@6.19.0
  - @shopware-ag/meteor-icon-kit@5.13.0

## 5.11.0

### Minor Changes

- [#1473](https://github.com/shopware/meteor/pull/1473) [`621cc43`](https://github.com/shopware/meteor/commit/621cc430e6b04c924476d56cd12d2cea7c59c9ed) Thanks [@fabianhueske](https://github.com/fabianhueske)! - Add an `onClick` handler to the `mt-snackbar` link, so a snackbar can offer follow-up actions such as `Undo` or `Retry` that do not navigate. `link.url` is now optional, and a link without `url` renders as a button. Clicking the link now closes the snackbar and runs `onClick` if present. Code that reads `Snackbar["link"]["url"]` as a `string` needs to handle `undefined`.

- [#1486](https://github.com/shopware/meteor/pull/1486) [`630bc61`](https://github.com/shopware/meteor/commit/630bc61f5d36ba1e8ea431cb472acc30e8ca8896) Thanks [@MartinKrzykawski](https://github.com/MartinKrzykawski)! - Add the `searchable` option to custom buttons with `children` in `mt-text-editor`. The dropdown then shows a search field that filters the children by name and translated label, and an empty state when nothing matches.

### Patch Changes

- [#1477](https://github.com/shopware/meteor/pull/1477) [`8b14c5d`](https://github.com/shopware/meteor/commit/8b14c5d10be43780d2af641c2f6617aa38bbf24b) Thanks [@fabianhueske](https://github.com/fabianhueske)! - Make the check mark of a checked or indeterminate, disabled `mt-checkbox` visible in dark mode. It used a border token as its color and now uses `--color-icon-primary-disabled`, like the dot of a checked, disabled radio.

- [#1474](https://github.com/shopware/meteor/pull/1474) [`7c465bf`](https://github.com/shopware/meteor/commit/7c465bf0536291cb544eda1cccb147687f42cbb6) Thanks [@fabianhueske](https://github.com/fabianhueske)! - Remove the party horn icon from the `new` variant of `mt-promo-badge`.

- Updated dependencies [[`ef4edcf`](https://github.com/shopware/meteor/commit/ef4edcf73728fbd50ee15a759ff8aa4571eec6ca)]:
  - @shopware-ag/meteor-admin-sdk@6.18.0

## 5.10.0

### Minor Changes

- [#1465](https://github.com/shopware/meteor/pull/1465) [`076e0c4`](https://github.com/shopware/meteor/commit/076e0c4d7242ab6426d998b2fc24885bdd564006) Thanks [@fabianhueske](https://github.com/fabianhueske)! - Add the `mt-extension-icon` component, which shows an extension icon in a square box with rounded corners and a subtle border, sized by the `--scale-size-*` tokens, with a placeholder when no image is given or the image fails to load

### Patch Changes

- Updated dependencies [[`7d6249d`](https://github.com/shopware/meteor/commit/7d6249da788bbcd6f0259e97166f99a960b6d436)]:
  - @shopware-ag/meteor-admin-sdk@6.17.0

## 5.9.0

### Minor Changes

- [#1386](https://github.com/shopware/meteor/pull/1386) [`8ec5a71`](https://github.com/shopware/meteor/commit/8ec5a71dbb8daa01263f2c1640c7120da99199cc) Thanks [@alastair-simon](https://github.com/alastair-simon)! - Add the `mt-nav` component for the main application navigation, with sections, up to three levels of nested rows and keyboard navigation. The component is experimental and still under development, so its API may change in upcoming releases.

- [#1459](https://github.com/shopware/meteor/pull/1459) [`2499c76`](https://github.com/shopware/meteor/commit/2499c76a122793d052ea09f91919bf3c2a375880) Thanks [@mstegmeyer](https://github.com/mstegmeyer)! - Add a `disabled` prop to `mt-radio-group-item`, `mt-radio-group-card-item` and `mt-radio-group-custom-item` to disable a single option of a radio group. The `mt-radio-group-indicator` inside a disabled `mt-radio-group-custom-item` is disabled as well, and the custom item passes the state to its default slot as `disabled`.

- [#1401](https://github.com/shopware/meteor/pull/1401) [`f7cc3c9`](https://github.com/shopware/meteor/commit/f7cc3c980e90ff16b4eca1f545116d93db771ca5) Thanks [@fabianhueske](https://github.com/fabianhueske)! - Add a `disabled` prop to `MtStatusDot` that renders the dot in the disabled color token of its variant and turns off `pulse`.

### Patch Changes

- [#1460](https://github.com/shopware/meteor/pull/1460) [`88f18c8`](https://github.com/shopware/meteor/commit/88f18c8dbd3ab391fe7ec076c539c82550bf55fb) Thanks [@aragon999](https://github.com/aragon999)! - Fix form field hints not appearing or disappearing when a conditional `hint` slot changes after mounting.

- [#1374](https://github.com/shopware/meteor/pull/1374) [`b8e77b6`](https://github.com/shopware/meteor/commit/b8e77b6eb9a1fe986d9432f77b1fb9b5bd569af6) Thanks [@hrombach-dsee](https://github.com/hrombach-dsee)! - Fix `mt-tooltip` not updating when the `content` prop changes

- [#1405](https://github.com/shopware/meteor/pull/1405) [`49edc0d`](https://github.com/shopware/meteor/commit/49edc0daa17d81b2d77c91f7c228ed212624b425) Thanks [@fabianhueske](https://github.com/fabianhueske)! - Fix an invalid `@media speech` rule with an empty selector in `mt-tabs.css`. Strict CSS minifiers such as Lightning CSS, which Vite 8 uses, no longer fail when they bundle the stylesheet.

- [#1459](https://github.com/shopware/meteor/pull/1459) [`2499c76`](https://github.com/shopware/meteor/commit/2499c76a122793d052ea09f91919bf3c2a375880) Thanks [@mstegmeyer](https://github.com/mstegmeyer)! - Fix `mt-radio-group-item` and `mt-radio-group-custom-item` emitting `update:modelValue` twice when a label is clicked. Both now select on the native `change` event, like `mt-radio-group-card-item`. Clicks on links, buttons and form controls inside `mt-radio-group-custom-item` no longer select it.

- [#1459](https://github.com/shopware/meteor/pull/1459) [`2499c76`](https://github.com/shopware/meteor/commit/2499c76a122793d052ea09f91919bf3c2a375880) Thanks [@mstegmeyer](https://github.com/mstegmeyer)! - Fix `mt-radio-group-root` leaving its radio group without an accessible name. The group is now labelled by `label` and described by `hint` and `error` in addition to `ariaDescribedBy`, and the label no longer points at an element that does not exist.

- [#1394](https://github.com/shopware/meteor/pull/1394) [`0255689`](https://github.com/shopware/meteor/commit/02556899b6b8875a277748f598042c170e9a0a62) Thanks [@arnoldstoba](https://github.com/arnoldstoba)! - Fix Shift+Tab in `mt-select`: leaving a select backwards no longer clicks the element before it, such as a checkbox or a button, and entering a select backwards opens it like Tab does.

- [#1395](https://github.com/shopware/meteor/pull/1395) [`01286c0`](https://github.com/shopware/meteor/commit/01286c0098feff9109cc77542d545b587c9b8f36) Thanks [@arnoldstoba](https://github.com/arnoldstoba)! - Fix notifications showing twice when `mt-snackbar` is mounted more than once. Only one mounted `mt-snackbar` renders them now.

- [#1403](https://github.com/shopware/meteor/pull/1403) [`480c2dd`](https://github.com/shopware/meteor/commit/480c2dd9e73cea10d47da1a954349d81db930bf2) Thanks [@arnoldstoba](https://github.com/arnoldstoba)! - Fix `mt-tooltip` closing again by itself when its trigger gets focus right after rendering, for example through a quick Tab or a `focus()` call.

- Updated dependencies [[`18bfb4d`](https://github.com/shopware/meteor/commit/18bfb4d9d31d6884b6d3c739e17bf0e0f0d7caf1), [`17f05b1`](https://github.com/shopware/meteor/commit/17f05b15ee5884498f11fc3211dad1be8216c900), [`4a2c88a`](https://github.com/shopware/meteor/commit/4a2c88a9f81eba89be37d44b97a0ee48059ee036)]:
  - @shopware-ag/meteor-admin-sdk@6.16.0
  - @shopware-ag/meteor-icon-kit@5.12.0

## 5.8.0

### Minor Changes

- [#1287](https://github.com/shopware/meteor/pull/1287) [`e65c5e3`](https://github.com/shopware/meteor/commit/e65c5e3e9ccbba4ce3abf05a545abd1fa0035359) Thanks [@arnoldstoba](https://github.com/arnoldstoba)! - Add `mt-divider`: a horizontal or vertical separator line with solid and dashed variants, configurable color token, optional slot content with `center` / `start` / `end` alignment, a `decorative` mode that removes the separator semantics, and a `full-bleed` option that stretches the divider across the padding of surrounding containers such as cards

- [#1365](https://github.com/shopware/meteor/pull/1365) [`828b10b`](https://github.com/shopware/meteor/commit/828b10bb8224f7ff0d3ea8807c82dd53c6173590) Thanks [@arnoldstoba](https://github.com/arnoldstoba)! - Add `MtBreadcrumb` for hierarchy navigation, rendered from an `items` array, with sizes `xs` and `s` and automatic truncation and collapsing of crumbs on narrow containers. Collapsed crumbs stay reachable through an overflow menu.

  `MtActionMenuItem` now also accepts a component for `as`.

- [#1380](https://github.com/shopware/meteor/pull/1380) [`987f78c`](https://github.com/shopware/meteor/commit/987f78cc0d0bc1b8d28e8458eafab8698c7410eb) Thanks [@daniel3010](https://github.com/daniel3010)! - Add `MtRadioGroupCardItem` for card-style radio options with a label and optional description, shared radio-group state, and keyboard navigation.

- [#1187](https://github.com/shopware/meteor/pull/1187) [`54f20ca`](https://github.com/shopware/meteor/commit/54f20cafd3e586303bed2fdc0e3a9df59773e6f0) Thanks [@arnoldstoba](https://github.com/arnoldstoba)! - Remove the SCSS/Sass dependency — all styles are plain CSS. Legacy SCSS colors were replaced with design tokens and popovers/data table now inherit the global typography, which slightly changes some colors and glyphs. The shipped CSS is now minified.

- [#1360](https://github.com/shopware/meteor/pull/1360) [`cb6e680`](https://github.com/shopware/meteor/commit/cb6e680bc03123b9f67e6f82bf8073676e15719e) Thanks [@alastair-simon](https://github.com/alastair-simon)! - mt-datepicker: add the `hint` prop and `#hint` slot for an optional caption below the field, matching the other form fields. A custom hint replaces the default time zone hint of datetime pickers, which now uses the same shared hint styling.

  The time zone hint is now rendered by `mt-field-hint`, which changes its DOM. It used to be `div.mt-datepicker__hint.field-hint > (mt-icon.mt-datepicker__hint-icon, p)` and is now `span.mt-field-hint.mt-datepicker__hint.field-hint > (span.mt-field-hint__icon-wrapper > mt-icon.mt-field-hint__icon, span.mt-field-hint__text)`. The `data-testid="time-zone-hint"` attribute is unchanged. Custom styles that target `.mt-datepicker__hint-icon` or `.mt-datepicker__hint p` need to be updated, and the clock icon is now `aria-hidden`.

### Patch Changes

- [#1373](https://github.com/shopware/meteor/pull/1373) [`a7b15a4`](https://github.com/shopware/meteor/commit/a7b15a4e59ef707f22c2bf69693885ddcccf9cd2) Thanks [@fabianhueske](https://github.com/fabianhueske)! - Align the global font feature settings with the brand guidelines. The `body` styles now only enable `ss01`, `cv10` and `cv11` instead of the previous `cv02`, `cv03`, `cv04`, `cv05`, `cv08`, `cv09` and `cv10` set, which changes the shape of some glyphs.

- [#1335](https://github.com/shopware/meteor/pull/1335) [`8b1fbd3`](https://github.com/shopware/meteor/commit/8b1fbd3cbe67b3327b842a9d7778884cf77a2dcd) Thanks [@fabianhueske](https://github.com/fabianhueske)! - Align the unit select dropdown styling with the select result list

  The dropdown of `mt-unit-field` now uses the same edge spacing, item padding, border radius and hover color as `mt-select-result-list`. The unit trigger no longer shows a pointer cursor while it is disabled. The trigger chevron uses the same icon variant and size as `mt-select` and the number field controls. The dropdown is capped at a maximum width and long unit labels truncate with an ellipsis.

- [#1360](https://github.com/shopware/meteor/pull/1360) [`cb6e680`](https://github.com/shopware/meteor/commit/cb6e680bc03123b9f67e6f82bf8073676e15719e) Thanks [@alastair-simon](https://github.com/alastair-simon)! - mt-field-hint, mt-datepicker: keep the hint icon at its size and centered on the first line when the hint text wraps onto multiple lines. The alignment no longer depends on the `--font-line-height-xs` token or the icon size.

- [#1356](https://github.com/shopware/meteor/pull/1356) [`fa3bfd2`](https://github.com/shopware/meteor/commit/fa3bfd25a32cc26a9564422ddb6444a20dcb4b84) Thanks [@quynhnguyen68](https://github.com/quynhnguyen68)! - Fix autofilled input fields rendering with a white background in dark mode: the `:-webkit-autofill` override hardcoded `#fff`, so Chrome's autofill and autofill-preview states painted the field white with unreadable light text. It now uses the themed background and text tokens, and matches the critical background when the field has an error

- [#1370](https://github.com/shopware/meteor/pull/1370) [`8e7a45f`](https://github.com/shopware/meteor/commit/8e7a45fbbefed65aa6a9d44b79c0503bff731dc1) Thanks [@shyim](https://github.com/shyim)! - Fix `mt-select` rendering its label without associating it with the input. The `identification` generated by `mt-base-field` (the `name` attribute or a generated id) is now forwarded through the `#mt-select-selection` slot scope to `mt-select-selection-list`, which binds it as the search input's `id`. The `<label for="...">` association works again, so the select has an accessible name and clicking the label focuses the field. This also fixes the label association for everything built on `mt-select`, such as `mt-entity-select`, `mt-theme-select`, and the `mt-data-table` pagination select.

- [#1349](https://github.com/shopware/meteor/pull/1349) [`8072707`](https://github.com/shopware/meteor/commit/8072707a4137dcaf2cd094df1fd3a36c2193ef40) Thanks [@gweiermann](https://github.com/gweiermann)! - mt-floating-ui: hide the floating content while its reference element is fully scrolled out of view, instead of letting it float over unrelated UI; consumer-supplied `floatingUiOptions.middleware` now extends the default middleware instead of replacing it

- [#1376](https://github.com/shopware/meteor/pull/1376) [`aa39d19`](https://github.com/shopware/meteor/commit/aa39d198162f1c1a11a4a4b0a73a218c13b14004) Thanks [@arnoldstoba](https://github.com/arnoldstoba)! - Center the tags, the "+N" button and the input inside `mt-select`, and render `size="small"` like the `small` prop

- [#1338](https://github.com/shopware/meteor/pull/1338) [`3fd7290`](https://github.com/shopware/meteor/commit/3fd729088c1e1e9609681198c34299cc91a211bf) Thanks [@arnoldstoba](https://github.com/arnoldstoba)! - Give consumers control over browser and password-manager autofill across form fields. All text-entry fields (`mt-text-field`, `mt-email-field`, `mt-password-field`, `mt-url-field`, `mt-number-field`, `mt-textarea`) forward a new `autocomplete` prop to their native input, e.g. `autocomplete="new-password"` or `autocomplete="off"`. `mt-select` exposes an `enableSearch` prop — disabling it renders a readonly search input that browsers skip — and its search input now opts out of autofill (`autocomplete="off"`, `data-1p-ignore`, `data-lpignore`, `data-bwignore`), as does `mt-search` by default (overridable via the same `autocomplete` prop). `mt-theme-select` disables its unneeded search input

- [#1347](https://github.com/shopware/meteor/pull/1347) [`7a7337c`](https://github.com/shopware/meteor/commit/7a7337c523e02df0f04df4af95fccf4e52e1b02c) Thanks [@alastair-simon](https://github.com/alastair-simon)! - Remove the unused date-fns-tz dependency. Nothing in the library imports it, so it only added weight to every install.

- [#1361](https://github.com/shopware/meteor/pull/1361) [`78070ef`](https://github.com/shopware/meteor/commit/78070efbb54d56cc5c76fe66b7355f9c9daaca82) Thanks [@alastair-simon](https://github.com/alastair-simon)! - Revert the datepicker time zone hint icon sizing change from 5.7.1 (#1345). It caused a visual regression in the hint layout

- [#1363](https://github.com/shopware/meteor/pull/1363) [`dbe6577`](https://github.com/shopware/meteor/commit/dbe6577d22e6cd92bd472362bf4ebd6d84a3e5c4) Thanks [@arnoldstoba](https://github.com/arnoldstoba)! - Stop `mt-snackbar` from stealing keyboard focus when a notification appears

- Updated dependencies [[`54f20ca`](https://github.com/shopware/meteor/commit/54f20cafd3e586303bed2fdc0e3a9df59773e6f0), [`1f4d523`](https://github.com/shopware/meteor/commit/1f4d5230e015c22e048d109601a465e4fb92d46c)]:
  - @shopware-ag/meteor-icon-kit@5.11.0
  - @shopware-ag/meteor-admin-sdk@6.15.0

## 5.7.1

### Patch Changes

- [#1332](https://github.com/shopware/meteor/pull/1332) [`df9d7d2`](https://github.com/shopware/meteor/commit/df9d7d213b5f2595d536615ef97567212eb6d620) Thanks [@keulinho](https://github.com/keulinho)! - Add inheritance support to `mt-datepicker`.

- [#1340](https://github.com/shopware/meteor/pull/1340) [`c06ad7a`](https://github.com/shopware/meteor/commit/c06ad7a9f397d047f43f4c6167fd947b5a4599d5) Thanks [@quando1910](https://github.com/quando1910)! - Add success and error events to the service permission banner, document the banner and its `useServicePermission` composable, and guard service context and permission APIs for Shopware 6.7.14 and newer.

- [#1344](https://github.com/shopware/meteor/pull/1344) [`00c54cb`](https://github.com/shopware/meteor/commit/00c54cbf68d8d244fe6eb0745ea99f5402a9ff6a) Thanks [@arnoldstoba](https://github.com/arnoldstoba)! - Remove the inline-size containers from `mt-number-field` and `mt-unit-field`: the containment broke intrinsic sizing, collapsing the fields to zero width in flex, grid and table layouts. The inner input now carries a small `min-width` so fields cannot be crushed to unusable sizes, and stepper controls are shown unless `showControls` is disabled — `mt-slider` disables them for its compact fields

- [#1336](https://github.com/shopware/meteor/pull/1336) [`5fe40e3`](https://github.com/shopware/meteor/commit/5fe40e3391c0bb34e86a547164dcf9a595a8a17e) Thanks [@keulinho](https://github.com/keulinho)! - Forward `MtTabs` attributes to the tab-list element.

- [#1345](https://github.com/shopware/meteor/pull/1345) [`aef7b6a`](https://github.com/shopware/meteor/commit/aef7b6a6a9da39955ed740b9045cfc4808f517b3) Thanks [@alastair-simon](https://github.com/alastair-simon)! - Keep the hint icon at a fixed size when the hint text does not fit on one line. The datepicker's time zone icon could be squeezed away completely by a long time zone name, and it now stays aligned with the first line of the hint like the other form field hints

- [#1328](https://github.com/shopware/meteor/pull/1328) [`1c00c0a`](https://github.com/shopware/meteor/commit/1c00c0ad45429a61b48756d30bb1852861067040) Thanks [@iwv-stefan-m](https://github.com/iwv-stefan-m)! - Let `mt-link` keep the `href` that `router-link` resolves, instead of overriding it with a stringified route location. Passing a route object such as `:to="{ name: 'sw.customer.detail', params: { id } }"` produced `href="[object Object]"`, which broke hover previews, ctrl/middle-click and "Open link in new tab" while a plain left-click still worked. Disabled links are now fully inert: they render no `href` and clicks on them no longer navigate or bubble

- Updated dependencies [[`c06ad7a`](https://github.com/shopware/meteor/commit/c06ad7a9f397d047f43f4c6167fd947b5a4599d5)]:
  - @shopware-ag/meteor-admin-sdk@6.14.1

## 5.7.0

### Minor Changes

- [#1308](https://github.com/shopware/meteor/pull/1308) [`ede6e3d`](https://github.com/shopware/meteor/commit/ede6e3dac12c0419476b31f1d065d06a44cd1154) Thanks [@quando1910](https://github.com/quando1910)! - Add the `MtGrantPermissionServiceBanner` component and the Admin SDK APIs required to request and manage service permissions. The banner adapts its grant action to the Shopware version and permission state.

### Patch Changes

- [#1322](https://github.com/shopware/meteor/pull/1322) [`f83cc34`](https://github.com/shopware/meteor/commit/f83cc34bd4d36ccd13d587b79111a75c3ae874f7) Thanks [@alastair-simon](https://github.com/alastair-simon)! - Align the form field hint icon with the first line of the hint text instead of the vertical center, so it stays in place when the hint wraps onto multiple lines

- [#1322](https://github.com/shopware/meteor/pull/1322) [`f83cc34`](https://github.com/shopware/meteor/commit/f83cc34bd4d36ccd13d587b79111a75c3ae874f7) Thanks [@alastair-simon](https://github.com/alastair-simon)! - Give every form field story separate Storybook controls for the `hint` prop and the `#hint` slot, so the prop is no longer shadowed by the slot.

- Updated dependencies [[`ede6e3d`](https://github.com/shopware/meteor/commit/ede6e3dac12c0419476b31f1d065d06a44cd1154), [`ee794f9`](https://github.com/shopware/meteor/commit/ee794f94c2ac1612bd1106d0b9f8d49cddfe9fb9), [`80bbd6c`](https://github.com/shopware/meteor/commit/80bbd6cb5b0c1948c1e8b60d5dd05717094c080e)]:
  - @shopware-ag/meteor-admin-sdk@6.14.0
  - @shopware-ag/meteor-tokens@1.4.1

## 5.6.2

### Patch Changes

- Updated dependencies [[`71c0a2c`](https://github.com/shopware/meteor/commit/71c0a2c093950bc9fa661deaa836e8123c741684)]:
  - @shopware-ag/meteor-admin-sdk@6.13.0

## 5.6.1

### Patch Changes

- Updated dependencies [[`4fdee56`](https://github.com/shopware/meteor/commit/4fdee561f0dd0121f0aa8fbc780a62141ab713ab)]:
  - @shopware-ag/meteor-icon-kit@5.10.0

## 5.6.0

### Minor Changes

- [#1139](https://github.com/shopware/meteor/pull/1139) [`26f46b6`](https://github.com/shopware/meteor/commit/26f46b611d5b1e72d28af816b50b2ee2a416017d) Thanks [@alastair-simon](https://github.com/alastair-simon)! - Add an optional `hint` prop to all form fields for rendering a caption below the field. The existing `#hint` slot still works and takes precedence. Hint content now renders with a consistent info-icon style, which also applies to existing `#hint` slot usage.

### Patch Changes

- Updated dependencies [[`579d59a`](https://github.com/shopware/meteor/commit/579d59ad92b44e58d3a800b93489f6e15e5b7ae3)]:
  - @shopware-ag/meteor-admin-sdk@6.12.0

## 5.5.0

### Minor Changes

- [#1284](https://github.com/shopware/meteor/pull/1284) [`2875130`](https://github.com/shopware/meteor/commit/2875130e4b0f582daf95a05d2b33e64f68197e75) Thanks [@arnoldstoba](https://github.com/arnoldstoba)! - Add the `mt-theme-select` component for choosing the application color theme (light, dark, or system) and the `useTheme` composable that resolves the system preference, applies the resolved theme to `data-theme`, and persists the choice.

### Patch Changes

- [#1289](https://github.com/shopware/meteor/pull/1289) [`5377579`](https://github.com/shopware/meteor/commit/5377579ac8b450ea9a86557c91216cc69d29937b) Thanks [@arnoldstoba](https://github.com/arnoldstoba)! - Move `inter-ui` to `devDependencies`. The Inter font files are copied into `dist/assets/fonts/` at build time, so the package stays self-contained — keep using the `font.css` export. If you imported `inter-ui` directly without declaring it, add it to your own `dependencies`.

- [#1289](https://github.com/shopware/meteor/pull/1289) [`5377579`](https://github.com/shopware/meteor/commit/5377579ac8b450ea9a86557c91216cc69d29937b) Thanks [@arnoldstoba](https://github.com/arnoldstoba)! - Stop publishing source maps. They were built with `sourcemap: "hidden"`, so no published file referenced them — removes 23.6 MB of unreachable files from the package.

- [#1289](https://github.com/shopware/meteor/pull/1289) [`5377579`](https://github.com/shopware/meteor/commit/5377579ac8b450ea9a86557c91216cc69d29937b) Thanks [@arnoldstoba](https://github.com/arnoldstoba)! - Stop publishing the `src` directory. The `exports` map only exposes `dist`, so `src` was never reachable through supported imports. If you reached into `src` via raw `node_modules` paths (e.g. SCSS imports), switch to the documented `dist` entry points.

- Updated dependencies [[`2875130`](https://github.com/shopware/meteor/commit/2875130e4b0f582daf95a05d2b33e64f68197e75), [`5377579`](https://github.com/shopware/meteor/commit/5377579ac8b450ea9a86557c91216cc69d29937b)]:
  - @shopware-ag/meteor-admin-sdk@6.11.0
  - @shopware-ag/meteor-icon-kit@5.9.1

## 5.4.0

### Minor Changes

- [#1281](https://github.com/shopware/meteor/pull/1281) [`f091304`](https://github.com/shopware/meteor/commit/f09130459e371d65651446ece113a59868001cca) Thanks [@fabianhueske](https://github.com/fabianhueske)! - Add `MtStatusDot`, a small semantic status dot with variants (`neutral`, `info`, `attention`, `critical`, `positive`), sizes (`s`, `m`, `l`), an optional `pulse` animation for signaling live activity (disabled under reduced motion), and an optional accessible `label`.

  The internal color badge it replaces has been removed and its usages migrated: data table badge columns now render with `MtBadge`, and the tab badge and the `MtBadge` status indicator now use `MtStatusDot`. Existing badge column `variant` values keep working unchanged; those badges now use the standard Badge styling.

### Patch Changes

- Updated dependencies [[`0d8dde1`](https://github.com/shopware/meteor/commit/0d8dde13640bf8c703e779b5e7a7fa80458185fa)]:
  - @shopware-ag/meteor-admin-sdk@6.10.0

## 5.3.2

### Patch Changes

- [#1280](https://github.com/shopware/meteor/pull/1280) [`226f16a`](https://github.com/shopware/meteor/commit/226f16af4dc9e1fca419c7262d6f0d3ece89b516) Thanks [@fabianhueske](https://github.com/fabianhueske)! - Refined several prop types to their literal values so the API reference renders them accurately. The `size` prop of `mt-text-field`, `mt-number-field`, and `mt-unit-field` is now typed as `"small" | "default"`, and the `mt-popover` `width` prop is now typed as `"dynamic" | "large" | "medium" | "small"` to match the value it actually accepts (previously it listed the non-functional `"auto"` and omitted the `"dynamic"` default). These are type-only corrections; the runtime behaviour is unchanged.

- [#1272](https://github.com/shopware/meteor/pull/1272) [`1cbcdb8`](https://github.com/shopware/meteor/commit/1cbcdb8ff0b7ef1040cf1ed21b94a6bf1f4caadc) Thanks [@keulinho](https://github.com/keulinho)! - Fix number field stepping for values with high fractional precision limits.

- [#1279](https://github.com/shopware/meteor/pull/1279) [`de7628d`](https://github.com/shopware/meteor/commit/de7628de4b396ef5d749dcb53633cdeb02b6c222) Thanks [@alastair-simon](https://github.com/alastair-simon)! - The collapsible open and close animations now use `ease-in-out` timing for a smoother transition.

- [#1275](https://github.com/shopware/meteor/pull/1275) [`d292012`](https://github.com/shopware/meteor/commit/d2920123a0f02f3436692b49eae2cdb6472cf009) Thanks [@arnoldstoba](https://github.com/arnoldstoba)! - The modal now focuses the dialog container when it opens instead of the first interactive element. This prevents unintended side effects like an accidentally focused link or a tooltip opening together with the modal, while still moving focus into the dialog for keyboard and screen reader users.

## 5.3.1

### Patch Changes

- [#1269](https://github.com/shopware/meteor/pull/1269) [`1e4749e`](https://github.com/shopware/meteor/commit/1e4749ed333f7497e9ccec1dfd3f102e4197a7de) Thanks [@keulinho](https://github.com/keulinho)! - Fix floating-point rounding after stepping a number field.

- [#1267](https://github.com/shopware/meteor/pull/1267) [`63df47b`](https://github.com/shopware/meteor/commit/63df47b653ec0bc18f35c0c2dbd8eb2e3e772557) Thanks [@arnoldstoba](https://github.com/arnoldstoba)! - Remove the global `html, body` height rule from `styles.css` entirely, restoring the pre-5.2.0 behavior where consumers own their document-level layout.

  The rule has caused problems in both of its variants:

  - `height: 100dvh` (introduced in 5.2.0) deadlocked apps rendered in the Administration's auto-sized iframes at the 150px browser fallback, because the admin-sdk reported the pinned viewport height back to `sw-iframe-renderer`.
  - `min-height: 100dvh` (5.3.0) fixed the deadlock but made iframe auto-resizing a one-way ratchet: `body` never shrinks below the iframe's current height, so `location.startAutoResizer()` never reports a smaller height when content shrinks, and small widgets stay floored at the 150px fallback.

  With the rule removed, auto-sized iframe locations grow **and** shrink with their content again, exactly as on ≤5.1.x.

  If your app relied on the implicit full-viewport height for a percentage-based layout (introduced accidentally in 5.2.0), declare it yourself:

  ```css
  html,
  body {
    height: 100dvh;
  }
  ```

## 5.3.0

### Minor Changes

- [#1242](https://github.com/shopware/meteor/pull/1242) [`db041ae`](https://github.com/shopware/meteor/commit/db041ae91891a272f8abd9da7e5bbf441a3713e1) Thanks [@fabianhueske](https://github.com/fabianhueske)! - Added a way to enable every future flag at once and introduced two new flags. The Theme Provider `future` prop now accepts `{ all: true }` to turn on all current and upcoming flags, so flags added in later releases are opted into automatically. Combine it with overrides to fine-tune, for example `{ all: true, removeCardWidth: false }` to enable everything except a single flag.

  New flags:

  - `removeSwitchMinHeight`: removes the minimum height from a non-bordered `mt-switch`.
  - `bannerFullWidth`: makes `mt-banner` span the full width of its container.

  All flags remain `false` by default, so behavior is unchanged until you opt in.

### Patch Changes

- [#1259](https://github.com/shopware/meteor/pull/1259) [`0b11681`](https://github.com/shopware/meteor/commit/0b116813d524f8d0c0f233a1db2b9982866c9cbc) Thanks [@alastair-simon](https://github.com/alastair-simon)! - Removed `@shopware-ag/meteor-icon-kit` from `peerDependencies` to prevent unwanted major version bumps. Because Changesets treats any non-patch bump of a peer dependency as a breaking change for the dependent package, a minor release of the icon kit forced a major release of the component library. The icon kit remains a regular dependency, so resolution is unchanged.

- [#1265](https://github.com/shopware/meteor/pull/1265) [`664d2d3`](https://github.com/shopware/meteor/commit/664d2d30cd91af5a7404fffa1719abf678977c0a) Thanks [@alastair-simon](https://github.com/alastair-simon)! - Added the `license` field (`MIT`) to the package metadata, aligning it with the other Meteor packages and the repository's license.

- [#1262](https://github.com/shopware/meteor/pull/1262) [`d902e2a`](https://github.com/shopware/meteor/commit/d902e2a35b30f021603b267dc4fd86e96e778e84) Thanks [@arnoldstoba](https://github.com/arnoldstoba)! - Fixed the component library collapsing to a 150px iframe when embedded in the Shopware Administration: `html`/`body` now use `min-height: 100dvh` instead of a fixed `height`.

  Reverted the `body` background to its original hardcoded value. The background is now deprecated and will change in an upcoming major version (likely detecting the embedded context automatically so it can go transparent inside the Administration).

- [#1261](https://github.com/shopware/meteor/pull/1261) [`e5c28e0`](https://github.com/shopware/meteor/commit/e5c28e006af9f4ed25e29f01558070f88745534c) Thanks [@alastair-simon](https://github.com/alastair-simon)! - Fixed `mt-number-field` inconsistently parsing pasted values with mixed decimal and grouping separators. Values such as `333,33` and `1.333,33` could silently become wrong amounts. The parser now treats the rightmost `.` or `,` as the decimal separator and removes earlier separators as grouping separators, and `onInput` uses the same parser so editing and blur behavior agree.

- [#1266](https://github.com/shopware/meteor/pull/1266) [`b82647f`](https://github.com/shopware/meteor/commit/b82647f8d73c4ecc7d65856345097bd93f483357) Thanks [@arnoldstoba](https://github.com/arnoldstoba)! - Fixed `mt-select` not selecting the highlighted option with the Enter key. The keyboard listener registry was shadowed by an empty data property, so keyboard selections never reached the result items.

- [#1266](https://github.com/shopware/meteor/pull/1266) [`b82647f`](https://github.com/shopware/meteor/commit/b82647f8d73c4ecc7d65856345097bd93f483357) Thanks [@arnoldstoba](https://github.com/arnoldstoba)! - Fixed `mt-select` showing the selected value as a placeholder when reopened. The value now stays in the input field; the result list is only filtered once the user actually edits the text.

- [#1255](https://github.com/shopware/meteor/pull/1255) [`7c9f669`](https://github.com/shopware/meteor/commit/7c9f669b60b33a62b68ca52652337e687eae5eaf) Thanks [@arnoldstoba](https://github.com/arnoldstoba)! - Various visual and positioning fixes across components:

  - Fixed `mt-floating-ui` popovers landing in the wrong spot and drifting on scroll by pinning `position` to the computed strategy.
  - Fixed `mt-colorpicker` popover positioning being sensitive to stylesheet source order.
  - Fixed `mt-action-menu` z-index stacking order.
  - Adjusted `mt-banner` close icon and spacing.
  - Adjusted `mt-checkbox` and `mt-switch` icon, spacing, gap and line-height.
  - Adjusted `mt-select` and `mt-button` field icons, spacing and active state.
  - Used tokens for `mt-base-field` label font-size and line-height.

- Updated dependencies [[`ca51ea5`](https://github.com/shopware/meteor/commit/ca51ea5ec04da206f20e726c55ab1278d860965c), [`9eb0c3d`](https://github.com/shopware/meteor/commit/9eb0c3d2fd496c704a63d87f73c370ade5084942)]:
  - @shopware-ag/meteor-icon-kit@5.9.0
  - @shopware-ag/meteor-admin-sdk@6.9.1

## 5.2.0

### Minor Changes

- [#1155](https://github.com/shopware/meteor/pull/1155) [`dac8771`](https://github.com/shopware/meteor/commit/dac877135b31fcedaf94365f2e16f1ce4e1bea9d) Thanks [@arnoldstoba](https://github.com/arnoldstoba)! - Added global css adjustments, inter font handling and css preflight reset to the library

### Patch Changes

- [#1155](https://github.com/shopware/meteor/pull/1155) [`dac8771`](https://github.com/shopware/meteor/commit/dac877135b31fcedaf94365f2e16f1ce4e1bea9d) Thanks [@arnoldstoba](https://github.com/arnoldstoba)! - Scoped the text editor diff modal styles to avoid leaking Tailwind Preflight globally.

- [#1179](https://github.com/shopware/meteor/pull/1179) [`f380305`](https://github.com/shopware/meteor/commit/f380305595b7b7abc7ede6088a6961b775fec787) Thanks [@fabianhueske](https://github.com/fabianhueske)! - Fixed `mt-card` letting full-bleed content overflow its rounded corners by clipping content with `overflow: hidden`.

- [#1178](https://github.com/shopware/meteor/pull/1178) [`e21a76c`](https://github.com/shopware/meteor/commit/e21a76c571147a1b8f678d26999fe7b47198da3e) Thanks [@fabianhueske](https://github.com/fabianhueske)! - Fixed `mt-number-field` with `numberType="float"` rounding some values down due to binary floating-point errors (for example `1.035` normalized to `1.03` instead of `1.04`). Normalization now rounds on the decimal representation, so half-up rounding is consistent across values.

- [#1178](https://github.com/shopware/meteor/pull/1178) [`e21a76c`](https://github.com/shopware/meteor/commit/e21a76c571147a1b8f678d26999fe7b47198da3e) Thanks [@fabianhueske](https://github.com/fabianhueske)! - Fixed `mt-number-field` with `numberType="int"` mangling decimal input on blur (for example `1.05` became `105` instead of `1`). Decimal and exponent input is now parsed as a float and rounded to the nearest integer.

- [#1177](https://github.com/shopware/meteor/pull/1177) [`89e62b3`](https://github.com/shopware/meteor/commit/89e62b3e0f06b480e20ddd607945127c85d29f15) Thanks [@fabianhueske](https://github.com/fabianhueske)! - Fixed the `mt-password-field` showing the parent background behind the visibility-toggle button in dark mode. The field now paints a consistent `--color-background-primary-default` surface across the input and toggle button.

- [#1172](https://github.com/shopware/meteor/pull/1172) [`db1cf75`](https://github.com/shopware/meteor/commit/db1cf75d2aa09b2039f7da587e8d2b7313af5164) Thanks [@arnoldstoba](https://github.com/arnoldstoba)! - Adjusted font bundling to import the actual woff2 font files instead of vite bundling them in base64 due to library mode defaults

## 5.1.0

### Minor Changes

- [#1142](https://github.com/shopware/meteor/pull/1142) [`1ab72fb`](https://github.com/shopware/meteor/commit/1ab72fbfcdbcad989083da2cb9e620240df482de) Thanks [@alastair-simon](https://github.com/alastair-simon)! - Add `anchorElement` and `detached` props to `mt-floating-ui` for external anchor positioning.

### Patch Changes

- [#1161](https://github.com/shopware/meteor/pull/1161) [`10bb170`](https://github.com/shopware/meteor/commit/10bb1700651b1f8e9042936b63ac7ced808c9792) Thanks [@mstegmeyer](https://github.com/mstegmeyer)! - Fix datepicker locale loading for date-fns v4 locale module exports.

- [#1151](https://github.com/shopware/meteor/pull/1151) [`a4a236c`](https://github.com/shopware/meteor/commit/a4a236c4ea378adbb015a699813023f72c2f1fb8) Thanks [@arnoldstoba](https://github.com/arnoldstoba)! - Added optional headline and description props to the mt-loader component

- [#1146](https://github.com/shopware/meteor/pull/1146) [`b358e2a`](https://github.com/shopware/meteor/commit/b358e2a38b7729289d37daa7c7fe475c8d0e9109) Thanks [@shyim](https://github.com/shyim)! - Fixed `mt-url-field` mangling IP address input. The native URL parser rewrote numeric hosts as IPv4 addresses (e.g. `192` → `0.0.0.192`), and IPv6 literals were normalized or rejected mid-typing. The field now preserves the raw host the user typed and keeps the input in sync while a partial address is still being entered.

- [#1137](https://github.com/shopware/meteor/pull/1137) [`1d8ee80`](https://github.com/shopware/meteor/commit/1d8ee80c18011082c895f3222a19604985603c85) Thanks [@arnoldstoba](https://github.com/arnoldstoba)! - mt-field-error now resolves interpolation params from error.meta.parameters while continuing to support error.parameters.

- [#1157](https://github.com/shopware/meteor/pull/1157) [`22a0d25`](https://github.com/shopware/meteor/commit/22a0d25d06d08d5a2560470a8d4745ba6663d56a) Thanks [@gweiermann](https://github.com/gweiermann)! - Prevent mt-number-field from normalizing the displayed decimal value while the user is editing.

- Updated dependencies [[`ed965bd`](https://github.com/shopware/meteor/commit/ed965bdd41fe9972ba15319ccf0077dd14026ec2)]:
  - @shopware-ag/meteor-icon-kit@5.8.0

## 5.0.0

### Minor Changes

- [#1094](https://github.com/shopware/meteor/pull/1094) [`5673f08`](https://github.com/shopware/meteor/commit/5673f0839d4c074a87d5f4b852419f5467f066a5) Thanks [@alastair-simon](https://github.com/alastair-simon)! - Add `maxDate` prop to `mt-datepicker`

- [#1141](https://github.com/shopware/meteor/pull/1141) [`703eccf`](https://github.com/shopware/meteor/commit/703eccf0fba2cbd2e2091bea32a60a8dc9730380) Thanks [@alastair-simon](https://github.com/alastair-simon)! - Add `mt-collapsible` component to component-library

- [#1141](https://github.com/shopware/meteor/pull/1141) [`703eccf`](https://github.com/shopware/meteor/commit/703eccf0fba2cbd2e2091bea32a60a8dc9730380) Thanks [@alastair-simon](https://github.com/alastair-simon)! - Add `mt-collapsible` component to component-library

- [#1094](https://github.com/shopware/meteor/pull/1094) [`5673f08`](https://github.com/shopware/meteor/commit/5673f0839d4c074a87d5f4b852419f5467f066a5) Thanks [@alastair-simon](https://github.com/alastair-simon)! - upgrade `@vuepic/vue-datepicker` from v10 to v12 and migrate `mt-datepicker` to the new vue-datepicker APIs

### Patch Changes

- [#1061](https://github.com/shopware/meteor/pull/1061) [`d453e51`](https://github.com/shopware/meteor/commit/d453e51231ce1f3c487cfd95755d10330e9ef8e3) Thanks [@alastair-simon](https://github.com/alastair-simon)! - Moved test and Storybook deps to devDependencies

- [#1138](https://github.com/shopware/meteor/pull/1138) [`6e8cd79`](https://github.com/shopware/meteor/commit/6e8cd79e32ba63e601ad5c3e9e0575800860bcf5) Thanks [@alastair-simon](https://github.com/alastair-simon)! - Fix `mt-entity-data-table` Storybook interaction tests by waiting on rendered table content

- [#1134](https://github.com/shopware/meteor/pull/1134) [`ac54a03`](https://github.com/shopware/meteor/commit/ac54a03028e2733b1c99ec71475b3ae39890afaf) Thanks [@alastair-simon](https://github.com/alastair-simon)! - fixed failing interaction tests inside `mt-text-editor`

- Updated dependencies [[`d5fe2db`](https://github.com/shopware/meteor/commit/d5fe2dbb90ca5fa9513d9fc3626548e902a660c8), [`d5fe2db`](https://github.com/shopware/meteor/commit/d5fe2dbb90ca5fa9513d9fc3626548e902a660c8)]:
  - @shopware-ag/meteor-icon-kit@5.7.0

## 4.28.6

### Patch Changes

- Updated dependencies [[`8bf06e1`](https://github.com/shopware/meteor/commit/8bf06e1263674c7ac16eef307b3ce94568786772)]:
  - @shopware-ag/meteor-admin-sdk@6.9.0

## 4.28.5

### Patch Changes

- [#1102](https://github.com/shopware/meteor/pull/1102) [`924d5cb`](https://github.com/shopware/meteor/commit/924d5cbbf82be87cf3e6679c8d7a72efc5625286) Thanks [@taltholtmann](https://github.com/taltholtmann)! - Do not pass `disabled` to `mt-field-label` in `mt-switch`, so the inheritance toggle remains clickable when the field is disabled

- Updated dependencies [[`38dca02`](https://github.com/shopware/meteor/commit/38dca021430720533747c51a0755756f02ed0aa7)]:
  - @shopware-ag/meteor-admin-sdk@6.8.0

## 4.28.4

### Patch Changes

- Updated dependencies [[`e5ed183`](https://github.com/shopware/meteor/commit/e5ed183fb28337aceee3addabd30b2cbc1e94309)]:
  - @shopware-ag/meteor-admin-sdk@6.7.4

## 4.28.3

### Patch Changes

- Updated dependencies [[`3555da4`](https://github.com/shopware/meteor/commit/3555da49571e2374e1c822a79006f2b8c8c0097c)]:
  - @shopware-ag/meteor-admin-sdk@6.7.3

## 4.28.2

### Patch Changes

- Updated dependencies [[`b88ded5`](https://github.com/shopware/meteor/commit/b88ded5bfe9791c442829fd1bae0d6220dba0887)]:
  - @shopware-ag/meteor-admin-sdk@6.7.2

## 4.28.1

### Patch Changes

- Updated dependencies [[`e7003d3`](https://github.com/shopware/meteor/commit/e7003d3a7f908544888b67b453dee9e8e246a608)]:
  - @shopware-ag/meteor-admin-sdk@6.7.1

## 4.28.0

### Minor Changes

- [#1085](https://github.com/shopware/meteor/pull/1085) [`d6f96a2`](https://github.com/shopware/meteor/commit/d6f96a2fb68eefc91c00be79b47a8066b4b004af) Thanks [@alastair-simon](https://github.com/alastair-simon)! - Add story for `mt-floating-ui`

### Patch Changes

- Updated dependencies [[`f24b5cb`](https://github.com/shopware/meteor/commit/f24b5cb2228d9f5974b7f34b1835e2a7986e4158), [`99ccb68`](https://github.com/shopware/meteor/commit/99ccb6823ec970d7791988231df020443291bf3b)]:
  - @shopware-ag/meteor-admin-sdk@6.7.0

## 4.27.0

### Minor Changes

- [#1052](https://github.com/shopware/meteor/pull/1052) [`02baae0`](https://github.com/shopware/meteor/commit/02baae02835ba8323ef223a400c2a9b0d76a72c5) Thanks [@gweiermann](https://github.com/gweiermann)! - use <Teleport /> for <mt-floating-ui /> instead of manual DOM manipulation

### Patch Changes

- [#1058](https://github.com/shopware/meteor/pull/1058) [`e237d93`](https://github.com/shopware/meteor/commit/e237d933469394e0fd2ad4e8823194fe962d2026) Thanks [@alastair-simon](https://github.com/alastair-simon)! - Add null/undefined handling to `MtColorpicker` modelValue

- Updated dependencies [[`eb968bd`](https://github.com/shopware/meteor/commit/eb968bdb5df44844b600a263ece33fa689bac489)]:
  - @shopware-ag/meteor-admin-sdk@6.6.0

## 4.26.0

### Minor Changes

- [#1041](https://github.com/shopware/meteor/pull/1041) [`cdd8bca`](https://github.com/shopware/meteor/commit/cdd8bcaad06c1e60b3bf3298e3410e3feb5484bd) Thanks [@gweiermann](https://github.com/gweiermann)! - Order backdrop of modals to make them stackable

### Patch Changes

- [#1040](https://github.com/shopware/meteor/pull/1040) [`196bfdc`](https://github.com/shopware/meteor/commit/196bfdcbd9b0a94e596dc62175d4a6aaffa926ca) Thanks [@alastair-simon](https://github.com/alastair-simon)! - fix size small in `mt-number-field`

- Updated dependencies [[`01879a1`](https://github.com/shopware/meteor/commit/01879a18a412afbaf96c070f7b5fa459a8a56b39), [`8bcae42`](https://github.com/shopware/meteor/commit/8bcae42bd8337af2f74123b1cb8555ca82c3092a)]:
  - @shopware-ag/meteor-tokens@1.4.0
  - @shopware-ag/meteor-admin-sdk@6.5.1

## 4.25.0

### Minor Changes

- [#1032](https://github.com/shopware/meteor/pull/1032) [`869b2fc`](https://github.com/shopware/meteor/commit/869b2fc1c5cf05ad4911180093743c1fe5aa503d) Thanks [@gweiermann](https://github.com/gweiermann)! - Deprecate `mt-number-field`s property `allowEmpty` and make its default to `true` instead of `false`.

- [#1002](https://github.com/shopware/meteor/pull/1002) [`ed55526`](https://github.com/shopware/meteor/commit/ed5552636ed84efed65274672ec5f7e3f7baaeeb) Thanks [@alastair-simon](https://github.com/alastair-simon)! - add `mt-radio-group` component

- [#1037](https://github.com/shopware/meteor/pull/1037) [`72586a8`](https://github.com/shopware/meteor/commit/72586a81aac5544b4e8c733e0d88aa4be560793b) Thanks [@alastair-simon](https://github.com/alastair-simon)! - Add `showControls` prop to `mt-number-field`

- [#1033](https://github.com/shopware/meteor/pull/1033) [`69815ad`](https://github.com/shopware/meteor/commit/69815adc3af6badc5f4bad1fad331cca2c101124) Thanks [@alastair-simon](https://github.com/alastair-simon)! - fix size `small` for `mt-base-field`

### Patch Changes

- [#1021](https://github.com/shopware/meteor/pull/1021) [`20ecb82`](https://github.com/shopware/meteor/commit/20ecb8238c11ff548ea5f8fa91d12195dd6d02fe) Thanks [@alastair-simon](https://github.com/alastair-simon)! - Export `mt-help-text` from component library

- Updated dependencies [[`481e01d`](https://github.com/shopware/meteor/commit/481e01d2f55f66700139bda63c71071cc63078e9)]:
  - @shopware-ag/meteor-admin-sdk@6.5.0

## 4.24.0

### Minor Changes

- bca848a: Add header-left slot to `mt-modal`
  Add header-right slot to `mt-modal`
  Add headerHide prop to `mt-modal`
  Add closeable prop to `mt-modal-root`
- b4909d0: add mt-avatar component

### Patch Changes

- 9b3b208: fix: hide time hint in `mt-datepicker`
- e14e664: fix border-top color on mt-card footer

## 4.23.0

### Minor Changes

- 43795ed: fix(mt-number-field): allow typing intermediate values below min/max during input
- d209cdc: feat: add centered prop to `mt-empty-state`

### Patch Changes

- bb08d97: revert default center `mt-empty-state`

## 4.22.0

### Minor Changes

- 9aa19e4: Add exports for `mt-snackbar` and `useSnackbar`
- 6467a01: Add `tertiary` variant to `mt-button`
  Deprecated `action` variant on `mt-button`. Use `secondary` instead.
- efce046: Add "matchReferenceWidth" prop to "mt-floating-ui" to match the width of the reference element

### Patch Changes

- 3e475a8: Fix font size of `large` variant of `mt-button`

## 4.21.1

### Patch Changes

- 66de384: Add watcher on the `default-item` prop in `mt-tabs`
- 3c80718: Fixed wrapper spacing in `mt-datepicker`

## 4.21.0

### Minor Changes

- 502e096: Added br-tag to mt-tooltip allowlist
- a7d05e5: Fix timezone issue in `mt-datepicker`

## 4.20.1

### Patch Changes

- Updated dependencies [e14b1ea]
  - @shopware-ag/meteor-tokens@1.3.1

## 4.20.0

### Minor Changes

- 863d58e: Add diff-view to mt-text-editor when using unsupported markup

### Patch Changes

- 0623c6b: Add v-model to mt-checkbox
- 0623c6b: Refactor mt-password-field so that it uses mt-base-field and supports inheritance logic. Also fixes hint prop
- 0623c6b: Use the mt-inheritance-switch inside the mt-field-label instead of a manual implementation
- 8537be0: feat: add translation to promo badge
- 0623c6b: Fix missing inheritance events in mt-colorpicker

## 4.19.0

### Minor Changes

- eadd0c4: Add ability to disable the selection of specific row in mt-data-table

### Patch Changes

- 462f4db: fix: mt-select button alignment

## 4.18.0

### Minor Changes

- e50a2f8: feat: make center alignment default mt-empty-state
- 864b75a: feat: implement mt-promo-badge component
- a1a8ee8: implement snackbar component
- 350639a: Add more support for different HTML elements for the mt-text-editor
- 3360706: feat: implement badge component
- a375c4c: Add ability to append more context button for each row of mt-data-table

### Patch Changes

- 324a662: Add color for banner content
- b183cb8: Pass `Event` to the `onLabelClick` handler
- b8b71dd: Fix that overflowed elements like popovers aren't visible inside mt-card
- 2846d01: Align colors of placeholders for all input fields
- e7491e2: stop showing hover styles for disabled number field controls
- Updated dependencies [9726930]
- Updated dependencies [92c09da]
  - @shopware-ag/meteor-admin-sdk@6.4.0

## 4.17.0

### Minor Changes

- 70666f2: Fine tune mt-loader size scaling

### Patch Changes

- faac8e2: add slot for customize the cell content
- 8959aec: Added prop `linkType` to `mt-empty-state` to control the behaviour of the displayed link.
- 3f8428c: fix error state unit field
- Updated dependencies [2f985e4]
- Updated dependencies [033631c]
  - @shopware-ag/meteor-admin-sdk@6.3.0

## 4.16.1

### Patch Changes

- 3f0a32c: fix dragdrop behaviour mt-popover
- 9c4350b: change global color of headings and paragraphs
- Updated dependencies [809847f]
  - @shopware-ag/meteor-icon-kit@5.6.0

## 4.16.0

### Minor Changes

- 67fa32b: - Add error handling for mt-datepicker component
  - Add minDate handling for mt-datepicker component

### Patch Changes

- 6e30862: Moved ellipsis animation from mixins to global
- Updated dependencies [9a63888]
- Updated dependencies [4954036]
  - @shopware-ag/meteor-tokens@1.3.0
  - @shopware-ag/meteor-admin-sdk@6.2.1

## 4.15.0

### Minor Changes

- 06fe48f: Add is prop to `mt-button`

  Note: We've deprecated the `link` prop in favor of the `is` prop.

  Old:

  ```vue
  <mt-button href="https://storybook.js.org">Link</mt-button>
  ```

  New:

  ```vue
  <mt-button is="a" href="https://storybook.js.org">Link</mt-button>
  ```

  ## Why?

  The new API improves the user experience.

  The old API always used a standard HTML anchor tag. This caused
  the page to always do a full page reload.

  With this new API you can also use the `RouterLink` component of the
  Vue Router package. The router can intercept the page and
  do a typical SPA navigation.

### Patch Changes

- 0f4c732: Properly announce mt-progress-bar to screen readers
- 6cc0aab: Allow setting name for `mt-checkbox` for form submition
- 87cf138: Allow setting `mt-checkbox` as required
- 47c4e16: improve keyboard experience for `mt-number-field`
- 27cf4bf: Add inset values for mt-card content
- bc745ce: stop shrinking increment and decrement buttons of number field when it gets smaller
- 0f4c732: Remove unnecessary vertical spacing for mt-progress-bar
- 8e13247: Make clear button in mt-select bigger
- 68c05cf: Update focus styles for form components
- 50a3ab1: Fix: Updated CSS selector for preview images in `mt-data-table-text-renderer` to apply correct styles
- 0f4c732: Correctly announce multiple mt-progress-bars
- c0ec385: Update color tokens
- ce4f3a2: Improve UX of http method toggle in mt-url-field
- 2620d2c: Improve text-wrapping for empty state descriptions
- 6b1a724: Set fixed dimensions for icon in mt-empty-state regardless which icon is used
- 4092483: Update focus styles of mt-button
- 0f4c732: Hide progress label if none is defined
- 8aadd9d: Corrected datepicker alignment
- Updated dependencies [19ca0a3]
  - @shopware-ag/meteor-tokens@1.2.0

## 4.14.0

### Minor Changes

- 333ac4c: Add mt-entity-select component

### Patch Changes

- d09f56f: Do not show the timezone when displaying a date in mt-datepicker
- 2dfd85a: Define emits on `mt-datepicker`
- 2dfd85a: Update text colors in datepicker
- cf0626a: Add reactivity to `min`/`max` changes in `mt-number-field` to prevent invalid values.
- 2dfd85a: Allow clearing value of `mt-datepicker`
- e78c40a: fix: validator errors mt-field-error
- Updated dependencies [802233c]
- Updated dependencies [e44cf07]
  - @shopware-ag/meteor-admin-sdk@6.2.0

## 4.13.0

### Minor Changes

- 794edcc: Add mt-entity-data-table component

### Patch Changes

- Updated dependencies [5e34e6d]
  - @shopware-ag/meteor-admin-sdk@6.1.0

## 4.12.2

### Patch Changes

- de166a0: Add wrapper value to mt-data-table story
- 0f57146: Reduced animation delay in mt-tool-tip

## 4.12.1

### Patch Changes

- 1147b22: Set default variant of `mt-button` to `secondary`

## 4.12.0

### Minor Changes

- 215eec6: Added button slot to mt-empty-state

## 4.11.2

### Patch Changes

- a85dee7: Add opacity to shadow token

## 4.11.1

### Patch Changes

- 611eb5d: Emit a blur event when blurring the `mt-text-field`
- 0a04056: Style icons in mt-select to work in dark mode
- 0257c30: allow setting icon size via style prop

  ```vue
  <mt-icon name="3d" :style="{ width: '20px', height: '20px' }" />

  <!-- Shorter way -->
  <mt-icon name="3d" size="20px" />
  ```

## 4.11.0

### Minor Changes

- 36bf822: Add mt-unit-field component

### Patch Changes

- be9c623: fixed unnecessary whitespace select
- 74772d6: fixed multiple select handling
- bed29f0: Only emit change event when using `@change` on `mt-number-field`
- 2cd3eff: Do not emit change event when pressing increment and decrement buttons on `mt-number-field`
- e77fada: fixed hint class naming datepicker
- 828c6dc: fixed popover width resizing

## 4.10.1

### Patch Changes

- 269bf4a: Add mt-switch--disabled class to mt-switch
- c47c136: Update alignment of close icon in mt-label
- Updated dependencies [f4ed7d0]
- Updated dependencies [0f5575d]
- Updated dependencies [a1c2414]
  - @shopware-ag/meteor-tokens@1.1.0
  - @shopware-ag/meteor-icon-kit@5.5.0

## 4.10.0

### Minor Changes

- 243ffd8: Changed z-index of mt-modal and mt-tooltip

### Patch Changes

- 9b0cc45: \* Remove duplicated external link icon
  - Removed fixed 16px font-size for `mt-link`
  - Changed gap and icon size to be relative to current font size
- adb59f8: Allow sanitized HTML values inside tooltip

## 4.9.1

### Patch Changes

- 466f306: Get rid of duplicate isInherited in mt-checkbox

## 4.9.0

### Minor Changes

- fd48763: Add custom format prop for mt-datepicker and add dateType "time" to mt-datepicker
- 3ff2753: add catch to dynamic icon import in mt-icon.vue

### Patch Changes

- 5c20ef8: Fix the `mt-email-field` showing the error message on its init instead after interacting with it.
- 34d33d9: Add missing isInherited prop to mt-checkbox
- 3a8e1d5: - Align form component heights
- e440678: - Fix tooltip z-index position
- 32b1d35: Added `type=button` to all buttons to prevent default `type=submit` behaviour
- 371c286: Fix overflow of colorpicker in mt-text-editor

## 4.8.0

### Minor Changes

- c6017dd: Added label slot to mt-checkbox

## 4.7.1

### Patch Changes

- 55b219b: - Remove stop propagation for `mt-select-base` click handler

## 4.7.0

### Minor Changes

- 8d89449: Fix password flickering and add submit event for `mt-password-field.vue` component.

## 4.6.0

### Minor Changes

- 3af841b: Allow setting the max width of a tooltip

  ```html
  <template>
    <mt-tooltip content="My content" :max-width="200">
      <template #default="props">
        <button v-bind="props">Open tooltip</button>
      </template>
    </mt-tooltip>
  </template>
  ```

- 7498dc5: Fix single select truncation

### Patch Changes

- ba9a202: Allow setting the max width of helptexts
- 611a1d9: Set default max-width of help texts to 240px
- c0166e8: Change display mode of mt-button to inline-grid
- b0d74e7: Teleport tooltips to body
- b3d2b03: Set default max-width of tooltips to 240px
- 67c1cf8: Wrap tooltip content for mt-tooltip component

## 4.5.1

### Patch Changes

- 6372237: Center content of mt-button when it's a link
- 55832a9: Show icons when mt-button is a link

## 4.5.0

### Minor Changes

- 6de3f71: Allow setting an icon without specifing the mode like regular or solid

  You can now define an icon without explicitly defining the mode for it like this:

  ```vue
  <!-- Before -->
  <mt-icon name="regular-3d" />

  <!-- After -->
  <mt-icon name="3d" />
  ```

  By default we use regular icons, however you can use solid icons as follows:

  ```vue
  <!-- Old way, still works, but prefer using the new way -->
  <mt-icon name="solid-3d" />

  <!-- New, preferred way -->
  <mt-icon name="3d" mode="solid" />
  ```

### Patch Changes

- ee0a4ad: Allow setting a margin on an `mt-button` component
- a57d22e: fix: update wrong position of mt-select popover
- d988d78: Add auto-completion for color prop of mt-text component

## 4.4.1

### Patch Changes

- 1b0b620: Add missing placeholder to mt-colorpicker
- 6cc3876: Focus colorpicker when clicking on its label
- Updated dependencies [7abaa5a]
  - @shopware-ag/meteor-tokens@1.0.0

## 4.4.0

### Minor Changes

- c235676: Make mt-url-field public

## 4.3.1

### Patch Changes

- f251c89: Fix alignment of help-text in mt-textarea component
- 489997c: Fix mt-popover-deprecated
  - Previously the `mt-popover-deprecated` component was configured to have the name `MtPopover`. This caused issues with some compiler setups. Change the name to `MtPopoverDeprecated`.

## 4.3.0

### Minor Changes

- 4893678: Add v-model support to mt-switch
- ef58de6: chore: export type Toast

### Patch Changes

- 4893678: Stop emitting inheritance-restore event twice on switch field
- 2fbc665: Stop selecting text when double clicking on label
- 4893678: Stop emitting inheritance-remove event twice for switch
- 4893678: Mark mt-switch as required if required prop is true
- 0d00f6f: Do not show bottom shadow in modal when content is not scrollable
- 8d1820d: Announce error of mt-switch to screenreaders

## 4.2.0

### Minor Changes

- 4536d2a: Emit change event on password field
- d6c07d0: Add types for event of mt-url-field component

### Patch Changes

- a0c8266: Stop emitting onUpdate:modelValue event when blurring the mt-url-field
- 4536d2a: Add name property to mt-password-field
- 48134cd: Add types for slots for mt-url-field
- c5471b3: Announce tooltip content when focusing tooltip trigger
- cc6075f: Announce email field as invalid to screen readers when input has error
- d8a289e: Fix some small bugs in mt-text-field, mt-email-field and mt-tooltip
- 43305d9: Stop announcing tooltip triangle to screen readers

## 4.1.0

### Minor Changes

- 64c04bd: Make mt-search public
- ab6cba0: feat(mt-colorpicker): Add keyboard navigation support
- 4e96d91: Add mt-url-field

### Patch Changes

- 4e96d91: Allow toggling the http protocol in mt-url-field using the keyboard
- 4e96d91: Disable mt-url-field when inheritance is linked
- 8434c25: Fix huge error badge in mt-tabs
- 362941d: mt-textarea can now be a required form field
- cf34b59: Turn scrollbar dark for dark mode
- ed02b43: Show label for single-option mt-select in full width
- 4e96d91: Stop emitting update:modelValue event when component gets created
- 859c7f8: Open tooltip when focusing a loading link button with a tooltip
- 4e96d91: Do not change the http protocol in mt-url-field when clicking the protocol button and the input field is inherited
- a8d3340: hide data table toolbar when it has no header
- 4e96d91: Allow mt-url-field to be required
- 11b05f5: Disable number field when value is inherited
- eee3ecf: Do not redirect when clicking on a disabled link button
- 045b002: Show search icon when mt-select has not results
- fbca9df: Add aria attributes to mt-switch
- 4e96d91: emit update:modelValue every time the user types into the mt-url-field
- eee3ecf: Do not allow focusing a loading link button
- f4e2d6b: Open the context menu when pressing space or enter
- 95edac4: Add focus state to banner close button
- 26c8e2b: Show a tooltip when focusing a disabled link button with a tooltip
- 8405f12: Do not allow focusing a disabled link button
- 3863b64: Announce mt-search as a real search input
- fab1a1d: Remove link role from mt-link when using custom component

## 4.0.1

### Patch Changes

- f3b0e2f: Fixed the Type generation for components like mt-text-editor or mt-tabs

## 4.0.0

### Major Changes

- fc3c5a6: Reduce bundle size caused by font

  # Upgrade guide

  Previously you needed to only import one css file:

  ```js
  // Some JavaScript file: index.js
  import "@shopware-ag/meteor-component-library/dist/styles.css";
  ```

  You now need to update that one import to the following two imports:

  ```js
  // Some JavaScript file: index.js
  import "@shopware-ag/meteor-component-library/styles.css"; // Note: this path is different from the old one
  import "@shopware-ag/meteor-component-library/font.css";
  ```

  If you want to load the font by yourself, you can do that.
  Remove the second import and load the font the way you want.

- eeb8c7f: Removed locale control from mt-theme-provider.

  Controlling the local will still happen via vue-i18n

- b2ef241: Making vue a peer dependency

  This allows you to define the version of Vue you want to use. Before
  you needed to use the exact vue version Meteor used. Now you can
  define it by yourself, but it must meet the version requirements.

- 50de30f: Require a minimum version of vue 3.5
- b3039c1: # Add new Text Editor component

  This change introduces a new Text Editor component to the Meteor Component Library.

  # Updated i18n configuration

  We change the 'legacy' mode of i18n to 'false' in the Meteor Component Library configuration to use the new i18n composable.

### Minor Changes

- ba4fdbd: Adds a new slot for custom content within the button, enabling more flexible button customization.
- d9c26a2: Export mt-tooltip component
- 7593d00: remove hero variant from mt-card
- 9175c17: replace flatpickr with vue3datepicker
- b5ed517: Add mt-tooltip component
- b7423bb: remove mt-url-field

### Patch Changes

- ad10063: Hide inheritance toggle in card by default
- 0dcb079: Improve reading order for card titles when using a screen reader
- 54b5fa4: Add translation for mt-banner
- a4b2203: Add focus styles for checkbox
- 066da5c: Open tooltip when focusing disabled button
- 51d6160: Migrate mt-select over to the custom built i18n composable
- 85908bf: Migrate mt-data-table over to the custom built i18n composable
- 824ee5a: Update focus style of inheritance toggle in card
- d2480cf: Fixes a issue in the mt-modal that the toggling does not work when it is triggered outside the modal.
  Fixes a issue in the mt-modal that it does not work inside transformed elements. This was fixed by moving the modal to the body element using the native Teleport feature of Vue 3.
- 0280b80: Add missing translation for data table filters
- 069a2ad: Do not announce mt-avatar for screen readers
- daa8824: Add landmarks to card component for screen readers
- ed03f65: Improve accessibility of mt-field-error
- 893fba8: Increase contrast ratio in mt-avatar
- 3b50452: Update focus style of switch
- 4f9e73d: Migrate mt-data-table-settings over to the composition api
- 893fba8: Increase color contrast in mt-avatar component
- 45e2dc7: Make size propert on mt-loader optional
- 235546f: Migrate mt-label to custom built i18n composable
- 850107e: Fix emit focus event for mt-text-field component

## 3.14.0

### Minor Changes

- 001adb3: Add external and internal variants for link component

### Patch Changes

- cc754b9: Deprecated the mt-url-field component
- 47063ae: Deprecated mt-external link component
- 62be382: move mt-loader over to plain css
- 28f5cb1: remove default margin of banner component, hidden by future flag
- 6d32afa: Improve a11y of help text
- 936ccf3: Allow disabling individual tab items
- 2f0a666: Remove default margin from base field, hidden by future flag
- 07e243a: Migrate mt-loader over to the composition api

## 3.13.0

### Minor Changes

- a438ea0: Add future flag for removing card max width
- 3c1b5ad: Add mt-theme-provider component
- 79f0b40: Remove default margin for tab component when using removeDefaultMargin future flag

### Patch Changes

- ec2aba1: Do not announce icon of empty state
- 340f7af: fix the issue in the sw-number-field component when pressing the up or down arrow keys if a new value was typed
- 5a5e797: Replace mt-popover-deprecated in mt-colorpicker
- 307439b: Updated flatpickr dependency to the latest version to fix mt-datepicker issue when date typed manually
- d0185b6: Deprecate hero card
- 3ddcd26: Make buttons in number field accessible
- cb83cca: Deprecate small prop on tabs component
- 17bca01: Remove default margin from checkbox, hidden by future flag
- c43799c: remove default margin from card component, hidden by future flag

## 3.12.0

### Minor Changes

- ea49a5e: Disable next page and last page button in mt-pagination when data table is empty
- ecf9d1a: Allow insetting of card footer
- 627f2fb: Add mt-text component
- ebf0a2a: Add mt-inset component

### Patch Changes

- da43c4e: Use semantic border radius tokens in card component
- c412dd0: Change styling of card footer
- 36e0812: Fixed missing emit definition and console warning
- 4a59fcc: Replaced border radius tokens with tokens
- 0630e58: Adjust padding of card header
- 9ea8e15: Allow null label for mt-textarea
- dc6ad1a: allow x-small as valid variant for button
- 1321454: Add semantic border radius token for checkbox
- 6371d3a: Use rem values instead of px values in card
- 11d870a: Make toggle password button accessible
- 099ca2b: Fix styling of card title
- 8045090: Hide label with CSS in base-field component when empty
- ebe7a33: Use semantic border radius token for overlays
- bebea2e: Use button border radius token for buttons and segmented control
- Updated dependencies [e644cef]
  - @shopware-ag/meteor-tokens@0.3.0

## 3.11.0

### Minor Changes

- 1319ae3: Add mt-slider component

## 3.10.0

### Minor Changes

- 4c8d610: Add mt-modal component

## 3.9.0

### Minor Changes

- 8c74a37: Add mt-link component

### Patch Changes

- 24e5d7a: Add token to select empty state
- 573953b: Fix mt-select currentValue getter early return on null or undefined values
- 0ee7820: Make difference between enabled and disabled paginations button more clear

## 3.8.2

### Patch Changes

- 4be837e: Add tokens for loader component
- b6c52b7: Fix positioning of the toast notifications
- b301a99: Fix placeholder in select components
- 4f85b4f: Style required star for base field
- cdb9eda: Add tokens to context button
- 8182c77: Add tokens for data table component
- 3eb91a0: Add tokens for skeleton bar

## 3.8.1

### Patch Changes

- def10ee: Add tokens to tooltip component
- 81f8d4c: Fix tag deletion is not working on the Safari browser
- d60aad5: # Fix number field events
  - Deprecated `change` event for `mt-number-field`
  - Added `update:modelValue` event to `mt-number-field`
- Updated dependencies [0a0ac80]
- Updated dependencies [0a0ac80]
- Updated dependencies [0a0ac80]
- Updated dependencies [0a0ac80]
- Updated dependencies [0a0ac80]
- Updated dependencies [0a0ac80]
- Updated dependencies [0a0ac80]
- Updated dependencies [0a0ac80]
- Updated dependencies [0a0ac80]
- Updated dependencies [0a0ac80]
  - @shopware-ag/meteor-tokens@0.2.0

## 3.8.0

### Minor Changes

- 19bba6e: Make mt-floating-ui component public available

### Patch Changes

- 2946e98: Add tokens to switch component
- 7798532: Remove unecessary pressed state for number field component
- 1c90253: Add tokens to external link component
- 23dc704: Add tokens for password field
- 1574963: Set disabled attribute on disabled items in segmented control
- 40641b6: Fix tooltip placement
- 2d24896: Add tokens for textarea field
- d935701: Adjust padding of card content
- 5fc49f8: Add tokens for color picker
- 16be216: Add tokens to segmented control component
- 2b13b0b: Add tokens to number field

## 3.7.0

### Minor Changes

- cfff3b8: Update and build globally mt-empty-state
- 50afd23: Add a prop to remove settings table button in the header
- fbe8152: Allow add an image to cell table

### Patch Changes

- c76ec92: Add tokens for search component
- 15efa51: Add tokens for mt-base-field
- 1b4e735: Add tokens for checkbox component
- b9b4005: Change icon of inheritance switch
- d9f7c3e: Adjust icon of copy button

## 3.6.1

### Patch Changes

- c58b80f: Fix data table open details event emitter in context menu item

## 3.6.0

### Minor Changes

- 22a5068: Exporting Filter and Option types
- 321a830: Add filters to data table
- 3b22c7a: Import overlay popover component to use.

### Patch Changes

- b54d88c: Fix toast type to accept string|number for property id

## 3.5.2

### Patch Changes

- 84836ea: Fix correct wrapping of "mt-select-selection-list"

## 3.5.1

### Patch Changes

- b68fa55: fix createId not being compatible with webpack

## 3.5.0

### Minor Changes

- 95cdb1f: Allow attribute inheritance on every form field

### Patch Changes

- 85942a2: Fix id generation for inputs when using SSR

## 3.4.0

### Minor Changes

- 97ba4d8: Implement toasts

### Patch Changes

- 7ff2788: Remove unnecessary left border in data table
- Updated dependencies [8443590]
  - @shopware-ag/meteor-tokens@0.1.0

## 3.3.0

### Minor Changes

- f0655bf: Add inheritance toggle to card component

### Patch Changes

- a6fe140: resize checkmark in checkbox to correct dimensions
- 0ba5c91: Change wrong Fragment import from React to Vue
- 856489b: Only animate tabs slider after first render

## 3.2.0

### Minor Changes

- e0e1741: Add property "size" to "mt-icon"

## 3.1.0

### Minor Changes

- 6c6678d: - Renamed all "sw" prefixes to "mt"
  - Keep old sw prefixes for backwards compatibility

## 3.0.0

### Minor Changes

- bff12c5: - Added character count to sw-text-field and sw-textarea

### Patch Changes

- 8a9066a: Fix prop type validation inside sw-select-result-list which fixes SSR

All notable changes to this project will be documented in this file.

## [3.0.0] - 16.02.2024

- Updated Vue version from 2 to 3
- Updated Storybook build from Webpack to Vite
- Changed Jest to Vitest

## [2.2.0] - 17.10.2023

- Added MtPagination and DeviceHelperPlugin to public API
- Fix sw-tab emitting 'new-item-active' event

## [2.1.2] - 06.09.2023

- Fix indeterminate state of `sw-checkbox`

## [2.1.1] - 26.04.2023

- Fixed broken `sw-text-field` inheritance option
- Fixed missing bannerIndex property in `sw-banner`
- Fixed `sw-select` single select behaviour

## [2.1.0] - 21.03.2023

- Fixed wrong timezone handling in datepicker

## [2.0.1] - 25.01.2022

- Fixed wrong bundling of UUID utils which don't work in browser

## [2.0.0] - 09.01.2022

### BREAKING CHANGES

- Changed default font from Source-Sans-Pro to Inter

## [1.0.2] - 30.12.2022

### Changed

- Changed `visibleValues` computed property in `sw-select` to correctly display selected value for single select component.

### BREAKING CHANGES

- Updated Vue version to 2.7

### Changed

- Updated Webpack in Storybook to version 5
- Changed drop-shadow to box-shadow in "sw-card" to improve performance in Safari
