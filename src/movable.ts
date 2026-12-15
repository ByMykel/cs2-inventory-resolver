import { DefIndex, Origin, Quality } from './schema.js';
import type { ItemEntity, RawItem, Restriction } from './types.js';

// Same rules as casemove.
export function isMovable(
  item: RawItem,
  result: { entity: ItemEntity; marketable: boolean; restriction: Restriction | null },
): boolean {
  if (result.restriction) return false;
  if (item.def_index === DefIndex.StorageUnit) return false;
  if (item.quality === Quality.Unusual) return true;

  switch (result.entity) {
    case 'weapon':
      return false;
    // Service medals, coins and the default pets.
    case 'collectible':
    case 'pet':
      return result.marketable;
    case 'music_kit':
      return item.origin !== Origin.TimedDrop;
    default:
      return true;
  }
}
