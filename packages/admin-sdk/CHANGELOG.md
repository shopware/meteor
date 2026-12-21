# Changelog

## 6.20.0

### Minor Changes

- [#1548](https://github.com/shopware/meteor/pull/1548) [`c89d9b0`](https://github.com/shopware/meteor/commit/c89d9b0ba99eea88abb007b37be8f049ecb48180) Thanks [@mstegmeyer](https://github.com/mstegmeyer)! - Added `context.getAclToken()`. It returns a signed token, valid for 5 minutes, with the app's privileges intersected with the privileges of the current Administration user. Your iframe app can send it to its own backend in the `x-shopware-auth` header, and the backend verifies it locally with the shop secret, the secret your app backend returned during registration. The SDK reuses the token until a minute of its lifetime is left, so you can call it before every request, and `getAclToken({ forceRefresh: true })` fetches a new one, for example after your backend answered with 401. Requires Shopware 6.7.18.0.

- [#1585](https://github.com/shopware/meteor/pull/1585) [`ce0674a`](https://github.com/shopware/meteor/commit/ce0674a6fa8986cb7579bc4c0d30df2f1ab354a3) Thanks [@feliopterix](https://github.com/feliopterix)! - Add `data.notifyEntitiesChanged({ changes })`. It tells the Administration which entities the extension changed, as a list of `{ entity, ids, operation }` with the operation `upsert` or `delete`, so built-in Administration views that show one of the changed records can load it again. It sends the new message type `dataNotifyEntitiesChanged` and resolves without data. The types `EntityChange` and `EntityChangeOperation` describe one change and its operation. The Administration accepts changes only for entities the sending app holds a privilege on. Administrations without a handler for the message reject the call after the send timeout, so check the Shopware version with `context.compareIsShopwareVersion()` before calling it.

## 6.19.0

### Minor Changes

- [#1495](https://github.com/shopware/meteor/pull/1495) [`eb75f0c`](https://github.com/shopware/meteor/commit/eb75f0c58705eb18fb30d19990ab8f1cf626c1ce) Thanks [@bubleg](https://github.com/bubleg)! - Add the `analytics.dashboards.changed.v1` service event contract to the internal service bridge. Copilot publishes it to the Analytics frame with the location ID `sw-main-hidden` after it changed charts or dashboards, so Analytics can reload them. The request is an object without required fields; unknown fields are accepted so that optional fields can be added to v1 later. The response uses the shared `{ status, message? }` schema. `SERVICE_ORIGINS.ANALYTICS` now points to `https://app.swag-analytics.apps.shopware.io`, the origin the Analytics Administration frames are loaded from.

## 6.18.0

### Minor Changes

- [#1493](https://github.com/shopware/meteor/pull/1493) [`ef4edcf`](https://github.com/shopware/meteor/commit/ef4edcf73728fbd50ee15a759ff8aa4571eec6ca) Thanks [@bubleg](https://github.com/bubleg)! - Add an optional `options` argument with a `timeout` (milliseconds, default 7000, at most 60000) to `search`, `get`, `save`, `clone`, `saveAll` and `delete` of `data.repository()`, for requests that need longer than the 7 second default. The message sent to the Administration is unchanged, and a timeout still does not cancel the request there. Repositories that `useRepository()` / `getRepository()` take from a `repositoryFactory` ignore the option. `send()` now also clears its timer when answered and stops listening once it timed out.

## 6.17.0

### Minor Changes

- [#1471](https://github.com/shopware/meteor/pull/1471) [`7d6249d`](https://github.com/shopware/meteor/commit/7d6249da788bbcd6f0259e97166f99a960b6d436) Thanks [@feliopterix](https://github.com/feliopterix)! - Add optional `tabs` to `ui.mediaModal.open` to show additional tabs that render locations of the app opening the modal, and `ui.mediaModal.select` for such a tab to pass its selection to the modal's callback and close the modal.

## 6.16.0

### Minor Changes

- [#1455](https://github.com/shopware/meteor/pull/1455) [`18bfb4d`](https://github.com/shopware/meteor/commit/18bfb4d9d31d6884b6d3c739e17bf0e0f0d7caf1) Thanks [@quando1910](https://github.com/quando1910)! - Add an internal service-to-service request/response bridge for Shopware services through `publishServiceEvent` and `subscribeServiceEvent`, imported from `@shopware-ag/meteor-admin-sdk/es/_private/bridge`.

  The bridge handles origin validation, event contracts, response correlation, configurable timeouts, request deduplication, and per-subscription concurrency, which defaults to `single`. It includes service origin constants and the `copilot.chat.prompt.v1` contract.

  Add Zod as a runtime dependency for message and event schema validation. SDK failures use a separate response discriminator and structured `ServiceEventError` codes, including `INVALID_PARAMS` for invalid origins or timeouts.

  The bridge is available only through its subpath export so importing the SDK root does not include bridge validation and Zod.

### Patch Changes

- [#1390](https://github.com/shopware/meteor/pull/1390) [`17f05b1`](https://github.com/shopware/meteor/commit/17f05b15ee5884498f11fc3211dad1be8216c900) Thanks [@BrocksiNet](https://github.com/BrocksiNet)! - Stop requiring read privileges for empty entity collections in dataset messages. Write privileges are still checked.

## 6.15.0

### Minor Changes

- [#1321](https://github.com/shopware/meteor/pull/1321) [`1f4d523`](https://github.com/shopware/meteor/commit/1f4d5230e015c22e048d109601a465e4fb92d46c) Thanks [@magdakok](https://github.com/magdakok)! - Add additional configuration options to the Admin SDK modal API (size variant and z-index).

## 6.14.1

### Patch Changes

- [#1340](https://github.com/shopware/meteor/pull/1340) [`c06ad7a`](https://github.com/shopware/meteor/commit/c06ad7a9f397d047f43f4c6167fd947b5a4599d5) Thanks [@quando1910](https://github.com/quando1910)! - Add success and error events to the service permission banner, document the banner and its `useServicePermission` composable, and guard service context and permission APIs for Shopware 6.7.14 and newer.

## 6.14.0

### Minor Changes

- [#1308](https://github.com/shopware/meteor/pull/1308) [`ede6e3d`](https://github.com/shopware/meteor/commit/ede6e3dac12c0419476b31f1d065d06a44cd1154) Thanks [@quando1910](https://github.com/quando1910)! - Add the `MtGrantPermissionServiceBanner` component and the Admin SDK APIs required to request and manage service permissions. The banner adapts its grant action to the Shopware version and permission state.

- [#1318](https://github.com/shopware/meteor/pull/1318) [`ee794f9`](https://github.com/shopware/meteor/commit/ee794f94c2ac1612bd1106d0b9f8d49cddfe9fb9) Thanks [@quando1910](https://github.com/quando1910)! - Add optional `priority` to `ui.componentSection.add` to control the render order when multiple extensions register a component at the same `positionId`. Lower values render first (`1` = topmost); omitted or invalid values render after prioritized entries.

## 6.13.0

### Minor Changes

- [#1317](https://github.com/shopware/meteor/pull/1317) [`71c0a2c`](https://github.com/shopware/meteor/commit/71c0a2c093950bc9fa661deaa836e8123c741684) Thanks [@fabianhueske](https://github.com/fabianhueske)! - Embedded app documents now always receive an explicit color scheme instead of `color-scheme: light dark`. The initial scheme is read from the `color-scheme` URL param that theme-aware Administrations append to the iframe src, so the correct scheme applies before the first paint. Without the param the document is pinned to `light`, which matches Administrations without theme support and prevents the OS dark mode preference from switching embedded apps to dark. Documents that declare `data-theme` themselves stay untouched and are responsible for declaring a matching `color-scheme` in their own styles.

## 6.12.0

### Minor Changes

- [#1306](https://github.com/shopware/meteor/pull/1306) [`579d59a`](https://github.com/shopware/meteor/commit/579d59ad92b44e58d3a800b93489f6e15e5b7ae3) Thanks [@arnoldstoba](https://github.com/arnoldstoba)! - Inside app iframes the SDK now marks the document root with a `data-embedded` attribute and unsets the body background, so embedded apps no longer paint an opaque light background over dark Administration themes. Documents that already declare `data-embedded` keep their own value. The theme sync additionally mirrors the resolved theme onto the document root's `color-scheme`, which keeps embedded iframes transparent (a color-scheme mismatch makes the browser paint an opaque backdrop behind the iframe).

## 6.11.0

### Minor Changes

- [#1284](https://github.com/shopware/meteor/pull/1284) [`2875130`](https://github.com/shopware/meteor/commit/2875130e4b0f582daf95a05d2b33e64f68197e75) Thanks [@arnoldstoba](https://github.com/arnoldstoba)! - Apps now follow the Administration color theme automatically: on startup the SDK mirrors the resolved theme onto the document root's `data-theme` attribute and keeps it in sync, so theme-aware styles (e.g. Meteor tokens) work without any app code changes. Apps that declare `data-theme` themselves are left untouched. For explicit control, the Context API exposes `context.getTheme()`, `context.subscribeTheme()`, and `context.syncTheme()`.

## 6.10.0

### Minor Changes

- [#1270](https://github.com/shopware/meteor/pull/1270) [`0d8dde1`](https://github.com/shopware/meteor/commit/0d8dde13640bf8c703e779b5e7a7fa80458185fa) Thanks [@socrec](https://github.com/socrec)! - Add an optional `visible` flag to `ui.tabs().addTabItem()` so an extension can register its tab hidden, and a new `ui.tabs().setVisibility()` method to show or hide it afterwards. When `visible` is omitted the tab is shown, so existing extensions are unaffected.

## 6.9.1

### Patch Changes

- [#1243](https://github.com/shopware/meteor/pull/1243) [`9eb0c3d`](https://github.com/shopware/meteor/commit/9eb0c3d2fd496c704a63d87f73c370ade5084942) Thanks [@quynhnguyen68](https://github.com/quynhnguyen68)! - Changed `addPaymentIframe` to add `shopId` parameter to iframe url.

## 6.9.0

### Minor Changes

- [#1125](https://github.com/shopware/meteor/pull/1125) [`8bf06e1`](https://github.com/shopware/meteor/commit/8bf06e1263674c7ac16eef307b3ce94568786772) Thanks [@quando1910](https://github.com/quando1910)! - Add uiSidebarSetActive type and sender to sidebar module.

## 6.8.0

### Minor Changes

- [#1119](https://github.com/shopware/meteor/pull/1119) [`38dca02`](https://github.com/shopware/meteor/commit/38dca021430720533747c51a0755756f02ed0aa7) Thanks [@SebastianFranze](https://github.com/SebastianFranze)! - Add an experimental consent API to the Admin SDK with `sw.consent.status()` and
  `sw.consent.request()`, both returning a typed `Consent` result.

## 6.7.4

### Patch Changes

- [#1117](https://github.com/shopware/meteor/pull/1117) [`e5ed183`](https://github.com/shopware/meteor/commit/e5ed183fb28337aceee3addabd30b2cbc1e94309) Thanks [@bubleg](https://github.com/bubleg)! - fix(telemetry): strip query string from iframe href before same-origin baseUrl matching

  The Admin SDK appends `?location-id=...` to extension iframe URLs. The same-origin source resolution in `findExtensionNameByBaseUrl` now strips the query string and fragment from the sender window's href before matching against `baseUrl`, so same-origin extensions are correctly identified even when the iframe URL contains query parameters.

## 6.7.3

### Patch Changes

- [#1115](https://github.com/shopware/meteor/pull/1115) [`3555da4`](https://github.com/shopware/meteor/commit/3555da49571e2374e1c822a79006f2b8c8c0097c) Thanks [@bubleg](https://github.com/bubleg)! - fix(telemetry): handle exact-URL baseUrl pattern in same-origin extension resolution

  `findExtensionNameByBaseUrl` now accepts `baseUrl` values that point directly to a file (e.g. `/admin/plugin/index.html`) rather than a directory prefix. The same-origin fallback strips any trailing slash and matches either by exact href equality or by path-boundary prefix, so plugins whose `baseUrl` is set to their entry-point URL are correctly resolved instead of falling back to `undefined`.

## 6.7.2

### Patch Changes

- [#1112](https://github.com/shopware/meteor/pull/1112) [`b88ded5`](https://github.com/shopware/meteor/commit/b88ded5bfe9791c442829fd1bae0d6220dba0887) Thanks [@bubleg](https://github.com/bubleg)! - fix(telemetry): resolve source for same-origin extensions via sender window href

  `findExtensionNameByBaseUrl` (and `getSourceExtensionName`) now accept an optional `sourceWindow` parameter. When the message origin matches the Admin's own origin — which happens for plugins served from the same host — the function falls back to matching `sourceWindow.location.href` against the known `baseUrl` prefixes instead of returning `undefined`. Cross-origin behaviour is unchanged.

## 6.7.1

### Patch Changes

- [#1103](https://github.com/shopware/meteor/pull/1103) [`e7003d3`](https://github.com/shopware/meteor/commit/e7003d3a7f908544888b67b453dee9e8e246a608) Thanks [@bubleg](https://github.com/bubleg)! - fix: lazy-initialize BroadcastChannel in payment module to prevent crash in environments without BroadcastChannel support (e.g. Jest/jsdom)

## 6.7.0

### Minor Changes

- [#1100](https://github.com/shopware/meteor/pull/1100) [`f24b5cb`](https://github.com/shopware/meteor/commit/f24b5cb2228d9f5974b7f34b1835e2a7986e4158) Thanks [@bubleg](https://github.com/bubleg)! - Add typed helpers for standard telemetry events: trackPageView() and trackLinkVisited()

- [#1099](https://github.com/shopware/meteor/pull/1099) [`99ccb68`](https://github.com/shopware/meteor/commit/99ccb6823ec970d7791988231df020443291bf3b) Thanks [@bubleg](https://github.com/bubleg)! - Add `telemetry.dispatch()` API for extensions to send tracking events. The `source` (extension technical name) is automatically resolved by the Admin SDK from the message origin and cannot be set manually by the extension. Also exposes `telemetry.getSourceExtensionName()` for the Admin to resolve the source when handling the event.

## 6.6.0

### Minor Changes

- [#1074](https://github.com/shopware/meteor/pull/1074) [`eb968bd`](https://github.com/shopware/meteor/commit/eb968bdb5df44844b600a263ece33fa689bac489) Thanks [@quando1910](https://github.com/quando1910)! - prioritize the license domain for payment iframe

## 6.5.1

### Patch Changes

- [#1048](https://github.com/shopware/meteor/pull/1048) [`8bcae42`](https://github.com/shopware/meteor/commit/8bcae42bd8337af2f74123b1cb8555ca82c3092a) Thanks [@quando1910](https://github.com/quando1910)! - add shop plan into query params when execute addPaymentIframe

## 6.5.0

### Minor Changes

- [#1010](https://github.com/shopware/meteor/pull/1010) [`481e01d`](https://github.com/shopware/meteor/commit/481e01d2f55f66700139bda63c71071cc63078e9) Thanks [@quando1910](https://github.com/quando1910)! - add the service payment integration

## 6.4.0

### Minor Changes

- 9726930: Add meteorIcon parameter for action button
- 92c09da: Add save media modal type

## 6.3.0

### Minor Changes

- 2f985e4: feat: Add message type windowRouterGetPath
- 033631c: Add ability to control smart bar when adding setting item

## 6.2.1

### Patch Changes

- 4954036: - Add resizable option to sidebar config

## 6.2.0

### Minor Changes

- 802233c: Added context.can
  Added `privileges` to `contextAppInformation`
- e44cf07: Add `useDataset` and `useAsyncSharedState` composables

## 6.1.0

### Minor Changes

- 5e34e6d: Add "modal.update" method

## 6.0.3

### Patch Changes

- Updated dependencies [de166a0]
- Updated dependencies [0f57146]
  - @shopware-ag/meteor-component-library@4.12.2

## 6.0.2

### Patch Changes

- Updated dependencies [1147b22]
  - @shopware-ag/meteor-component-library@4.12.1

## 6.0.1

### Patch Changes

- Updated dependencies [215eec6]
  - @shopware-ag/meteor-component-library@4.12.0

## 6.0.0

### Major Changes

- 0e794ae: Add `uiMediaModalOpen` method
  Add `media` option for parameter `entity`, `view` option for parameter `view` of actionButton method

### Minor Changes

- 9956281: Add textContent property to modal triggering instead of only locationId

### Patch Changes

- Updated dependencies [a85dee7]
  - @shopware-ag/meteor-component-library@4.11.2

## 5.9.2

### Patch Changes

- Updated dependencies [611eb5d]
- Updated dependencies [0a04056]
- Updated dependencies [0257c30]
  - @shopware-ag/meteor-component-library@4.11.1

## 5.9.1

### Patch Changes

- Updated dependencies [be9c623]
- Updated dependencies [36bf822]
- Updated dependencies [74772d6]
- Updated dependencies [bed29f0]
- Updated dependencies [2cd3eff]
- Updated dependencies [e77fada]
- Updated dependencies [828c6dc]
  - @shopware-ag/meteor-component-library@4.11.0

## 5.9.0

### Minor Changes

- af86b12: Added context.getShopId
- 9ff9cc4: Add sidebar message types

### Patch Changes

- Updated dependencies [269bf4a]
- Updated dependencies [c47c136]
  - @shopware-ag/meteor-component-library@4.10.1

## 5.8.5

### Patch Changes

- Updated dependencies [243ffd8]
- Updated dependencies [9b0cc45]
- Updated dependencies [adb59f8]
  - @shopware-ag/meteor-component-library@4.10.0

## 5.8.4

### Patch Changes

- Updated dependencies [466f306]
  - @shopware-ag/meteor-component-library@4.9.1

## 5.8.3

### Patch Changes

- Updated dependencies [fd48763]
- Updated dependencies [5c20ef8]
- Updated dependencies [34d33d9]
- Updated dependencies [3a8e1d5]
- Updated dependencies [e440678]
- Updated dependencies [3ff2753]
- Updated dependencies [32b1d35]
- Updated dependencies [371c286]
  - @shopware-ag/meteor-component-library@4.9.0

## 5.8.2

### Patch Changes

- Updated dependencies [c6017dd]
  - @shopware-ag/meteor-component-library@4.8.0

## 5.8.1

### Patch Changes

- Updated dependencies [55b219b]
  - @shopware-ag/meteor-component-library@4.7.1

## 5.8.0

### Minor Changes

- 8dac4d1: - Changed name of `context.compareShopwareVersion` to `context.compareIsShopwareVersion`
  - Changed order of parameters of `context.compareIsShopwareVersion`

### Patch Changes

- Updated dependencies [8d89449]
  - @shopware-ag/meteor-component-library@4.7.0

## 5.7.8

### Patch Changes

- Updated dependencies [ba9a202]
- Updated dependencies [3af841b]
- Updated dependencies [7498dc5]
- Updated dependencies [611a1d9]
- Updated dependencies [c0166e8]
- Updated dependencies [b0d74e7]
- Updated dependencies [b3d2b03]
- Updated dependencies [67c1cf8]
  - @shopware-ag/meteor-component-library@4.6.0

## 5.7.7

### Patch Changes

- 13ce32a: feat (NEXT-40858): Add message type windowGetId
- Updated dependencies [6372237]
- Updated dependencies [55832a9]
  - @shopware-ag/meteor-component-library@4.5.1

## 5.7.6

### Patch Changes

- Updated dependencies [ee0a4ad]
- Updated dependencies [6de3f71]
- Updated dependencies [a57d22e]
- Updated dependencies [d988d78]
  - @shopware-ag/meteor-component-library@4.5.0

## 5.7.5

### Patch Changes

- Updated dependencies [1b0b620]
- Updated dependencies [6cc3876]
  - @shopware-ag/meteor-component-library@4.4.1

## 5.7.4

### Patch Changes

- Updated dependencies [c235676]
  - @shopware-ag/meteor-component-library@4.4.0

## 5.7.3

### Patch Changes

- Updated dependencies [f251c89]
- Updated dependencies [489997c]
  - @shopware-ag/meteor-component-library@4.3.1

## 5.7.2

### Patch Changes

- Updated dependencies [4893678]
- Updated dependencies [2fbc665]
- Updated dependencies [4893678]
- Updated dependencies [4893678]
- Updated dependencies [0d00f6f]
- Updated dependencies [8d1820d]
- Updated dependencies [4893678]
- Updated dependencies [ef58de6]
  - @shopware-ag/meteor-component-library@4.3.0

## 5.7.1

### Patch Changes

- Updated dependencies [4536d2a]
- Updated dependencies [a0c8266]
- Updated dependencies [d6c07d0]
- Updated dependencies [4536d2a]
- Updated dependencies [48134cd]
- Updated dependencies [c5471b3]
- Updated dependencies [cc6075f]
- Updated dependencies [d8a289e]
- Updated dependencies [43305d9]
  - @shopware-ag/meteor-component-library@4.2.0

## 5.7.0

### Minor Changes

- 3428dfc: Add `contextCompareShopwareVersion` to sdk to compare the current Shopware version

### Patch Changes

- Updated dependencies [64c04bd]
- Updated dependencies [ab6cba0]
- Updated dependencies [4e96d91]
- Updated dependencies [4e96d91]
- Updated dependencies [4e96d91]
- Updated dependencies [8434c25]
- Updated dependencies [362941d]
- Updated dependencies [cf34b59]
- Updated dependencies [ed02b43]
- Updated dependencies [4e96d91]
- Updated dependencies [859c7f8]
- Updated dependencies [4e96d91]
- Updated dependencies [a8d3340]
- Updated dependencies [4e96d91]
- Updated dependencies [11b05f5]
- Updated dependencies [eee3ecf]
- Updated dependencies [045b002]
- Updated dependencies [fbca9df]
- Updated dependencies [4e96d91]
- Updated dependencies [eee3ecf]
- Updated dependencies [f4e2d6b]
- Updated dependencies [95edac4]
- Updated dependencies [26c8e2b]
- Updated dependencies [8405f12]
- Updated dependencies [3863b64]
- Updated dependencies [fab1a1d]
  - @shopware-ag/meteor-component-library@4.1.0

## 5.6.2

### Patch Changes

- Updated dependencies [f3b0e2f]
  - @shopware-ag/meteor-component-library@4.0.1

## 5.6.1

### Patch Changes

- Updated dependencies [ad10063]
- Updated dependencies [0dcb079]
- Updated dependencies [ba4fdbd]
- Updated dependencies [54b5fa4]
- Updated dependencies [fc3c5a6]
- Updated dependencies [d9c26a2]
- Updated dependencies [a4b2203]
- Updated dependencies [7593d00]
- Updated dependencies [9175c17]
- Updated dependencies [066da5c]
- Updated dependencies [51d6160]
- Updated dependencies [85908bf]
- Updated dependencies [824ee5a]
- Updated dependencies [eeb8c7f]
- Updated dependencies [b5ed517]
- Updated dependencies [d2480cf]
- Updated dependencies [0280b80]
- Updated dependencies [069a2ad]
- Updated dependencies [daa8824]
- Updated dependencies [ed03f65]
- Updated dependencies [893fba8]
- Updated dependencies [3b50452]
- Updated dependencies [4f9e73d]
- Updated dependencies [b2ef241]
- Updated dependencies [b7423bb]
- Updated dependencies [893fba8]
- Updated dependencies [45e2dc7]
- Updated dependencies [235546f]
- Updated dependencies [850107e]
- Updated dependencies [50de30f]
- Updated dependencies [b3039c1]
  - @shopware-ag/meteor-component-library@4.0.0

## 5.5.1

### Patch Changes

- Updated dependencies [cc754b9]
- Updated dependencies [47063ae]
- Updated dependencies [62be382]
- Updated dependencies [28f5cb1]
- Updated dependencies [001adb3]
- Updated dependencies [6d32afa]
- Updated dependencies [936ccf3]
- Updated dependencies [2f0a666]
- Updated dependencies [07e243a]
  - @shopware-ag/meteor-component-library@3.14.0

## 5.5.0

### Minor Changes

- 1efc49c: Allow toggling page smart bar

### Patch Changes

- Updated dependencies [ec2aba1]
- Updated dependencies [a438ea0]
- Updated dependencies [340f7af]
- Updated dependencies [5a5e797]
- Updated dependencies [3c1b5ad]
- Updated dependencies [307439b]
- Updated dependencies [d0185b6]
- Updated dependencies [3ddcd26]
- Updated dependencies [cb83cca]
- Updated dependencies [17bca01]
- Updated dependencies [c43799c]
- Updated dependencies [79f0b40]
  - @shopware-ag/meteor-component-library@3.13.0

## 5.4.6

### Patch Changes

- Updated dependencies [da43c4e]
- Updated dependencies [c412dd0]
- Updated dependencies [36e0812]
- Updated dependencies [4a59fcc]
- Updated dependencies [0630e58]
- Updated dependencies [ea49a5e]
- Updated dependencies [ecf9d1a]
- Updated dependencies [9ea8e15]
- Updated dependencies [627f2fb]
- Updated dependencies [dc6ad1a]
- Updated dependencies [1321454]
- Updated dependencies [6371d3a]
- Updated dependencies [11d870a]
- Updated dependencies [ebf0a2a]
- Updated dependencies [099ca2b]
- Updated dependencies [8045090]
- Updated dependencies [ebe7a33]
- Updated dependencies [bebea2e]
  - @shopware-ag/meteor-component-library@3.12.0

## 5.4.5

### Patch Changes

- Updated dependencies [1319ae3]
  - @shopware-ag/meteor-component-library@3.11.0

## 5.4.4

### Patch Changes

- 719b6f9: Add title for Criteria for debugging

  Fix typescript typehint annotations

- 6e9cc2b: Fix initial state for useSharedState composable
- Updated dependencies [4c8d610]
  - @shopware-ag/meteor-component-library@3.10.0

## 5.4.3

### Patch Changes

- Updated dependencies [24e5d7a]
- Updated dependencies [8c74a37]
- Updated dependencies [573953b]
- Updated dependencies [0ee7820]
  - @shopware-ag/meteor-component-library@3.9.0

## 5.4.2

### Patch Changes

- Updated dependencies [4be837e]
- Updated dependencies [b6c52b7]
- Updated dependencies [b301a99]
- Updated dependencies [4f85b4f]
- Updated dependencies [cdb9eda]
- Updated dependencies [8182c77]
- Updated dependencies [3eb91a0]
  - @shopware-ag/meteor-component-library@3.8.2

## 5.4.1

### Patch Changes

- Updated dependencies [def10ee]
- Updated dependencies [81f8d4c]
- Updated dependencies [d60aad5]
  - @shopware-ag/meteor-component-library@3.8.1

## 5.4.0

### Minor Changes

- 6d2359e: Add privileges to all messages

## 5.3.1

### Patch Changes

- Updated dependencies [2946e98]
- Updated dependencies [7798532]
- Updated dependencies [1c90253]
- Updated dependencies [23dc704]
- Updated dependencies [1574963]
- Updated dependencies [40641b6]
- Updated dependencies [2d24896]
- Updated dependencies [d935701]
- Updated dependencies [5fc49f8]
- Updated dependencies [19bba6e]
- Updated dependencies [16be216]
- Updated dependencies [2b13b0b]
  - @shopware-ag/meteor-component-library@3.8.0

## 5.3.0

### Minor Changes

- 7a54401: Allow getting user's timezone

## 5.2.1

### Patch Changes

- Updated dependencies [c76ec92]
- Updated dependencies [15efa51]
- Updated dependencies [cfff3b8]
- Updated dependencies [1b4e735]
- Updated dependencies [50afd23]
- Updated dependencies [b9b4005]
- Updated dependencies [fbe8152]
- Updated dependencies [d9f7c3e]
  - @shopware-ag/meteor-component-library@3.7.0

## 5.2.0

### Minor Changes

- b54d88c: Implement Toasts

### Patch Changes

- Updated dependencies [22a5068]
- Updated dependencies [b54d88c]
- Updated dependencies [321a830]
- Updated dependencies [3b22c7a]
  - @shopware-ag/meteor-component-library@3.6.0

## 5.1.1

### Patch Changes

- d13e2fb: Update the documentation for ui.menu

## 5.1.0

### Minor Changes

- aa772a9: Allow toggling the admin menu

## 5.0.2

### Patch Changes

- e7d95c3: Allow toggling the sw-page smart bar

## 5.0.1

### Patch Changes

- 4048af6: Fix package exports

## 5.0.0

### Major Changes

- 957e419: # Restructured files and folders
  If you only use the public API, meaning importing from the index file, your code will work as before.
  If you import files directly, it is very likely that paths have changed. A lot of **\_internals** have been moved and some not internal files.
  Some files have also become `_internals` now.

### Minor Changes

- e90e2c4: \* Added the `cms.registerCmsBlock` to add CMS blocks to the administration
- 30d0128: - Changed from lodash get for selectors to own implementation which supports wildcards

### Patch Changes

- 6e65a4b: - Changed `channel.ts` to no longer submit full datasets for old sdk versions

All notable changes to this project will be documented in this file.

## [4.0.3] - 20.02.2024

## Removed

- Query parameter privileges to check privilieges on app side. The administration now handels this.

## [4.0.2] - 20.02.2024

## Fixed

- `data.subscribe` throws now correctly an error if privileges are missing

## [4.0.1] - 20.02.2024

## Fixed

- Settings item documentation icon name

## [4.0.0] - 07.02.2024

## Changed

- Changed this version is not compatible with the previous versions

## Fixed

- Fixed an issue with circular references in json structures causing pages to freeze

## [3.0.17] - 19.01.2024

## Added

- Added `showFooter` to `ui.modal` to allow toggling the modal footer

## [3.0.15] - 09.10.2023

## Changed

- Changed `handle` of `channel.ts` to only validate dataset collections and entities

## [3.0.13] - 21.07.2023

## Fixed

- Fixed invalid URL type error

## [3.0.12] - 21.07.2023

## Fixed

- Fixed permission handling for plugin usage with same origin

## [3.0.11] - 20.07.2023

## Fixed

- Fixed permission handling for `data.get` and `data.subscribe`

### Added

- Added `selectors` to `data.get` and `data.subscribe` to allow extension developer to reduce the payload and minimize the needed privileges

## [3.0.10] - 06.06.2023

### Added

- Added `location.updateUrl`, `location.startAutoUrlUpdater` and `location.stopAutoUrlUpdater` to allow extension developer to update the URL of the iframe so that even after reload the correct sub-route inside the iFrame gets opened

## [3.0.9] - 01.06.2023

### Added

- Added `composables.useSharedState` for maintaining persistent, shared state across several iFrames and windows

## [3.0.7] - 25.05.2023

### Added

- Added `context.getUserInformation` to allow extension developer to get access to the current user

## [3.0.6] - 24.05.2023

### Bugfix

- Fixed the serialization of Entities and EntityCollections with reactive Vue objects which previously could lead to errors like e.g. "\*.has is not a function"

## [3.0.4] - 03.02.2023

### Changed

- Added language switch and smart bar buttons into main module.
- Added `tabs` prop to component section to provide the ability to use tabs inside a card.

## [3.0.3] - 25.01.2023

- Added the method `location.get` for getting the actual location ID inside the app

## [3.0.2] - 05.01.2023

### Bugfix

- Added two placeholder entities to the global `EntitySchema.Entities` types.
  This avoids the automatic conversion of an empty interface to the type `never`

## [3.0.1] - 29.12.2022

### Changed

- Improved general performance of the channel communication by improving the early return method for stopping the execution

## [3.0.0] - 23.12.2022

### Added

- Added type safety to all repository methods and the general data handling.

### Breaking Changes

- Removed the `any` type as a return value from the `repository` methods

### Upgrade Guide

You can get back the original behavior by adding the `any` type to the global `Entities` interface. You can
see the guide in Getting started → Installation → Adding types for Entities (TS only) → Using "any" fallback.

An additional package with auto-generated types will be released soon.

## [2.3.0] - 27.06.2022

### Added

- Added `ui.paymentOverviewCard`

## [2.1.0] - 20.05.2022

### Added

- Added `context.getModuleInformation`
- Added `window.routerPush`

## [2.0.0] - 16.05.2022

### Changed

- Changed `data.get` to `data.subscribe`

### Added

- Added `data.get`
- Added `data.handleGet`

## [1.0.0] - 12.05.2022

### Changed

- Changed default constructor values of Criteria.

### Added

- Added `setDefaultValues` function to Criteria.
