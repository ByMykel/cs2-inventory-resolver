import { resolveAttachments } from './attachments.js';
import { loadInventory, loadNames } from './data.js';
import { DEFAULT_LANGUAGE } from './languages.js';
import { findMatch } from './matchers.js';
import { isMovable } from './movable.js';
import {
  decorateSkinName,
  getWear,
  isSouvenir,
  isStatTrak,
  localizeRarity,
  translate,
} from './naming.js';
import { resolveRestriction } from './restriction.js';
import { Quality } from './schema.js';
import type { InventoryData, NameTable, RawItem, ResolvedItem, ResolveOptions } from './types.js';

/** Returns `null` if the item isn't in the bundled data, usually because it's newer than the package. */
export function resolveItem(
  item: RawItem,
  { language = DEFAULT_LANGUAGE }: ResolveOptions = {},
): ResolvedItem | null {
  return resolveWith(item, loadInventory(), loadNames(language));
}

export function resolveWith(
  item: RawItem,
  data: InventoryData,
  names?: NameTable,
): ResolvedItem | null {
  const found = findMatch(item, data);
  if (!found) return null;

  const { entry, entity } = found;
  const isSkin = entity === 'skin';
  const marketable = entry.marketable && !(isSkin && item.quality === Quality.Genuine);
  const restriction = resolveRestriction(item);

  const name = isSkin ? decorateSkinName(entry.name, item) : entry.name;

  return {
    name,
    display_name: translate(name, names),
    image: entry.image,
    entity,
    rarity: localizeRarity(entry.rarity, names),
    marketable,
    stattrak: isStatTrak(item),
    souvenir: isSouvenir(item),
    wear: getWear(item, names),
    movable: isMovable(item, { entity, marketable, restriction: restriction.restriction }),
    ...restriction,
    attachments: resolveAttachments(item, entity, data, names),
  };
}
