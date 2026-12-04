---
title: "Context"
sidebar_position: 40
---

# Context

The Context API provides read access to the current state of the Shopware Administration. Extensions can use these methods to retrieve information about the active language, locale, currency, environment, Shopware version, and more.

This is useful for adapting extension behavior based on the current Administration context — for example, loading translations for the active language, matching the active color theme, or checking the Shopware version before using a newer API.

```ts
import { context } from "@shopware-ag/meteor-admin-sdk";
```

## getLanguage()

Returns the current Administration language ID and the system default language ID. Use this to load the correct translations or filter data by language.

#### Usage

```ts
const language = await context.getLanguage();
```

#### Parameters

No parameters needed.

#### Return value

```ts
Promise<{
  languageId: string;
  systemLanguageId: string;
}>
```

#### Example value

```ts
{
  languageId: '2fbb5fe2e29a4d70aa5854ce7ce3e20b',
  systemLanguageId: '2fbb5fe2e29a4d70aa5854ce7ce3e20b'
}
```

## subscribeLanguage()

Subscribes to language changes in the Administration. The callback fires whenever the user switches languages, allowing extensions to react immediately (e.g. reloading translated content).

#### Usage

```ts
context.subscribeLanguage(({ languageId, systemLanguageId }) => {
  // do something with the callback data
});
```

#### Parameters

| Name             | Description                            |
| :--------------- | :------------------------------------- |
| `callbackMethod` | Called every-time the language changes |

#### Callback value

```ts
{
  languageId: string,
  systemLanguageId: string
}
```

#### Example callback value

```ts
{
  languageId: '2fbb5fe2e29a4d70aa5854ce7ce3e20b',
  systemLanguageId: '2fbb5fe2e29a4d70aa5854ce7ce3e20b'
}
```

## getEnvironment()

Returns the current Administration environment mode. Use this to enable debug features or disable analytics in non-production environments.

#### Usage

```ts
const environment = await context.getEnvironment();
```

#### Parameters

No parameters needed.

#### Return value

```ts
Promise<"development" | "production" | "testing">
```

#### Example value

```ts
"development";
```

## getLocale()

Returns the browser locale used by the Administration UI, including a fallback locale. Use this to format dates, numbers, or currencies according to the user's regional settings.

#### Usage

```ts
const locale = await context.getLocale();
```

#### Parameters

No parameters needed.

#### Return value

```ts
Promise<{
  locale: string;
  fallbackLocale: string;
}>
```

#### Example value

```ts
{
  locale: 'de-DE',
  fallbackLocale: 'en-GB'
}
```

## subscribeLocale()

Subscribes to locale changes in the Administration. The callback fires whenever the locale changes, allowing extensions to re-render locale-dependent content like formatted dates or currencies.

#### Usage

```ts
context.subscribeLocale(({ locale, fallbackLocale }) => {
  // do something with the callback data
});
```

#### Parameters

| Name             | Description                          |
| :--------------- | :----------------------------------- |
| `callbackMethod` | Called every-time the locale changes |

#### Callback value

```ts
{
  locale: string,
  fallbackLocale: string
}
```

#### Example callback value

```ts
{
  locale: 'de-DE',
  fallbackLocale: 'en-GB'
}
```

## Automatic theme synchronization

On startup, the SDK mirrors the resolved Administration theme onto the `data-theme` attribute and the `color-scheme` style of your document root (`<html data-theme="light|dark">`) and keeps both in sync. Because Meteor tokens are theme-aware through `data-theme`, updating the SDK dependency is all an app needs to follow the Administration theme. The matching `color-scheme` keeps the iframe transparent: on a mismatch the browser paints an opaque backdrop behind it.

The initial theme is read from the `color-scheme` URL param that theme-aware Administrations append to the iframe src, so the correct scheme is applied before the first paint. Administrations without theme support do not send the param; in that case the document is pinned to the light scheme, which matches those Administrations and prevents the OS dark mode preference from leaking into the app. Later theme changes arrive through the regular sync.

If your document already declares `data-theme` itself, the SDK does not interfere. In that case, declare a matching `color-scheme` in your own styles: without one the browser falls back to the light scheme and paints an opaque backdrop behind the iframe in a dark Administration. On Administrations without theme support, the attribute is never set.

## Embedded context

When your app runs inside an iframe, the SDK marks the document root with a `data-embedded` attribute (`<html data-embedded>`) on startup, so stylesheets can adapt to the embedded context. It also unsets the body background (`html[data-embedded] body { background: unset; }`) as a sensible default for iframes inside of the administration.

If your document already declares `data-embedded` itself, the SDK keeps your value.

## getTheme()

Returns the current resolved color theme of the Administration. A `system` preference is always resolved, so the result is either `"light"` or `"dark"`.

#### Usage

```ts
const theme = await context.getTheme();
```

#### Parameters

No parameters needed.

#### Return value

```ts
Promise<"light" | "dark">
```

#### Example value

```ts
"dark";
```

## subscribeTheme()

Subscribes to theme changes in the Administration. The callback fires whenever the resolved theme changes. Returns a function that stops the subscription.

#### Usage

```ts
context.subscribeTheme((theme) => {
  // do something with the callback data
});
```

#### Parameters

| Name             | Description                                  |
| :--------------- | :------------------------------------------- |
| `callbackMethod` | Called every time the resolved theme changes |

#### Callback value

```ts
"light" | "dark"
```

#### Example callback value

```ts
"dark";
```

## syncTheme()

Mirrors the Administration theme onto an element's `data-theme` attribute and keeps it in sync. The document root is already handled by the [automatic theme synchronization](#automatic-theme-synchronization); use this when you manage `data-theme` yourself or need the attribute on additional elements.

#### Usage

```ts
const stopSync = await context.syncTheme({ target: document.getElementById("app") });
```

#### Parameters

| Name             | Description                                                                             |
| :--------------- | :-------------------------------------------------------------------------------------- |
| `options.target` | Element whose `data-theme` attribute is updated. Defaults to `document.documentElement` |

#### Return value

```ts
Promise<() => void>
```

The returned function stops the synchronization.

## getCurrency()

Returns the system currency configured for the Shopware instance. Use this when displaying prices or working with monetary values.

#### Usage

```ts
const currency = await context.getCurrency();
```

#### Parameters

No parameters needed.

#### Return value

```ts
Promise<{
  systemCurrencyId: string;
  systemCurrencyISOCode: string;
}>
```

#### Example value

```ts
{
  systemCurrencyId: 'b7d2554b0ce847cd82f3ac9bd1c0dfca',
  systemCurrencyISOCode: 'EUR'
}
```

## getShopwareVersion()

Returns the Shopware version as a string. Use this to conditionally enable features or check compatibility before using newer APIs.

#### Usage

```ts
const shopwareVersion = await context.getShopwareVersion();
```

#### Parameters

No parameters needed.

#### Return value

```ts
string
```

#### Example value

```ts
"6.4.0.0";
```

## compareIsShopwareVersion()

Compares the current Shopware version against a target version. The current Shopware version is always the left-hand side of the comparison — so `context.compareIsShopwareVersion('>=', '7.0.0')` reads as "is the current Shopware version equal to or greater than 7.0.0?"

#### Usage

```ts
const isRightVersion = await context.compareIsShopwareVersion(">=", "7.0.0");
```

#### Parameters

| Name         | Description                                                                      |
| :----------- | :------------------------------------------------------------------------------- |
| `comparator` | The operator to compare. Possible values: `'='` `'!='` `'>'` `'<'` `'<='` `'>='` |
| `version`    | The string with the version to compare                                           |

The function supports both Shopware's four-digit version number and semver versions. The following calls are equivalent:

```ts
await context.compareIsShopwareVersion(">=", "6.6.4.0");

await context.compareIsShopwareVersion(">=", "6.4.0");
```

#### Return value

```ts
boolean
```

#### Example value

```ts
true;
```

## getAppInformation()

Returns metadata about the current app or plugin, including its name, version, type, and granted privileges. Use this to adapt behavior based on the extension type or check which permissions were granted.

> The `privileges` property is available since Shopware v6.7.1.0.

#### Usage

```ts
const { name, version, type, privileges } = await context.getAppInformation();
```

#### Parameters

No parameters needed.

#### Return value

```ts
Promise<{
  name: string;
  version: string;
  type: "app" | "plugin";
  privileges: privileges;
}>
```

#### Example value

```ts
{
  name: 'my-extension',
  version: '1.2.3',
  type: 'app',
  privileges: {
    read: [ 'product', 'customer' ],
    update: [ 'product' ],
    additional: [ 'system.cache_clear' ]
  }
}
```

## getUserInformation()

Returns details about the currently logged-in Administration user, including their roles, email, and admin status. Use this to personalize the extension UI or check user permissions.

> Available since Shopware v6.4.9.0

#### Usage

```ts
const userInformation = await context.getUserInformation();
```

#### Parameters

No parameters needed.

#### Return value

```ts
Promise<{
  aclRoles: Array<{
    name: string;
    type: string;
    id: string;
    privileges: Array<string>;
  }>;
  active: boolean;
  admin: boolean;
  avatarId: string;
  email: string;
  firstName: string;
  id: string;
  lastName: string;
  localeId: string;
  title: string;
  type: string;
  username: string;
}>
```

#### Example value

```ts
{
    "aclRoles": [],
    "active": true,
    "admin": true,
    "avatarId": "",
    "email": "info@shopware.com",
    "firstName": "",
    "id": "e2a77f4c718d407591b4826222aa3546",
    "lastName": "admin",
    "localeId": "35bbb8c4305c47ec88b13ab30c0c5c5a",
    "title": "",
    "type": "user",
    "username": "admin"
}
```

## getUserTimezone()

Returns the timezone setting of the currently logged-in user. Use this to display dates and times in the user's local timezone.

> Available since Shopware v6.6.2.0

#### Usage

```ts
const userTimezone = await context.getUserTimezone();
```

#### Parameters

No parameters needed.

#### Return value

```ts
Promise<string>
```

This function returns a Promise that resolves to a string representing the user's timezone.

## getModuleInformation()

Returns the list of all registered extension modules (created by adding menu items, settings items, etc.). Use the module ID to navigate between extensions.

#### Usage

```ts
import { window as swWindow } from "@shopware-ag/meteor-admin-sdk";

const { modules } = await context.getModuleInformation();

swWindow.routerPush({
  name: "sw.extension.sdk.index",
  params: {
    id: modules[0].id,
  },
});
```

#### Parameters

No parameters needed.

#### Return value

```ts
Promise<{
  modules: Array<{
    displaySearchBar: boolean;
    heading: string;
    id: string;
    locationId: string;
  }>;
}>
```

#### Example value

```ts
{
  modules: [
    {
      displaySearchBar: true,
      heading: "My module",
      id: "sd5aasfsdfas",
      locationId: "my-location-id",
    },
  ];
}
```

## getShopId()

Returns the unique shop ID used by Shopware's app system. Use this to identify the shop instance when communicating with external services.

> Available since Shopware v6.7.1.0

#### Usage

```ts
const shopId = await context.getShopId();
```

#### Parameters

No parameters needed.

#### Return value

```ts
Promise<string | null>
```

## getAclToken()

Returns a signed, short-lived token that your app backend can use to find out what the current Administration user is allowed to do through your app. Send it along with your requests to your own backend, which verifies it locally with the shop secret, the secret your app backend returned during registration, and never has to call the shop.

> Available since Shopware v6.7.18.0

The token is a snapshot of permissions at the moment it was issued. It is not a login and not a session, so don't use it to keep a user signed in.

- **Permissions** are the app's privileges intersected with the privileges of the current Administration user. An admin user gets all of the app's privileges.
- **Lifetime** is 5 minutes.
- **The app** is picked by the Administration from the origin of your iframe. You can't pass an app name, so an app can only ever get a token for itself.

#### Usage

You can call it right before every request. The SDK reuses the token for you, see [Reusing the token](#reusing-the-token).

```ts
const { token, expiresAt } = await context.getAclToken();

const response = await fetch("https://my-app-backend.example.com/api/products", {
  headers: { "x-shopware-auth": token },
});
```

#### Parameters

| Name                   | Description                                                                                                         |
| :--------------------- | :------------------------------------------------------------------------------------------------------------------ |
| `options.forceRefresh` | Optional. Set it to `true` to skip the stored token and ask the Administration for a new one. Defaults to `false`. |

#### Return value

```ts
Promise<{
  token: string;
  expiresAt: string;
}>
```

`expiresAt` is an ISO 8601 date-time. The promise rejects if the Administration can't issue a token.

#### Example value

```ts
{
  token: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiI...",
  expiresAt: "2026-12-02T12:05:00+00:00",
}
```

#### Reusing the token

The SDK keeps the last token in memory and hands it back on the next calls while more than one minute of its lifetime is left. With a minute or less left, the next call asks the Administration for a new one. Calls that happen at the same time share one request, and a failed request is not remembered, so the next call simply tries again.

The remaining lifetime comes from the `iat` and `exp` claims of the token itself, counted from the moment the token arrived. It doesn't depend on the clock of the browser. A token the SDK can't read is never reused.

The token is only kept in memory, so a page reload starts with a new one.

#### Forcing a new token

If your backend answers a token with 401 or 403 even though it should still be valid, for example because the permissions of the user just changed, ask for a new one and retry once:

```ts
const request = async (forceRefresh = false) => {
  const { token } = await context.getAclToken({ forceRefresh });

  return fetch("https://my-app-backend.example.com/api/products", {
    headers: { "x-shopware-auth": token },
  });
};

let response = await request();

if (response.status === 401 || response.status === 403) {
  response = await request(true);
}
```

A forced refresh throws away the stored token first, so if it fails, the next call fetches a new one instead of handing out the token your backend just rejected.

#### Sending the token to your backend

Send the token in the `x-shopware-auth` header of requests to your own app backend.

With a lot of permissions (roughly 250 and more) the token can get too large for a header. In that case send it in the request body instead:

```ts
await fetch("https://my-app-backend.example.com/api/import", {
  method: "POST",
  headers: { "content-type": "application/json" },
  body: JSON.stringify({ aclToken: token, productIds }),
});
```

Never put the token in a URL query parameter. URLs end up in access logs, browser history and referrer headers.

#### What your backend gets

The token is a JWT signed with HS256 and the shop secret, the secret your app backend returned during registration. It is not the app secret that signs the registration request. Besides the usual `iss`, `aud`, `sub`, `iat`, `nbf`, `exp` and `jti` claims it carries:

- `permissions`: the raw privilege names like `product:read` or `api_send_email`, not Administration role aliases like `product.viewer`
- `shopId`, `shopUrl`, `appName`, `appVersion`, `integrationId`

`sub` is the id of the Administration user and `aud` is `app:<appName>`. Verify the signature, the expiry and the audience on your backend before you trust any of it.

:::warning Authorize on the backend
`getUserInformation()` and `can()` are fine for deciding what to show in the UI, but they run in the browser and anyone can tamper with them. Base every authorization decision on your backend on the verified token, not on what the iframe claims.
:::

## can()

Checks whether a specific privilege is granted for the current app. Use this to conditionally show features that require specific permissions.

> Available since Shopware v6.7.1.0

#### Usage

```ts
const isAllowed: boolean = await context.can("product:read");
```

#### Parameters

| Name        | Description                                          |
| :---------- | :--------------------------------------------------- |
| `privilege` | The privilege string to check, e.g. `'product:read'` |

#### Return value

```ts
boolean
```
