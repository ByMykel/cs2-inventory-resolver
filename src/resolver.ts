import type {GcItemInput, ItemEntry, ResolvedItemData, Restriction} from './types.js';
import {getData} from './data-loader.js';

/** The `trade_protected_escrow_date` attribute def_index. */
const TRADE_PROTECTED_ESCROW_DATE = 312;

/** The `quality` of Genuine items, which can't be traded or sold. */
const GENUINE_QUALITY = 1;

/** The item def_index shared by every sticker slab. */
const STICKER_SLAB_DEF_INDEX = 1355;

/** The item def_index shared by every sticker. */
const STICKER_DEF_INDEX = 1209;

/** The item def_index shared by every patch. */
const PATCH_DEF_INDEX = 4609;

/** The item def_index shared by every pet. */
const PET_DEF_INDEX = 4681;

/**
 * Derive the restriction of an item instance from attribute 312
 * (`trade_protected_escrow_date`).
 *
 * - Attribute absent → `null`.
 * - Attribute present and `0` → `'market_listed'` (listed on the Steam
 *   Community Market, kept in inventory until it sells; no clear date).
 * - Attribute present and a future timestamp → `'trade_protected'`, with the escrow
 *   expiry returned as an ISO 8601 string.
 */
function resolveRestriction(gcItem: GcItemInput): {
  restriction: Restriction | null;
  restriction_expires: string | null;
} {
  const escrow = getAttributeUint32(gcItem, TRADE_PROTECTED_ESCROW_DATE);
  if (escrow === undefined) return {restriction: null, restriction_expires: null};
  if (escrow === 0) return {restriction: 'market_listed', restriction_expires: null};
  return {
    restriction: 'trade_protected',
    restriction_expires: new Date(escrow * 1000).toISOString(),
  };
}

/**
 * Return the wear tier name for a given paint wear float.
 *
 * @param paintWear - A float between 0.0 and 1.0.
 */
function getWearName(paintWear: number): string {
  if (paintWear <= 0.07) return 'Factory New';
  if (paintWear <= 0.15) return 'Minimal Wear';
  if (paintWear <= 0.38) return 'Field-Tested';
  if (paintWear <= 0.45) return 'Well-Worn';
  return 'Battle-Scarred';
}

/**
 * Check whether a GC item has a specific attribute by def_index.
 */
function hasAttribute(
  item: {attribute?: {def_index: number}[]},
  attrDefIndex: number,
): boolean {
  return (item.attribute || []).some(a => a.def_index === attrDefIndex);
}

/**
 * Build the full decorated name for a skin.
 *
 * The base name from inventory.json already includes `★` for knives/gloves
 * (quality 3). For StatTrak knives the market name is `★ StatTrak™ Karambit | Fade`,
 * so we insert the qualifier after `★ ` rather than before it.
 *
 * - `StatTrak™ ` if attribute 80 exists.
 * - `Souvenir ` if attribute 140 exists.
 * - `Genuine ` if `quality` is 1 (only the P250 | X-Ray).
 * - ` (WearName)` suffix if `paint_wear` is present, except on vanilla knives.
 */
function buildSkinName(name: string, gcItem: GcItemInput): string {
  let qualifier = '';
  if (hasAttribute(gcItem, 80)) qualifier = 'StatTrak™ ';
  else if (hasAttribute(gcItem, 140)) qualifier = 'Souvenir ';
  else if (gcItem.quality === GENUINE_QUALITY) qualifier = 'Genuine ';

  let decorated: string;
  if (qualifier && gcItem.quality === 3 && name.startsWith('★ ')) {
    // Insert qualifier after the ★ prefix: "★ StatTrak™ Karambit | Fade"
    decorated = `★ ${qualifier}${name.slice(2)}`;
  } else {
    decorated = `${qualifier}${name}`;
  }

  const suffix =
    gcItem.paint_index && gcItem.paint_wear != null ? ` (${getWearName(gcItem.paint_wear)})` : '';

  return `${decorated}${suffix}`;
}

/** Build a {@link ResolvedItemData} from a matched inventory entry. */
function makeResult(
  entry: ItemEntry,
  gcItem: GcItemInput,
  entity: ResolvedItemData['entity'],
): ResolvedItemData {
  const {restriction, restriction_expires} = resolveRestriction(gcItem);
  const isGenuineSkin = entity === 'skin' && gcItem.quality === GENUINE_QUALITY;
  return {
    name: entity === 'skin' ? buildSkinName(entry.name, gcItem) : entry.name,
    image: entry.image,
    entity,
    rarity: entry.rarity,
    marketable: entry.marketable && !isGenuineSkin,
    restriction,
    restriction_expires,
  };
}

/**
 * Resolve a raw GC item into a name, image, and entity.
 *
 * Resolution priority:
 * 1. Skins (by `def_index` + `paint_index`), or vanilla knives and stock weapons
 *    (by `def_index`)
 * 2. Music kits (by attribute 166)
 * 3. Highlights / souvenir charms (by attribute 314)
 * 4. Sticker slabs (by attribute 321)
 * 5. Keychains (by attribute 299)
 * 6. Pets (by attribute 296 + `style`, only for `def_index` 4681)
 * 7. Graffiti (by `stickers[0].sticker_id` + attribute 233)
 * 8. Keys (by `def_index`)
 * 9. Crates / cases (by `def_index`)
 * 10. Collectibles (by `def_index`)
 * 11. Agents (by `def_index`)
 * 12. Tools (by `def_index`)
 * 13. Sticker slabs (by `stickers[0].sticker_id`, only for `def_index` 1355)
 * 14. Patches (by `stickers[0].sticker_id`, only for `def_index` 4609)
 * 15. Stickers (by `stickers[0].sticker_id`, only for `def_index` 1209)
 *
 * @param gcItem - The raw GC item to resolve.
 * @returns The resolved item data, or `null` if the item could not be identified.
 *
 * @example
 * ```ts
 * const result = resolveItem({ def_index: 7, paint_index: 282 });
 * // => { name: "AK-47 | Redline", image: "https://...", entity: "skin" }
 * ```
 */
export function resolveItem(gcItem: GcItemInput): ResolvedItemData | null {
  const data = getData();

  const defIdx = String(gcItem.def_index);
  const musicIndex = getAttributeUint32(gcItem, 166);
  const graffitiTint = getAttributeUint32(gcItem, 233);
  const highlightIndex = getAttributeUint32(gcItem, 314);
  const keychainIndex = getAttributeUint32(gcItem, 299);
  const stickerSlabIndex = getAttributeUint32(gcItem, 321);
  const petId = getAttributeUint32(gcItem, 296);

  // 1. Skins: def_index + paint_index, or vanilla knives and stock weapons: def_index
  if (gcItem.paint_index && gcItem.paint_index > 0) {
    const weapon = data.skins[defIdx];
    if (weapon) {
      const skin = weapon[String(gcItem.paint_index)];
      if (skin) return makeResult(skin, gcItem, 'skin');
    }
  } else {
    const vanilla = data.skins[defIdx]?.['null'];
    if (vanilla) return makeResult(vanilla, gcItem, 'skin');

    const weapon = data.base_weapons[defIdx];
    if (weapon) return makeResult(weapon, gcItem, 'weapon');
  }

  // 2. Music kits: music_index (attribute 166)
  // StatTrak kits live under `<id>_st`; some kits only exist as StatTrak.
  if (musicIndex && musicIndex > 0) {
    const kit =
      (hasAttribute(gcItem, 80) && data.music_kits[`${musicIndex}_st`]) ||
      data.music_kits[String(musicIndex)];
    if (kit) return makeResult(kit, gcItem, 'music_kit');
  }

  // 3. Highlights (souvenir charms): highlight_index (attribute 314)
  if (highlightIndex && highlightIndex > 0) {
    const highlight = data.highlights[String(highlightIndex)];
    if (highlight) return makeResult(highlight, gcItem, 'highlight');
  }

  // 4. Sticker slabs: sticker_slab_index (attribute 321)
  //
  // Checked before keychains: slabs also carry attribute 299 (a constant slab
  // marker, not a keychain id), so leaving keychains first would let a slab
  // resolve as the wrong charm.
  if (stickerSlabIndex && stickerSlabIndex > 0) {
    const slab = data.sticker_slabs[String(stickerSlabIndex)];
    if (slab) return makeResult(slab, gcItem, 'sticker_slab');
  }

  // 5. Keychains (charms): keychain_index (attribute 299)
  if (keychainIndex && keychainIndex > 0) {
    const keychain = data.keychains[String(keychainIndex)];
    if (keychain) return makeResult(keychain, gcItem, 'keychain');
  }

  // 6. Pets: pet_id (attribute 296) + style. Every pet shares def_index 4681;
  // the pet id selects the entry in pet_definitions (egg, chick, chicken
  // breed) and the style the breed color. Pets without styles (egg, chick)
  // are keyed by pet id only.
  if (gcItem.def_index === PET_DEF_INDEX && petId && petId > 0) {
    const pet =
      (gcItem.style != null && data.pets[`${petId}_${gcItem.style}`]) ||
      data.pets[String(petId)];
    if (pet) return makeResult(pet, gcItem, 'pet');
  }

  // 7. Graffiti: stickers[0].sticker_id + graffiti_tint (attribute 233)
  if (graffitiTint !== undefined && gcItem.stickers?.length) {
    const stickerId = gcItem.stickers[0].sticker_id;
    if (stickerId) {
      const tintedKey = `${stickerId}_${graffitiTint}`;
      const tinted = data.graffiti[tintedKey];
      if (tinted) return makeResult(tinted, gcItem, 'graffiti');

      const mono = data.graffiti[String(stickerId)];
      if (mono) return makeResult(mono, gcItem, 'graffiti');
    }
  }

  // 8. Keys
  const key = data.keys[defIdx];
  if (key) return makeResult(key, gcItem, 'key');

  // 9. Crates / cases
  const crate = data.crates[defIdx];
  if (crate) return makeResult(crate, gcItem, 'crate');

  // 10. Collectibles (coins, pins, etc.)
  const collectible = data.collectibles[defIdx];
  if (collectible) return makeResult(collectible, gcItem, 'collectible');

  // 11. Agents (characters)
  const agent = data.agents[defIdx];
  if (agent) return makeResult(agent, gcItem, 'agent');

  // 12. Tools (Name Tag, Storage Unit, etc.)
  const tool = data.tools[defIdx];
  if (tool) return makeResult(tool, gcItem, 'tool');

  if (gcItem.stickers?.length) {
    const stickerId = gcItem.stickers[0].sticker_id;
    if (stickerId) {
      // 13. Sticker slabs: slabs share their id with the applied sticker of the
      // same design, so only def_index 1355 may resolve to a slab.
      if (gcItem.def_index === STICKER_SLAB_DEF_INDEX) {
        const slab = data.sticker_slabs[String(stickerId)];
        if (slab) return makeResult(slab, gcItem, 'sticker_slab');
      }

      // 14. Patches
      if (gcItem.def_index === PATCH_DEF_INDEX) {
        const patch = data.patches[String(stickerId)];
        if (patch) return makeResult(patch, gcItem, 'patch');
      }

      // 15. Stickers
      if (gcItem.def_index === STICKER_DEF_INDEX) {
        const sticker = data.stickers[String(stickerId)];
        if (sticker) return makeResult(sticker, gcItem, 'sticker');
      }
    }
  }

  return null;
}

/**
 * Read a uint32 value from a raw GC item's attribute[] array.
 *
 * Each attribute has a `def_index` identifying which attribute it is, and
 * `value_bytes` containing the raw little-endian bytes.
 *
 * @param item - An object with an optional `attribute` array (typically a {@link GcItemInput}).
 * @param attrDefIndex - The attribute definition index to look up.
 * @returns The decoded uint32 value, or `undefined` if the attribute is missing or too short.
 *
 * @example
 * ```ts
 * const musicIndex = getAttributeUint32(gcItem, 166);
 * if (musicIndex) console.log("Music kit ID:", musicIndex);
 * ```
 */
export function getAttributeUint32(
  item: {attribute?: {def_index: number; value_bytes?: Buffer}[]},
  attrDefIndex: number,
): number | undefined {
  const attrib = (item.attribute || []).find(a => a.def_index === attrDefIndex);
  if (!attrib?.value_bytes || attrib.value_bytes.length < 4) return undefined;
  return attrib.value_bytes.readUInt32LE(0);
}
