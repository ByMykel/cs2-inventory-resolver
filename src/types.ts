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
 * Why the item can't be moved into or out of a storage unit right now.
 * `null` in {@link ResolvedItem} doesn't mean tradable: medals and coins never are.
 */
export type Restriction = 'market_listed' | 'trade_protected';

export interface Rarity {
  id: string;
  name: string;
  /** Hex color, like `#d32ce6`. */
  color: string;
}

export interface ResolvedItem {
  /** The Steam Community Market name, like `StatTrak™ AK-47 | Redline (Field-Tested)`. */
  name: string;
  image: string;
  entity: ItemEntity;
  rarity: Rarity | null;
  /** Genuine skins are never marketable, whatever the data says. */
  marketable: boolean;
  restriction: Restriction | null;
  /** ISO 8601. Always `null` for `'market_listed'`: it stays until it sells. */
  restriction_expires: string | null;
}

/** The fields of the GC's `CSOEconItem` that the resolver reads. */
export interface RawItem {
  def_index: number;
  paint_index?: number;
  /** Only `1` (Genuine) and `3` (★) matter. StatTrak™ and Souvenir come from attributes. */
  quality?: number;
  paint_wear?: number;
  /** For pets, the breed color. */
  style?: number | null;
  stickers?: {sticker_id?: number}[];
  attribute?: {def_index: number; value_bytes?: Buffer}[];
}

export interface ItemEntry {
  name: string;
  image: string;
  rarity: Rarity | null;
  marketable: boolean;
}

/**
 * `data/inventory.json`. `skins` is keyed by `def_index`, then `paint_index`
 * (`"null"` for knives without a skin); everything else by a single id.
 */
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
