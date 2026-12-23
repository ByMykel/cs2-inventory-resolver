---
title: Storage units
description: Which items can go into a storage unit.
---

## The movable field {#movable}

`movable` in [`ResolvedItem`](resolved-item.html) says if the item can be moved into or out of a storage unit right now:

```js JavaScript
const items = cs2.inventory.map(item => resolveItem(item)).filter(Boolean);

const canMove = items.filter(item => item.movable);
```

## Rules {#rules}

`movable` is `false` for:

- Items with a [restriction](resolved-item.html#restriction): listed on the market or on trade protection. Even ★ knives and gloves.
- Storage units.
- Weapons without a skin.
- Coins, medals and pets that aren't marketable, like service medals and the default chicken.
- The default music kits (`origin` `0`).

Everything else can be moved. A restriction ends, so the same item can be movable a few days later: resolve it again.
