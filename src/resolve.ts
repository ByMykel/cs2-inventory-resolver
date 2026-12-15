import {loadInventory} from './data.js';
import {findMatch} from './matchers.js';
import {decorateSkinName} from './naming.js';
import {resolveRestriction} from './restriction.js';
import {Quality} from './schema.js';
import type {RawItem, InventoryData, ResolvedItem} from './types.js';

/**
 * Resolve an item as the Game Coordinator sends it. Returns `null` if the item
 * isn't in the bundled data, usually because it's newer than the package.
 *
 * @example
 * resolveItem({ def_index: 7, paint_index: 282, paint_wear: 0.3 });
 * // { name: "AK-47 | Redline (Field-Tested)", entity: "skin", ... }
 */
export function resolveItem(item: RawItem): ResolvedItem | null {
  return resolveWith(item, loadInventory());
}

export function resolveWith(item: RawItem, data: InventoryData): ResolvedItem | null {
  const found = findMatch(item, data);
  if (!found) return null;

  const {entry, entity} = found;
  const isSkin = entity === 'skin';
  const isGenuine = isSkin && item.quality === Quality.Genuine;

  return {
    name: isSkin ? decorateSkinName(entry.name, item) : entry.name,
    image: entry.image,
    entity,
    rarity: entry.rarity,
    marketable: entry.marketable && !isGenuine,
    ...resolveRestriction(item),
  };
}
