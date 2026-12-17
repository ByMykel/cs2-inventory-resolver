import { execFileSync } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { DEFAULT_LANGUAGE, LANGUAGES } from '../src/languages.ts';

const REPO = 'ByMykel/CSGO-API';
const REQUIRED = ['skins', 'crates', 'stickers', 'keychains', 'agents'];

// Branch URLs are cached for 5 minutes, so right after a push they still serve the old data.
function latestCommit() {
  const output = execFileSync(
    'git',
    ['ls-remote', `https://github.com/${REPO}.git`, 'refs/heads/main'],
    { encoding: 'utf8' },
  );
  const [sha] = output.split('\t');
  if (!sha) throw new Error(`${REPO}: main branch not found`);
  return sha;
}

async function download(commit, language, file) {
  const res = await fetch(
    `https://raw.githubusercontent.com/${REPO}/${commit}/public/api/${language}/${file}`,
  );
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
  const commit = latestCommit();
  const [inventory, skins] = await Promise.all([
    download(commit, 'en', 'inventory.json'),
    download(commit, 'en', 'skins_not_grouped.json'),
  ]);
  const missing = REQUIRED.filter(key => !Object.keys(inventory[key] ?? {}).length);
  if (missing.length) throw new Error(`inventory.json is missing ${missing.join(', ')}`);

  await mkdir('data/names', { recursive: true });
  await writeFile('data/inventory.json', JSON.stringify(inventory) + '\n');

  for (const language of LANGUAGES.filter(language => language !== DEFAULT_LANGUAGE)) {
    const [translatedInventory, translatedSkins] = await Promise.all([
      download(commit, language, 'inventory.json'),
      download(commit, language, 'skins_not_grouped.json'),
    ]);
    const names = buildNames({ inventory, translatedInventory, skins, translatedSkins });
    await writeFile(`data/names/${language}.json`, JSON.stringify(names) + '\n');
    console.log(`${language}: ${Object.keys(names).length} names`);
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await main();
