---
"@shopware-ag/meteor-admin-sdk": minor
---

Added `context.getAclToken()`. It returns a signed token, valid for 5 minutes, with the app's privileges intersected with the privileges of the current Administration user. Your iframe app can send it to its own backend in the `x-shopware-auth` header, and the backend verifies it locally with the shop secret, the secret your app backend returned during registration. The SDK reuses the token until a minute of its lifetime is left, so you can call it before every request, and `getAclToken({ forceRefresh: true })` fetches a new one, for example after your backend answered with 401. Requires Shopware 6.7.18.0.
