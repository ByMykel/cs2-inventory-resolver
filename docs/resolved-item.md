---
title: ResolvedItem
description: What resolveItem returns, and the types inside it.
---

## Type {#type}

```ts TypeScript
interface ResolvedItem {
    name: string;
    display_name: string;
    image: string;
    entity: ItemEntity;
    rarity: Rarity | null;
    marketable: boolean;
    stattrak: boolean;
    souvenir: boolean;
    wear: Wear | null;
    movable: boolean;
    restriction: Restriction | null;
    restriction_expires: string | null;
    attachments: Attachment[];
}
```

## Fields {#fields}

| Field | Description |
| --- | --- |
| `name` | The Steam Community Market name, in English, like `StatTrak™ AK-47 \| Redline (Field-Tested)`. |
| `display_name` | `name` in the language you asked for. See [Translations](translations.html). |
| `image` | The image URL. |
| `entity` | What kind of item it is. See [ItemEntity](#item-entity). |
| `rarity` | See [Rarity](#rarity). `null` for items without one, like keys. |
| `marketable` | If it can be sold on the Steam Community Market. Genuine skins can't. |
| `stattrak` | StatTrak™ skins, knives and music kits. |
| `souvenir` | Souvenir skins. |
| `wear` | See [Wear](#wear). `null` for items without a skin. |
| `movable` | If it can go into a storage unit now. See [Storage units](storage-units.html). |
| `restriction` | What is blocking the item. See [Restriction](#restriction). |
| `restriction_expires` | When the restriction ends, as an ISO 8601 date. |
| `attachments` | The stickers or patches on the item, and its charm. See [Attachment](#attachment). |

## Example {#example}

An AK-47 | Redline with a sticker and a charm. In Chinese, only the `display_name` fields change:

:::tabs Example
```json English
{
    "name": "AK-47 | Redline (Field-Tested)",
    "display_name": "AK-47 | Redline (Field-Tested)",
    "image": "https://community.akamai.steamstatic.com/economy/image/...",
    "entity": "skin",
    "rarity": { "id": "rarity_legendary_weapon", "name": "Classified", "color": "#d32ce6", "display_name": "Classified" },
    "marketable": true,
    "stattrak": false,
    "souvenir": false,
    "wear": { "id": "SFUI_InvTooltip_Wear_Amount_2", "name": "Field-Tested", "display_name": "Field-Tested" },
    "movable": true,
    "restriction": null,
    "restriction_expires": null,
    "attachments": [
        {
            "entity": "sticker",
            "slot": 0,
            "id": 6981,
            "name": "Sticker | NEKiZ | Paris 2023",
            "display_name": "Sticker | NEKiZ | Paris 2023",
            "image": "https://community.akamai.steamstatic.com/economy/image/...",
            "rarity": { "id": "rarity_rare", "name": "High Grade", "color": "#4b69ff", "display_name": "High Grade" },
            "marketable": true
        },
        {
            "entity": "keychain",
            "slot": 0,
            "id": 17,
            "name": "Charm | Baby's AK",
            "display_name": "Charm | Baby's AK",
            "image": "https://community.akamai.steamstatic.com/economy/image/...",
            "rarity": { "id": "rarity_rare", "name": "High Grade", "color": "#4b69ff", "display_name": "High Grade" },
            "marketable": true
        }
    ]
}
```
```json Chinese (zh-CN)
{
    "name": "AK-47 | Redline (Field-Tested)",
    "display_name": "AK-47 | 红线 (久经沙场)",
    "image": "https://community.akamai.steamstatic.com/economy/image/...",
    "entity": "skin",
    "rarity": { "id": "rarity_legendary_weapon", "name": "Classified", "color": "#d32ce6", "display_name": "保密级" },
    "marketable": true,
    "stattrak": false,
    "souvenir": false,
    "wear": { "id": "SFUI_InvTooltip_Wear_Amount_2", "name": "Field-Tested", "display_name": "久经沙场" },
    "movable": true,
    "restriction": null,
    "restriction_expires": null,
    "attachments": [
        {
            "entity": "sticker",
            "slot": 0,
            "id": 6981,
            "name": "Sticker | NEKiZ | Paris 2023",
            "display_name": "印花 | NEKiZ | 2023年巴黎锦标赛",
            "image": "https://community.akamai.steamstatic.com/economy/image/...",
            "rarity": { "id": "rarity_rare", "name": "High Grade", "color": "#4b69ff", "display_name": "高级" },
            "marketable": true
        },
        {
            "entity": "keychain",
            "slot": 0,
            "id": 17,
            "name": "Charm | Baby's AK",
            "display_name": "挂件 | 宝宝AK",
            "image": "https://community.akamai.steamstatic.com/economy/image/...",
            "rarity": { "id": "rarity_rare", "name": "High Grade", "color": "#4b69ff", "display_name": "高级" },
            "marketable": true
        }
    ]
}
```
:::

## ItemEntity {#item-entity}

The value of `entity`.

| Value | Items | Example |
| --- | --- | --- |
| `"skin"` | Weapon skins, knives and gloves, and knives without a skin | ★ StatTrak™ Karambit \| Fade (Factory New) |
| `"weapon"` | Weapons without a skin, like a default MAC-10 with a sticker | MAC-10 |
| `"sticker"` | Stickers | Sticker \| rain \| Rio 2022 |
| `"sticker_slab"` | Sticker slabs | Sticker Slab \| rain \| Rio 2022 |
| `"patch"` | Patches | Patch \| Crazy Banana |
| `"graffiti"` | Sealed graffiti | Sealed Graffiti \| X-Axes (Brick Red) |
| `"keychain"` | Charms | Charm \| Lil' Ava |
| `"highlight"` | Souvenir charms | Souvenir Charm \| Austin 2025 Highlight \| chopper Double Kill |
| `"music_kit"` | Music kits | StatTrak™ Music Kit \| Daniel Sadowski, Crimson Assault |
| `"agent"` | Agents | Bloody Darryl The Strapped \| The Professionals |
| `"crate"` | Cases, capsules and souvenir packages | Gift Package |
| `"key"` | Case keys | CS:GO Case Key |
| `"collectible"` | Coins, pins, medals and trophies | 5 Year Veteran Coin |
| `"tool"` | Name tags, storage units and other tools | Name Tag |
| `"pet"` | Pets | Pet Chicken \| Polish (Pink) |

## Rarity {#rarity}

```ts TypeScript
interface Rarity {
    id: string;            // "rarity_legendary_weapon"
    name: string;          // "Classified", always English
    display_name: string;  // "保密级" in Chinese
    color: string;         // "#d32ce6"
}
```

The same tier has a different name for skins, agents and everything else:

| id | name | color | Items |
| --- | --- | --- | --- |
| `rarity_common_weapon` | Consumer Grade | `#b0c3d9` | Skins |
| `rarity_uncommon_weapon` | Industrial Grade | `#5e98d9` | Skins |
| `rarity_rare_weapon` | Mil-Spec Grade | `#4b69ff` | Skins |
| `rarity_mythical_weapon` | Restricted | `#8847ff` | Skins |
| `rarity_legendary_weapon` | Classified | `#d32ce6` | Skins |
| `rarity_ancient_weapon` | Covert | `#eb4b4b` | Skins |
| `rarity_contraband_weapon` | Contraband | `#e4ae39` | Skins |
| `rarity_default_weapon` | Stock | `#ded6cc` | Weapons without a skin |
| `rarity_rare_character` | Distinguished | `#4b69ff` | Agents |
| `rarity_mythical_character` | Exceptional | `#8847ff` | Agents |
| `rarity_legendary_character` | Superior | `#d32ce6` | Agents |
| `rarity_ancient_character` | Master | `#eb4b4b` | Agents |
| `rarity_default` | Default | `#ded6cc` | Stickers |
| `rarity_common` | Base Grade | `#b0c3d9` | Cases, coins and graffiti |
| `rarity_common_highlight` | Highlight Base Grade | `#ffd7aa` | Souvenir highlight packages |
| `rarity_rare` | High Grade | `#4b69ff` | Stickers, charms, music kits and more |
| `rarity_mythical` | Remarkable | `#8847ff` | Stickers, charms, patches and more |
| `rarity_legendary` | Exotic | `#d32ce6` | Stickers, charms, patches and more |
| `rarity_ancient` | Extraordinary | `#eb4b4b` | Gloves, stickers, charms and more |
| `rarity_contraband` | Contraband | `#e4ae39` | Stickers |

## Wear {#wear}

```ts TypeScript
interface Wear {
    id: string;            // "SFUI_InvTooltip_Wear_Amount_2"
    name: string;          // "Field-Tested", always English
    display_name: string;  // "久经沙场" in Chinese
}
```

The value of `wear`, from `paint_wear`. Its English name is also the end of the skin's name. The ids are the game's, the same as in [CSGO-API](https://bymykel.github.io/CSGO-API/).

| id | name | paint_wear |
| --- | --- | --- |
| `SFUI_InvTooltip_Wear_Amount_0` | Factory New | 0 – 0.07 |
| `SFUI_InvTooltip_Wear_Amount_1` | Minimal Wear | 0.07 – 0.15 |
| `SFUI_InvTooltip_Wear_Amount_2` | Field-Tested | 0.15 – 0.38 |
| `SFUI_InvTooltip_Wear_Amount_3` | Well-Worn | 0.38 – 0.45 |
| `SFUI_InvTooltip_Wear_Amount_4` | Battle-Scarred | 0.45 – 1 |

The upper bound is part of the tier: `0.07` is Factory New. Items without a skin, including knives without one, have `null`.

## Restriction {#restriction}

The value of `restriction`, from attribute `312`. Restricted items can't go into a storage unit.

| Value | Meaning | restriction_expires |
| --- | --- | --- |
| `"market_listed"` | Listed on the Steam Community Market. It stays in the inventory until it sells. | `null` |
| `"trade_protected"` | On trade protection. | ISO 8601 date |

`null` means nothing is blocking the item. It doesn't mean it can be traded: medals and coins never can.

## Attachment {#attachment}

```ts TypeScript
interface Attachment {
    entity: "sticker" | "patch" | "keychain" | "highlight" | "sticker_slab";
    slot: number;
    id: number;
    name: string | null;
    display_name: string | null;
    image: string | null;
    rarity: Rarity | null;
    marketable: boolean;
}
```

- Only skins, weapons and agents have attachments. Agents have patches, weapons have stickers.
- The stickers come first, in the order of the `stickers` array, then the charm (`keychain`, `highlight` or `sticker_slab`) with `slot` `0`.
- Ids that aren't in the bundled data yet are kept, with `name`, `image` and `rarity` as `null`, so the number of stickers is always right.

## Old name {#renamed}

Before 0.6.0 it was called `ResolvedItemData`. The old name still works, but it's deprecated and will be removed in the next breaking release.
