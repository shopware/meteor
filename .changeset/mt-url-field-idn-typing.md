---
"@shopware-ag/meteor-component-library": patch
---

Fix `mt-url-field` corrupting internationalized domain names while typing. Every keystroke wrote the punycode host back into the input, so typing `müller-test.de` ended up as `xn--m-ehaller-test.de`. The input now keeps the typed text until it loses focus, while the model value is still normalized on every keystroke.
