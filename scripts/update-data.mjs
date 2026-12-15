import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { DEFAULT_LANGUAGE, LANGUAGES } from '../src/languages.ts';

const API = 'https://raw.githubusercontent.com/ByMykel/CSGO-API/main/public/api';
const REQUIRED = ['skins', 'crates', 'stickers', 'keychains', 'agents'];

async function download(language, file) {
  const res = await fetch(`${API}/${language}/${file}`);
  if (!res.ok) throw new Error(`${language}/${file}: ${res.status}`);
  return res.json();
}

function pairInventory(en, translated, add) {
  if (!en || typeof en !== 'object') return;
  if (typeof en.name === 'string') {
    add(en.name, translated?.name);
    if (en.rarity) add(en.rarity.name, translated?.rarity?.name);
    return;
  }
  for (const key of Object.keys(en)) pairInventory(en[key], translated?.[key], add);
}

// Keyed by English name, not id: full skin names ("StatTrak™ … (Field-Tested)") only exist
// in skins_not_grouped, already in each language's word order.
export function buildNames({ inventory, translatedInventory, skins, translatedSkins }) {
  /** @type {Record<string, string>} */
  const names = {};
  const add = (english, translated) => {
    if (typeof translated !== 'string' || !translated || translated === english) return;
    if (names[english] === undefined) names[english] = translated;
    else if (names[english] !== translated) {
      console.warn(
        `Two translations for "${english}", keeping "${names[english]}" over "${translated}"`,
      );
    }
  };

  pairInventory(inventory, translatedInventory, add);
  const byId = new Map(translatedSkins.map(skin => [skin.id, skin]));
  for (const skin of skins) {
    const translated = byId.get(skin.id);
    add(skin.name, translated?.name);
    if (skin.wear) add(skin.wear.name, translated?.wear?.name);
  }
  return names;
}

async function main() {
  const [inventory, skins] = await Promise.all([
    download('en', 'inventory.json'),
    download('en', 'skins_not_grouped.json'),
  ]);
  const missing = REQUIRED.filter(key => !Object.keys(inventory[key] ?? {}).length);
  if (missing.length) throw new Error(`inventory.json is missing ${missing.join(', ')}`);

  await mkdir('data/names', { recursive: true });
  await writeFile('data/inventory.json', JSON.stringify(inventory) + '\n');

  for (const language of LANGUAGES.filter(language => language !== DEFAULT_LANGUAGE)) {
    const [translatedInventory, translatedSkins] = await Promise.all([
      download(language, 'inventory.json'),
      download(language, 'skins_not_grouped.json'),
    ]);
    const names = buildNames({ inventory, translatedInventory, skins, translatedSkins });
    await writeFile(`data/names/${language}.json`, JSON.stringify(names) + '\n');
    console.log(`${language}: ${Object.keys(names).length} names`);
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await main();
