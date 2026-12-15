---
"@shopware-ag/meteor-admin-sdk": minor
---

Add `data.notifyEntitiesChanged({ changes })`. It tells the Administration which entities the extension changed, as a list of `{ entity, ids, operation }` with the operation `upsert` or `delete`, so built-in Administration views that show one of the changed records can load it again. It sends the new message type `dataNotifyEntitiesChanged` and resolves without data. The types `EntityChange` and `EntityChangeOperation` describe one change and its operation. The Administration accepts changes only for entities the sending app holds a privilege on. Administrations without a handler for the message reject the call after the send timeout, so check the Shopware version with `context.compareIsShopwareVersion()` before calling it.
