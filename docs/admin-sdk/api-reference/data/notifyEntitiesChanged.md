---
title: "Notify entities changed"
nav:
  position: 60
---

# Notify entities changed

With `data.notifyEntitiesChanged` you tell the Shopware Administration which entities your extension changed, for example after your app backend wrote them through the Admin API. Administration views that show one of the changed records can then load it again, so the merchant sees the new data without reloading the page.

The Administration handles this message from the Shopware version that ships its entity-change handler. Older versions never answer it, and the promise rejects after the send timeout of 7 seconds. Gate the call by that version with [`context.compareIsShopwareVersion()`](../context.md#compareisshopwareversion), as in the example below.

## data.notifyEntitiesChanged()

`notifyEntitiesChanged()` sends a list of changes to the Shopware Administration. Each change names an entity, the IDs of the changed records and whether they were upserted or deleted.

#### Usage

```ts
import { context, data } from "@shopware-ag/meteor-admin-sdk";

// MIN_SHOPWARE_VERSION: the first Shopware version with the entity-change handler
if (await context.compareIsShopwareVersion(">=", MIN_SHOPWARE_VERSION)) {
  await data.notifyEntitiesChanged({
    changes: [
      {
        entity: "product",
        ids: [
          "0190f0a3c6f97a3c9c2d5b1e0f6a7b81",
          "0190f0a3c6f97a3c9c2d5b1e0f6a7b82",
        ],
        operation: "upsert",
      },
      {
        entity: "product_manufacturer",
        ids: ["0190f0a3c6f97a3c9c2d5b1e0f6a7b83"],
        operation: "delete",
      },
    ],
  });
}
```

#### Parameters

| Name      | Required | Description                                 |
| :-------- | :------- | :------------------------------------------ |
| `options` | true     | An object with `changes`, a list of changes |

Each change (type `EntityChange`) has these properties:

| Name        | Required | Description                                                                         |
| :---------- | :------- | :---------------------------------------------------------------------------------- |
| `entity`    | true     | The DAL entity name, for example `product`. Custom and app entities work as well    |
| `ids`       | true     | The IDs of all changed records of this entity                                       |
| `operation` | true     | `upsert` for created or updated records, `delete` for deleted ones. No other values |

#### Return value

Returns a promise without data. It resolves once the Administration has accepted the changes, not after its views have loaded them again.

#### How the Administration reacts

- **Privileges:** the Administration accepts a change only for entities your app holds any privilege on (`read`, `create`, `update` or `delete`) and drops all others. No app can make the Administration load data it has no access to.
- **Invalid entries** are dropped and logged: unknown entities, IDs that aren't strings, and operations other than `upsert` and `delete`.
- **Views:** only built-in Administration views that opted in react. A listing reacts to any change of its entity type. A detail page reacts to changes of its own record, matched by entity type and ID.
- **Child entities:** a change to a child entity counts as a change of its parent, so report the parent as well, as Shopware's write results do: a changed `product_price` also reports its `product`.
- **Unsaved edits:** a view with unsaved edits doesn't load the record again. It shows a notification with a Reload action instead, so the merchant decides whether to discard their edits.
- **Deleted records:** if the record of an open detail page is deleted (`delete`), the Administration shows a notification and navigates to the module's listing.
