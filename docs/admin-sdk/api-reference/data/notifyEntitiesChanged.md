---
title: "Notify entities changed"
nav:
  position: 60
---

# Notify entities changed

<!-- TODO: confirm the version once the Administration handler ships in Shopware core. -->

> Available since Shopware v6.7.18.0

With `data.notifyEntitiesChanged` you tell the Shopware Administration which entities your extension changed, for example after your app backend wrote them through the Admin API. Views of the Administration that show one of the changed records load it again, so the merchant sees the new data without reloading the page.

## data.notifyEntitiesChanged()

`notifyEntitiesChanged()` sends a list of changes to the Shopware Administration. Each change names an entity, the IDs of the changed records and whether they were upserted or deleted.

#### Usage

```ts
import { context, data } from "@shopware-ag/meteor-admin-sdk";

// Administrations without a handler for this message don't answer it
if (await context.compareIsShopwareVersion(">=", "6.7.18.0")) {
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

Each change has these properties:

| Name        | Required | Description                                                                         |
| :---------- | :------- | :---------------------------------------------------------------------------------- |
| `entity`    | true     | The DAL entity name, for example `product` or `product_manufacturer`                |
| `ids`       | true     | The IDs of all changed records of this entity                                       |
| `operation` | true     | `upsert` for created or updated records, `delete` for deleted ones. No other values |

#### Return value

Returns a promise without data.

#### Privileges

The Administration decides which changes it accepts. It accepts a change only for entities your app holds at least one privilege on (`read`, `create`, `update` or `delete`) and ignores changes to all other entities. This way, no app can make the Administration load data the app has no access to.

#### Shopware versions without a handler

Shopware versions before 6.7.18.0 have no handler for this message and never answer it. The promise then rejects after the send timeout of 7 seconds. Check the Shopware version with [`context.compareIsShopwareVersion()`](../context.md#compareisshopwareversion) before you call `notifyEntitiesChanged()`, as in the example above.
