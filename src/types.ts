/** Possible CS2 item entity types returned by {@link resolveItem}. */
export type ItemEntity =
  | 'skin'
  | 'weapon'
  | 'music_kit'
  | 'highlight'
  | 'keychain'
  | 'pet'
  | 'graffiti'
  | 'crate'
  | 'key'
  | 'collectible'
  | 'agent'
  | 'tool'
  | 'patch'
  | 'sticker'
  | 'sticker_slab';

/**
 * What currently blocks a specific item instance, derived from attribute 312
 * (`trade_protected_escrow_date`).
 *
 * - `'market_listed'` — listed on the Steam Community Market and kept in the
 *   inventory until it sells (escrow date is `0`).
 * - `'trade_protected'` — under a trade-protection / escrow hold (escrow date is a
 *   future timestamp).
 *
 * Restricted items cannot be moved into or out of a storage unit.
 */
export type Restriction = 'market_listed' | 'trade_protected';

/** The resolved information for a CS2 inventory item. */
export interface ResolvedItemData {
  /** The human-readable item name (e.g. `"AK-47 | Redline"`). */
  name: string;
  /** URL to the item's image. */
  image: string;
  /** The resolved item entity type. */
  entity: ItemEntity;
  /** The item's rarity, or `null` if the item has no rarity. */
  rarity: {id: string; name: string; color: string} | null;
  /** Whether the item is marketable on the Steam Community Market. */
  marketable: boolean;
  /**
   * What currently blocks this item instance, or `null`. See {@link Restriction}.
   * `null` does not mean the item can be traded: medals and coins never can.
   */
  restriction: Restriction | null;
  /**
   * When the restriction expires, as an ISO 8601 string, or `null`.
   * Always `null` for `'market_listed'` (held until sold).
   */
  restriction_expires: string | null;
}

/**
 * Raw GC (Game Coordinator) item input accepted by {@link resolveItem}.
 *
 * This mirrors the relevant fields from the CS2 GC protobuf `CSOEconItem` message.
 */
export interface GcItemInput {
  /** The item definition index from the GC protobuf message. */
  def_index: number;
  /** The paint/skin index. Non-zero for weapon skins. */
  paint_index?: number;
  /**
   * The item quality. Only `1` (Genuine) and `3` (★ knife/glove) affect resolution;
   * StatTrak™ and Souvenir are detected from attributes 80 and 140, not from this field.
   */
  quality?: number;
  /** The paint wear float (0.0–1.0). Present only for skins. */
  paint_wear?: number;
  /** The item style. For pets it is the breed color (e.g. `9` = Polish Pink). */
  style?: number | null;
  /** Sticker slots array. Also used for graffiti and sticker/patch items via `sticker_id`. */
  stickers?: {sticker_id?: number}[];
  /**
   * Raw attribute array from the GC message.
   *
   * Used to extract `music_index` (def_index 166), `graffiti_tint` (def_index 233),
   * `keychain_index` (def_index 299), `pet_id` (def_index 296),
   * `highlight_index` (def_index 314),
   * `sticker_slab_index` (def_index 321), and the
   * `trade_protected_escrow_date` (def_index 312) via {@link getAttributeUint32}.
   */
  attribute?: {def_index: number; value_bytes?: Buffer}[];
}

/** A single entry in the inventory lookup tables. */
export interface ItemEntry {
  name: string;
  image: string;
  rarity: {id: string; name: string; color: string} | null;
  marketable: boolean;
}

/** The full shape of inventory.json from the API. */
export interface InventoryData {
  skins: Record<string, Record<string, ItemEntry>>;
  crates: Record<string, ItemEntry>;
  collectibles: Record<string, ItemEntry>;
  stickers: Record<string, ItemEntry>;
  graffiti: Record<string, ItemEntry>;
  music_kits: Record<string, ItemEntry>;
  keychains: Record<string, ItemEntry>;
  highlights: Record<string, ItemEntry>;
  agents: Record<string, ItemEntry>;
  patches: Record<string, ItemEntry>;
  keys: Record<string, ItemEntry>;
  sticker_slabs: Record<string, ItemEntry>;
  tools: Record<string, ItemEntry>;
  pets: Record<string, ItemEntry>;
  base_weapons: Record<string, ItemEntry>;
}
