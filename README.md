<div align="center">

# CS2 Inventory Resolver

Turn raw CS2 Game Coordinator items into names, images and rarities.

[Docs](https://bymykel.github.io/cs2-inventory-resolver/) · [API reference](https://bymykel.github.io/cs2-inventory-resolver/resolve-item.html) · [npm](https://www.npmjs.com/package/cs2-inventory-resolver) · [Report an issue](https://github.com/ByMykel/cs2-inventory-resolver/issues)

</div>

## Install

```
npm install cs2-inventory-resolver
```

## Resolve an item

Pass an item to `resolveItem`, as the Game Coordinator sends it:

```js
import { resolveItem } from 'cs2-inventory-resolver';

const item = resolveItem({ def_index: 7, paint_index: 282, paint_wear: 0.3 });
```

```json
{
  "name": "AK-47 | Redline (Field-Tested)",
  "display_name": "AK-47 | Redline (Field-Tested)",
  "image": "https://community.akamai.steamstatic.com/economy/image/...",
  "entity": "skin",
  "rarity": {
    "id": "rarity_legendary_weapon",
    "name": "Classified",
    "display_name": "Classified",
    "color": "#d32ce6"
  },
  "marketable": true,
  "stattrak": false,
  "souvenir": false,
  "wear": {
    "id": "SFUI_InvTooltip_Wear_Amount_2",
    "name": "Field-Tested",
    "display_name": "Field-Tested"
  },
  "movable": true,
  "restriction": null,
  "restriction_expires": null,
  "attachments": []
}
```

Skin names have StatTrak™, Souvenir, Genuine and the wear, like on the Steam Community Market. It also tells you if the item can go into a storage unit, and lists its stickers, patches and charm. If the item isn't in the data, you get `null`.

## Other languages

`name` is always English, because it's the Steam Community Market name. Pass a `language` to get `display_name` translated:

```js
resolveItem(item, { language: 'zh-CN' });
// { name: "StatTrak™ AK-47 | Redline (Field-Tested)", display_name: "AK-47（StatTrak™） | 红线 (久经沙场)", ... }
```

For now, only `zh-CN` (Simplified Chinese).

## Resolve an inventory

The package doesn't connect to Steam. To read an inventory, use [`steam-user`](https://github.com/DoctorMcKay/node-steam-user) and [`globaloffensive`](https://github.com/DoctorMcKay/node-globaloffensive), and pass their items as they are:

```js
cs2.on('connectedToGC', () => {
  for (const item of cs2.inventory) {
    console.log(resolveItem(item)?.name);
  }
});
```

## API

| Export                          | Kind         | What it is                             |
| ------------------------------- | ------------ | -------------------------------------- |
| `resolveItem(item, options?)`   | Function     | Turns a raw item into a `ResolvedItem` |
| `readAttribute(item, defIndex)` | Function     | Reads one attribute of a raw item      |
| `RawItem`                       | Type, input  | The item you pass                      |
| `ResolveOptions`                | Type, input  | The options you pass: `{ language? }`  |
| `Language`                      | Type, input  | `"en"` or `"zh-CN"`                    |
| `ResolvedItem`                  | Type, output | What you get back                      |
| `Attachment`                    | Type, output | A sticker, patch or charm on the item  |
| `ItemEntity`                    | Type, output | What kind of item it is, like `"skin"` |
| `Rarity`                        | Type, output | The rarity, with its color             |
| `Restriction`                   | Type, output | What is blocking the item              |
| `Wear`                          | Type, output | Like `"Field-Tested"`                  |

Types only exist in TypeScript. Every field is explained in the [API reference](https://bymykel.github.io/cs2-inventory-resolver/resolve-item.html).

## Item data

Names (in every supported language), images, rarities and marketability come from [CSGO-API](https://github.com/ByMykel/CSGO-API) and ship with the package, so there are no network calls. The data is updated whenever CSGO-API is, and each change is published as a new patch version, so `npm update` gets you the new items.

## License

[MIT](LICENSE). Not affiliated with Valve. Counter-Strike is a trademark of Valve Corporation. All game content, including names, images and data, belongs to Valve or its respective owners.
