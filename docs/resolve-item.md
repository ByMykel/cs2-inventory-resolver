---
title: resolveItem()
description: Turn an item from the Game Coordinator into its name, image, rarity and more.
---

## Type {#type}

```ts TypeScript
function resolveItem(item: RawItem, options?: ResolveOptions): ResolvedItem | null

interface ResolveOptions {
    language?: "en" | "zh-CN";  // default "en"
}
```

## Details {#details}

- `item` is a [`RawItem`](raw-item.html): an item as the Game Coordinator sends it, like the ones in `globaloffensive`'s `inventory`. It isn't changed.
- `options.language` sets the language of `display_name`. See [Translations](translations.html).
- Returns a [`ResolvedItem`](resolved-item.html), or `null` if the item isn't in the bundled data. That's usually an item newer than your version of the package, so keep a fallback, like the `def_index`, until you update.
- Throws if `language` isn't a supported language.

## Examples {#examples}

:::tabs Examples
```js Skin
resolveItem({ def_index: 7, paint_index: 282, paint_wear: 0.3 });
// { name: "AK-47 | Redline (Field-Tested)", entity: "skin", ... }
```
```js StatTrak™ knife
resolveItem({
    def_index: 507,
    paint_index: 38,
    quality: 3,
    paint_wear: 0.01,
    attribute: [{ def_index: 80, value_bytes: Buffer.from([0, 0, 0, 0]) }],
});
// { name: "★ StatTrak™ Karambit | Fade (Factory New)", stattrak: true, ... }
```
```js Sticker
resolveItem({ def_index: 1209, stickers: [{ sticker_id: 6110 }] });
// { name: "Sticker | rain | Rio 2022", entity: "sticker", ... }
```
```js Charm
resolveItem({ def_index: 1355, attribute: [{ def_index: 299, value_bytes: Buffer.from([1, 0, 0, 0]) }] });
// { name: "Charm | Lil' Ava", entity: "keychain", ... }
```
```js In Chinese
resolveItem({ def_index: 7, paint_index: 282, paint_wear: 0.3 }, { language: "zh-CN" });
// { name: "AK-47 | Redline (Field-Tested)", display_name: "AK-47 | 红线 (久经沙场)", ... }
```
```js Unknown
resolveItem({ def_index: 999999 });
// null
```
:::

[How it works](how-it-works.html#order) explains how each kind of item is found.
