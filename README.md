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
import { resolveItem } from "cs2-inventory-resolver";

const item = resolveItem({ def_index: 7, paint_index: 282, paint_wear: 0.3 });
```

```json
{
    "name": "AK-47 | Redline (Field-Tested)",
    "image": "https://community.akamai.steamstatic.com/economy/image/...",
    "entity": "skin",
    "rarity": { "id": "rarity_legendary_weapon", "name": "Classified", "color": "#d32ce6" },
    "marketable": true,
    "restriction": null,
    "restriction_expires": null
}
```

Skin names have StatTrak™, Souvenir, Genuine and the wear, like on the Steam Community Market. If the item isn't in the data, you get `null`.

## Resolve an inventory

The package doesn't connect to Steam. To read an inventory, use [`steam-user`](https://github.com/DoctorMcKay/node-steam-user) and [`globaloffensive`](https://github.com/DoctorMcKay/node-globaloffensive), and pass their items as they are:

```js
cs2.on("connectedToGC", () => {
    for (const item of cs2.inventory) {
        console.log(resolveItem(item)?.name);
    }
});
```

## Item data

Names, images, rarities and marketability come from [CSGO-API](https://github.com/ByMykel/CSGO-API) and ship with the package, so there are no network calls. The data is checked every day, and each change is published as a new patch version, so `npm update` gets you the new items.

## Development

```
npm test            # vitest
npm run typecheck   # tsc over src/ and test/
npm run build       # compiles src/ to dist/
```

| Path | What's there |
|------|--------------|
| `src/resolve.ts` | `resolveItem`: finds the match and builds the result |
| `src/matchers.ts` | One matcher per kind of item, and the resolution order |
| `src/naming.ts` | StatTrak™, Souvenir, Genuine and wear in skin names |
| `src/restriction.ts` | Market listings and trade protection, from attribute 312 |
| `src/attributes.ts` | Reading raw attributes |
| `src/schema.ts` | Every attribute, `def_index` and quality the resolver uses |
| `src/data.ts` | Loads `data/inventory.json` |
| `test/` | Unit tests with small fixtures, and checks against the real data |
| `docs/` | The docs site |

## License

[MIT](LICENSE). Not affiliated with Valve. Counter-Strike and all item names and images belong to Valve Corporation.
