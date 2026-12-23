---
title: How it works
description: How an item from the Game Coordinator gets its name, image and rarity.
---

## The input {#input}

The Game Coordinator only sends ids. This is a sticker slab:

```js CSOEconItem
{
    def_index: 1355,                                   // every sticker slab
    quality: 8,
    attribute: [
        { def_index: 299, value_bytes: <25 00 00 00> },  // 37, the same for every slab
        { def_index: 321, value_bytes: <de 17 00 00> },  // 6110, the slab
    ],
}
```

Each attribute is a uint32 in little-endian bytes. Attribute `321` says which slab it is, and the data has its name: `Sticker Slab | rain | Rio 2022`.

## Resolution order {#order}

Many items share a `def_index`, so the id that tells them apart can be the paint, an attribute or the first sticker slot. The resolver tries each kind of item in this order, and the first one found in the data wins:

| # | Entity | Found by |
| --- | --- | --- |
| 1 | `skin` | `def_index` + `paint_index` |
| 2 | `skin` | `def_index` of a knife, without `paint_index` |
| 3 | `weapon` | `def_index` of a weapon, without `paint_index` |
| 4 | `music_kit` | Attribute `166`, and `80` for StatTrak™ |
| 5 | `highlight` | Attribute `314` |
| 6 | `sticker_slab` | Attribute `321` |
| 7 | `keychain` | Attribute `299` |
| 8 | `pet` | Attribute `296` + `style`, on `def_index` `4681` |
| 9 | `graffiti` | `stickers[0]` + attribute `233` |
| 10 | `key` | `def_index` |
| 11 | `crate` | `def_index` |
| 12 | `collectible` | `def_index` |
| 13 | `agent` | `def_index` |
| 14 | `tool` | `def_index` |
| 15 | `sticker_slab` | `stickers[0]`, on `def_index` `1355` |
| 16 | `patch` | `stickers[0]`, on `def_index` `4609` |
| 17 | `sticker` | `stickers[0]`, on `def_index` `1209` |

The order matters where ids overlap:

- Weapons come first, so a weapon with a sticker or a charm is the weapon.
- Sticker slabs come before charms, because slabs also have attribute `299`.
- Stickers, patches and slabs share ids, so they only match their own `def_index`.

In the code, it's the `MATCHERS` list in [`matchers.ts`](https://github.com/ByMykel/cs2-inventory-resolver/blob/main/src/matchers.ts).

## Attributes {#attributes}

These are the attributes it reads, with their names in `items_game.txt`:

| Attribute | Name | Used for |
| --- | --- | --- |
| `80` | `kill eater` | StatTrak™ skins and music kits |
| `140` | `tournament event team1 id` | Souvenir skins |
| `166` | `music id` | Music kits |
| `233` | `spray tint id` | The color of graffiti |
| `296` | `pet id` | Pets |
| `299` | `keychain slot 0 id` | Charms |
| `312` | `trade protected escrow date` | [Restriction](resolved-item.html#restriction) |
| `314` | `keychain slot 0 highlight` | Souvenir charms |
| `321` | `keychain slot 0 sticker` | Sticker slabs |

Attributes `299`, `314` and `321` are also how the charm on a weapon is found, for [attachments](resolved-item.html#attachment). All of them are in [`schema.ts`](https://github.com/ByMykel/cs2-inventory-resolver/blob/main/src/schema.ts).

## Skin names {#names}

The data has the base name, like `AK-47 | Redline` or `★ Karambit | Fade`, and the rest comes from the item:

| Part | When | Example |
| --- | --- | --- |
| `StatTrak™` | Attribute `80` | `StatTrak™ AK-47 \| Redline` |
| `Souvenir` | Attribute `140` | `Souvenir AK-47 \| Redline` |
| `Genuine` | `quality` `1` | `Genuine P250 \| X-Ray` |
| Wear | `paint_index` and `paint_wear` | `AK-47 \| Redline (Field-Tested)` |

On knives and gloves, the prefix goes after the star: `★ StatTrak™ Karambit | Fade (Factory New)`. Knives without a skin have no wear. The tiers are on the [Wear](resolved-item.html#wear) page.

## Data updates {#updates}

The data is a copy of `inventory.json` from [CSGO-API](https://bymykel.github.io/CSGO-API/). A [workflow](https://github.com/ByMykel/cs2-inventory-resolver/blob/main/.github/workflows/update-inventory.yml) runs whenever CSGO-API is updated, and if the data changed, it runs the tests and publishes a new patch version. The [translated names](translations.html) come from the same place, in the same update.

Each one has a [release](https://github.com/ByMykel/cs2-inventory-resolver/releases) with the items that were added, removed or updated.
