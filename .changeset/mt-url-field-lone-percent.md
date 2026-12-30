---
"@shopware-ag/meteor-component-library": patch
---

Fix `mt-url-field` breaking on a URL with a lone `%`, such as `example.com/100%`. Decoding the value for display threw an error, so the field failed to render.
