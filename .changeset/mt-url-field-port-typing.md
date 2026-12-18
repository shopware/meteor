---
"@shopware-ag/meteor-component-library": patch
---

Fix `mt-url-field` dropping ports while typing. Typing `localhost:4433` ended up as `localhost3`, because the default port was removed from the input mid-typing. The `change` event still emits the normalized value, and a value set from outside replaces the text the user is typing.
