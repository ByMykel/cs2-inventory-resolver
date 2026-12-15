import { readAttribute } from './attributes.js';
import type {
  RawItem,
  InventoryData as Inventory,
  ItemEntry as Entry,
  ResolvedItem,
} from './types.js';

export { resolveItem } from './resolve.js';
export { readAttribute };

export type { RawItem, ResolveOptions, Language } from './types.js';

export type { Attachment, ItemEntity, Rarity, ResolvedItem, Restriction, Wear } from './types.js';

// Remove in the next breaking release.

/** @deprecated Renamed to {@link readAttribute}. */
export const getAttributeUint32 = readAttribute;
/** @deprecated Renamed to {@link RawItem}. */
export type GcItemInput = RawItem;
/** @deprecated Renamed to {@link ResolvedItem}. */
export type ResolvedItemData = ResolvedItem;
/** @deprecated Internal, will stop being exported. */
export type ItemEntry = Entry;
/** @deprecated Internal, will stop being exported. */
export type InventoryData = Inventory;
