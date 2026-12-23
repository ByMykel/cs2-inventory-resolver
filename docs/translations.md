---
title: Translations
description: Show item names in another language.
---

## Pass a language {#language}

Pass `language` to [`resolveItem()`](resolve-item.html), and `display_name` comes back translated:

```js JavaScript
const item = resolveItem(raw, { language: "zh-CN" });

item.name;         // "StatTrak™ AK-47 | Redline (Field-Tested)"
item.display_name; // "AK-47（StatTrak™） | 红线 (久经沙场)"
```

`name` stays in English, because it's the Steam Community Market name: use it for prices and market links. Show `display_name` to people. The rarity, the wear and the stickers and charms in `attachments` get a `display_name` too.

## Supported languages {#supported}

| Value | Language | Example |
| --- | --- | --- |
| `"en"` | English, the default | `StatTrak™ AK-47 \| Redline (Field-Tested)` |
| `"zh-CN"` | Simplified Chinese | `AK-47（StatTrak™） \| 红线 (久经沙场)` |

Any other value throws an error.

## Where the names come from {#source}

From [CSGO-API](https://bymykel.github.io/CSGO-API/), which takes them from the game's own language files. Full skin names come already built, so StatTrak™, Souvenir and the wear are in the right place for each language.

Each language is a few MB, and it's only loaded the first time you ask for it. If an item has no translation, `display_name` is the English name.
