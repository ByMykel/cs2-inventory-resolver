import {createRequire} from 'node:module';
import type {InventoryData} from './types.js';

const require = createRequire(import.meta.url);

let inventory: InventoryData | undefined;

// Loaded on first use: it's 11 MB.
export function loadInventory(): InventoryData {
  inventory ??= require('../data/inventory.json') as InventoryData;
  return inventory;
}
