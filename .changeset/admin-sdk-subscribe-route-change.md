---
"@shopware-ag/meteor-admin-sdk": minor
---

Add `window.subscribeRouteChange(callback)`. The Administration calls it after every navigation with `{ path }`, the path of the new route without query and hash, and the returned function stops the subscription. It listens to the new message type `windowRouteChange`, which needs no privilege. The callback doesn't fire for the page that is open when you subscribe, so read that once with `window.getPath()`. Administrations that don't publish the message never call it. Requires Shopware 6.7.18.0.
