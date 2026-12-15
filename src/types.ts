import type { Language } from './languages.js';

export type { Language };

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
  /** `name` in the requested language. */
  display_name: string;
  color: string;
}

export interface ResolveOptions {
  /** The language of `display_name`. `name` is always English. */
  language?: Language;
}

export interface Wear {
  /** The game's id, like `SFUI_InvTooltip_Wear_Amount_2`. */
  id: string;
  name: 'Factory New' | 'Minimal Wear' | 'Field-Tested' | 'Well-Worn' | 'Battle-Scarred';
  /** `name` in the requested language. */
  display_name: string;
}

export interface Attachment {
  entity: Extract<ItemEntity, 'sticker' | 'patch' | 'keychain' | 'highlight' | 'sticker_slab'>;
  /** Sticker slot, or `0` for the charm. */
  slot: number;
  id: number;
  /** `null` when the id isn't in the bundled data. */
  name: string | null;
  display_name: string | null;
  image: string | null;
  rarity: Rarity | null;
  marketable: boolean;
}

export interface ResolvedItem {
  /** The Steam Community Market name, like `StatTrak™ AK-47 | Redline (Field-Tested)`. */
  name: string;
  /** `name` in the requested language, or in English if there's no translation. */
  display_name: string;
  image: string;
  entity: ItemEntity;
  rarity: Rarity | null;
  /** Genuine skins are never marketable, whatever the data says. */
  marketable: boolean;
  stattrak: boolean;
  souvenir: boolean;
  /** `null` for items without a skin, including knives without one. */
  wear: Wear | null;
  /** If it can be moved into or out of a storage unit. */
  movable: boolean;
  restriction: Restriction | null;
  /** ISO 8601. Always `null` for `'market_listed'`: it stays until it sells. */
  restriction_expires: string | null;
  /** Stickers by slot, then the charm. */
  attachments: Attachment[];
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
  /** Default music kits have origin `0`. */
  origin?: number;
  stickers?: { sticker_id?: number; slot?: number }[];
  attribute?: { def_index: number; value_bytes?: Uint8Array }[];
}

export interface ItemEntry {
  name: string;
  image: string;
  rarity: Omit<Rarity, 'display_name'> | null;
  marketable: boolean;
}

/**
 * `data/inventory.json`. `skins` is keyed by `def_index`, then `paint_index`
 * (`"null"` for knives without a skin); everything else by a single id.
 */
/** `data/names/<language>.json`: English name → translated name, only where they differ. */
export type NameTable = Record<string, string>;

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
