import { hasAttribute, readAttribute } from './attributes.js';
import { Attribute, DefIndex } from './schema.js';
import type { RawItem, InventoryData, ItemEntity, ItemEntry } from './types.js';

export interface Match {
  entry: ItemEntry;
  entity: ItemEntity;
}

export type Matcher = (item: RawItem, data: InventoryData) => Match | undefined;

type FlatTable = Exclude<keyof InventoryData, 'skins'>;

// The GC sends 0 for "no paint" / "no id".
const isSet = (value: number | undefined): value is number => value !== undefined && value > 0;

const match = (entry: ItemEntry | undefined, entity: ItemEntity): Match | undefined =>
  entry && { entry, entity };

const byDefIndex =
  (table: FlatTable, entity: ItemEntity): Matcher =>
  (item, data) =>
    match(data[table][String(item.def_index)], entity);

const byAttribute =
  (attribute: number, table: FlatTable, entity: ItemEntity): Matcher =>
  (item, data) => {
    const id = readAttribute(item, attribute);
    return isSet(id) ? match(data[table][String(id)], entity) : undefined;
  };

// Stickers, patches and slabs share ids, so the def_index picks the table.
const byStickerId =
  (defIndex: number, table: FlatTable, entity: ItemEntity): Matcher =>
  (item, data) => {
    const stickerId = item.stickers?.[0]?.sticker_id;
    if (item.def_index !== defIndex || !stickerId) return undefined;
    return match(data[table][String(stickerId)], entity);
  };

const paintedSkin: Matcher = (item, data) => {
  if (!isSet(item.paint_index)) return undefined;
  return match(data.skins[String(item.def_index)]?.[String(item.paint_index)], 'skin');
};

const vanillaKnife: Matcher = (item, data) => {
  if (isSet(item.paint_index)) return undefined;
  return match(data.skins[String(item.def_index)]?.['null'], 'skin');
};

const stockWeapon: Matcher = (item, data) => {
  if (isSet(item.paint_index)) return undefined;
  return match(data.base_weapons[String(item.def_index)], 'weapon');
};

// StatTrak™ kits are stored as `<id>_st`, and some kits only exist as StatTrak™.
const musicKit: Matcher = (item, data) => {
  const id = readAttribute(item, Attribute.MusicIndex);
  if (!isSet(id)) return undefined;
  const statTrak = hasAttribute(item, Attribute.StatTrak) ? data.music_kits[`${id}_st`] : undefined;
  return match(statTrak ?? data.music_kits[String(id)], 'music_kit');
};

// Pets with a breed color are stored as `<pet id>_<style>`; the egg and chick only by pet id.
const pet: Matcher = (item, data) => {
  const id = readAttribute(item, Attribute.PetId);
  if (item.def_index !== DefIndex.Pet || !isSet(id)) return undefined;
  const styled = item.style != null ? data.pets[`${id}_${item.style}`] : undefined;
  return match(styled ?? data.pets[String(id)], 'pet');
};

// Single-color graffiti are stored without the tint.
const graffiti: Matcher = (item, data) => {
  const tint = readAttribute(item, Attribute.GraffitiTint);
  const stickerId = item.stickers?.[0]?.sticker_id;
  if (tint === undefined || !stickerId) return undefined;
  return match(
    data.graffiti[`${stickerId}_${tint}`] ?? data.graffiti[String(stickerId)],
    'graffiti',
  );
};

/**
 * The first match wins. Where ids overlap:
 * - Weapons come first: a weapon with a sticker or a charm also has their ids.
 * - Sticker slabs come before keychains: slabs also have attribute 299.
 */
export const MATCHERS: readonly Matcher[] = [
  paintedSkin,
  vanillaKnife,
  stockWeapon,
  musicKit,
  byAttribute(Attribute.HighlightIndex, 'highlights', 'highlight'),
  byAttribute(Attribute.StickerSlabIndex, 'sticker_slabs', 'sticker_slab'),
  byAttribute(Attribute.KeychainIndex, 'keychains', 'keychain'),
  pet,
  graffiti,
  byDefIndex('keys', 'key'),
  byDefIndex('crates', 'crate'),
  byDefIndex('collectibles', 'collectible'),
  byDefIndex('agents', 'agent'),
  byDefIndex('tools', 'tool'),
  byStickerId(DefIndex.StickerSlab, 'sticker_slabs', 'sticker_slab'),
  byStickerId(DefIndex.Patch, 'patches', 'patch'),
  byStickerId(DefIndex.Sticker, 'stickers', 'sticker'),
];

export function findMatch(item: RawItem, data: InventoryData): Match | undefined {
  for (const matcher of MATCHERS) {
    const found = matcher(item, data);
    if (found) return found;
  }
  return undefined;
}
