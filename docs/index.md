---
title: Getting started
description: Turn raw CS2 Game Coordinator items into names, images and rarities.
---

## Install {#install}

:::tabs Install
```sh npm
npm install cs2-inventory-resolver
```
```sh pnpm
pnpm add cs2-inventory-resolver
```
```sh yarn
yarn add cs2-inventory-resolver
```
```sh bun
bun add cs2-inventory-resolver
```
:::

## Resolve an item {#resolve}

Pass an item to [`resolveItem()`](resolve-item.html), as the Game Coordinator sends it:

:::tabs Resolve an item
```js ESM
import { resolveItem } from "cs2-inventory-resolver";

const item = resolveItem({ def_index: 7, paint_index: 282, paint_wear: 0.3 });
```
```js CommonJS
const { resolveItem } = require("cs2-inventory-resolver");

const item = resolveItem({ def_index: 7, paint_index: 282, paint_wear: 0.3 });
```
:::

```json Result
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
    "attachments": []
}
```

Every field is explained in [`ResolvedItem`](resolved-item.html). If the item isn't in the data, you get `null`.

## Resolve an inventory {#inventory}

The package doesn't connect to Steam. To read an inventory, use [`steam-user`](https://github.com/DoctorMcKay/node-steam-user) and [`globaloffensive`](https://github.com/DoctorMcKay/node-globaloffensive), and pass their items as they are:

```js JavaScript
import SteamUser from "steam-user";
import GlobalOffensive from "globaloffensive";
import { resolveItem } from "cs2-inventory-resolver";

const user = new SteamUser();
const cs2 = new GlobalOffensive(user);

user.on("loggedOn", () => user.gamesPlayed([730]));

cs2.on("connectedToGC", () => {
    for (const item of cs2.inventory) {
        console.log(resolveItem(item)?.name);
    }
});

user.logOn({ refreshToken: "..." });
```

## Item data {#data}

Names, images, rarities and marketability come from [CSGO-API](https://bymykel.github.io/CSGO-API/) and ship with the package, so there are no network calls. The data is updated whenever CSGO-API is, and each change is published as a new patch version, so `npm update` gets you the new items. [How it works](how-it-works.html#updates) explains the process.

## Working with LLMs {#llms}

Everything in these docs is also in [llms.txt](llms.txt), so you can give it to your agent.
