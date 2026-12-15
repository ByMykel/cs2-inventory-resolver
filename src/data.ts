import { createRequire } from 'node:module';
import { DEFAULT_LANGUAGE, isLanguage, LANGUAGES, type Language } from './languages.js';
import type { InventoryData, NameTable } from './types.js';

const require = createRequire(import.meta.url);

let inventory: InventoryData | undefined;
const names = new Map<Language, NameTable>();

export function loadInventory(): InventoryData {
  inventory ??= require('../data/inventory.json') as InventoryData;
  return inventory;
}

export function loadNames(language: Language): NameTable | undefined {
  if (!isLanguage(language)) {
    throw new Error(`Unsupported language "${language}". Supported: ${LANGUAGES.join(', ')}.`);
  }
  if (language === DEFAULT_LANGUAGE) return undefined;
  let table = names.get(language);
  if (!table) {
    table = require(`../data/names/${language}.json`) as NameTable;
    names.set(language, table);
  }
  return table;
}
