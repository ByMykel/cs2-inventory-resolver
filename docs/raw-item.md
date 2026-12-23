---
title: RawItem
description: The item you pass: the fields of the Game Coordinator's CSOEconItem that are read.
---

## Type {#type}

```ts TypeScript
interface RawItem {
    def_index: number;
    paint_index?: number;
    paint_wear?: number;
    quality?: number;
    style?: number | null;
    origin?: number;
    stickers?: { sticker_id?: number; slot?: number }[];
    attribute?: { def_index: number; value_bytes?: Uint8Array }[];
}
```

## Fields {#fields}

Items from `globaloffensive` already have this shape. Any other field is ignored.

| Field | Description |
| --- | --- |
| `def_index` | The item definition index. |
| `paint_index` | The skin. `0` or missing means no skin. |
| `paint_wear` | The wear float, from `0` to `1`. |
| `quality` | `1` is Genuine and `3` is ★ (knives and gloves). Other values don't change anything. |
| `style` | For pets, the color of the breed. |
| `origin` | How the item was obtained. Default music kits have `0`, and they can't go into a storage unit. |
| `stickers` | On stickers, patches, slabs and graffiti, the first one says which one it is. On weapons and agents, they're the [attachments](resolved-item.html#attachment). |
| `attribute` | The raw attributes. `value_bytes` can be a `Buffer` or a plain `Uint8Array`. See [the ones that are read](how-it-works.html#attributes). |

## Example {#example}

A default MAC-10 with a sticker, as the Game Coordinator sends it. It resolves to `MAC-10`, with the sticker in `attachments`.

```js JavaScript
{
    def_index: 17,
    quality: 4,
    style: null,
    stickers: [{ sticker_id: 6981, slot: 2 }],
    attribute: [
        { def_index: 113, value_bytes: Buffer.from([69, 27, 0, 0]) }  // sticker slot 0 id,
        { def_index: 290, value_bytes: Buffer.from([2, 0, 0, 0]) }  // sticker slot 0 schema,
    ],
}
```

## Old name {#renamed}

Before 0.6.0 it was called `GcItemInput`. The old name still works, but it's deprecated and will be removed in the next breaking release.
