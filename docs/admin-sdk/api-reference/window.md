---
title: "Window"
sidebar_position: 70
---

# Window

The Window API provides methods for navigation and window-related utilities inside the Shopware Administration.

```ts
import { window as adminWindow } from "@shopware-ag/meteor-admin-sdk";
```

## redirect()

Redirect to an external URL.

#### Usage

Use this method to open an external URL either in the current tab or a new tab.

```ts
adminWindow.redirect({
  url: "https://www.shopware.com",
  newTab: true,
});
```

#### Parameters

| Name     | Required | Default | Description                       |
| :------- | :------- | :------ | :-------------------------------- |
| `url`    | true     |         | The URL to open                   |
| `newTab` | false    | false   | Open the URL in a new browser tab |

#### Return value

Returns a promise without data.

## routerPush()

Navigate to another page inside the Shopware Administration.

#### Usage

This method mirrors the behavior of Vue Router’s `push()`.

Navigate using a named route:

```ts
adminWindow.routerPush({
  name: "sw.extension.sdk.index",
  params: {
    id: "the_id_of_the_module", // can be retrieved with context.getModuleInformation
  },
});
```

Alternatively, navigate using a path:

```ts
adminWindow.routerPush({
  path: `/extension/${the_id_of_the_module}`, // id can be retrieved with context.getModuleInformation
});
```

#### Parameters

| Name      | Required | Default   | Description                           |
| :-------- | :------- | :-------- | :------------------------------------ |
| `name`    | false    | undefined | Name of the route                     |
| `path`    | false    | undefined | Path of the route                     |
| `params`  | false    | undefined | Additional params for the new route   |
| `replace` | false    | false     | Replace current browser history entry |

#### Return value

Returns a promise without data.

## reload()

Reload the current Administration page. This can be useful during development or when UI state must be reset.

#### Usage

```ts
adminWindow.reload();
```

#### Parameters

No parameters required.

#### Return value

Returns a promise without data.

## getId()

> Available since Shopware v6.7.1.0

Returns a unique identifier for the current browser window. This is useful when working with session storage or detecting duplicated tabs.

#### Usage

```ts
await adminWindow.getId();
```

#### Parameters

No parameters required.

#### Return value

A `Promise<string>` that resolves to a unique identifier for the current window.

#### Example

This example clears `sessionStorage` when a duplicated browser tab is detected. This can happen if a user uses the _Duplicate Tab_ feature of some browsers.

```ts
const windowId = await adminWindow.getId();
const storedWindowId = globalThis.sessionStorage.getItem("window-id");

if (windowId !== storedWindowId) {
  globalThis.sessionStorage.clear();
  globalThis.sessionStorage.setItem("window-id", windowId);
}
```

## getPath()

> Available since Shopware v6.7.3.0

Retrieve the current Administration router path.

#### Usage

```ts
await adminWindow.getPath();
```

#### Parameters

No parameters required.

#### Return value

Returns a `Promise<string>` containing the full path, or an empty string if the router is not available.

## subscribeRouteChange()

Subscribes to navigation in the Administration. The callback fires after every navigation to another path, with the path of the new route. A navigation that only changes the query or the hash doesn't call it. Returns a function that stops the subscription.

The path never contains the query or the hash, so values in the query, such as search terms, are not shared with your app. [`getPath()`](#getpath), however, returns the full path, including query and hash: to compare its result with the path of the callback, strip everything from the first `?` or `#`, as shown in the example below.

The callback doesn't fire for the page that is open when you subscribe, and Administrations that don't publish route changes never call it, so read the current page once with [`getPath()`](#getpath).

#### Usage

```ts
const unsubscribe = adminWindow.subscribeRouteChange(({ path }) => {
  // do something with the new path
});

// Stop listening, for example when your component unmounts
unsubscribe();
```

#### Parameters

| Name             | Description                                                         |
| :--------------- | :------------------------------------------------------------------ |
| `callbackMethod` | Called after every navigation to another path in the Administration |

#### Return value

```ts
() => void
```

The returned function stops the subscription.

#### Callback value

```ts
{
  path: string
}
```

#### Example callback value

```ts
{
  path: "/sw/product/detail/0190a5b5c8d47a2b9b0f6c3e1d2f4a5b/base"
}
```

#### Example

This example keeps track of the page that is open. It reads the current page once with `getPath()` and strips the query and the hash, so the path can be compared with the path of the callback.

```ts
const withoutQueryAndHash = (fullPath: string) => fullPath.split(/[?#]/)[0];

let currentPath = withoutQueryAndHash(await adminWindow.getPath());

const unsubscribe = adminWindow.subscribeRouteChange(({ path }) => {
  if (path === currentPath) {
    return;
  }

  currentPath = path;
  // do something with the new page
});
```
