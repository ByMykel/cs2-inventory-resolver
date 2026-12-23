---
title: readAttribute()
description: Read one attribute of an item as a number.
---

## Type {#type}

```ts TypeScript
function readAttribute(item: RawItem, defIndex: number): number | undefined
```

## Details {#details}

- `defIndex` is the attribute, like `166` for the music kit. The names are in `items_game.txt`.
- Returns the first 4 bytes of `value_bytes` as a little-endian uint32, or `undefined` if the item doesn't have the attribute.
- Check for `undefined`, not for a falsy value: `0` is a real value for some attributes.
- `value_bytes` can be a `Buffer` or a plain `Uint8Array`, like after Electron's IPC.

You only need it for attributes [`resolveItem()`](resolve-item.html) doesn't read.

## Example {#example}

```js JavaScript
import { readAttribute } from "cs2-inventory-resolver";

const musicKitId = readAttribute(item, 166);       // music id
const freeReward = readAttribute(item, 277) === 1;  // free reward status
```

## Old name {#renamed}

Before 0.6.0 it was called `getAttributeUint32`. The old name still works, but it's deprecated and will be removed in the next breaking release.
