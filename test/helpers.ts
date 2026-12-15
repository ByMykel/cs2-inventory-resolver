import type { RawItem, InventoryData, ItemEntry } from '../src/types.js';

type Attribute = NonNullable<RawItem['attribute']>[number];

export function attr(defIndex: number, value: number): Attribute {
  const value_bytes = Buffer.alloc(4);
  value_bytes.writeUInt32LE(value, 0);
  return { def_index: defIndex, value_bytes };
}

export function entry(name: string): ItemEntry {
  return { name, image: `https://img/${encodeURIComponent(name)}`, rarity: null, marketable: true };
}

export function emptyInventory(overrides: Partial<InventoryData> = {}): InventoryData {
  return {
    skins: {},
    crates: {},
    collectibles: {},
    stickers: {},
    graffiti: {},
    music_kits: {},
    keychains: {},
    highlights: {},
    agents: {},
    patches: {},
    keys: {},
    sticker_slabs: {},
    tools: {},
    pets: {},
    base_weapons: {},
    ...overrides,
  };
}
