import { hasAttribute } from './attributes.js';
import { Attribute, Quality } from './schema.js';
import type { ItemEntry, NameTable, Rarity, RawItem, Wear } from './types.js';

type WearName = Wear['name'];

// Ids from CSGO-API's skins_not_grouped.json.
const WEARS: readonly { max: number; id: string; name: WearName }[] = [
  { max: 0.07, id: 'SFUI_InvTooltip_Wear_Amount_0', name: 'Factory New' },
  { max: 0.15, id: 'SFUI_InvTooltip_Wear_Amount_1', name: 'Minimal Wear' },
  { max: 0.38, id: 'SFUI_InvTooltip_Wear_Amount_2', name: 'Field-Tested' },
  { max: 0.45, id: 'SFUI_InvTooltip_Wear_Amount_3', name: 'Well-Worn' },
  { max: Infinity, id: 'SFUI_InvTooltip_Wear_Amount_4', name: 'Battle-Scarred' },
];

export function translate(name: string, names: NameTable | undefined): string {
  return names?.[name] ?? name;
}

export function localizeRarity(
  rarity: ItemEntry['rarity'],
  names: NameTable | undefined,
): Rarity | null {
  return rarity && { ...rarity, display_name: translate(rarity.name, names) };
}

export function getWearName(paintWear: number): WearName {
  return findWear(paintWear).name;
}

function findWear(paintWear: number) {
  // NaN matches no tier.
  return WEARS.find(wear => paintWear <= wear.max) ?? WEARS[WEARS.length - 1]!;
}

// Knives without a skin have a paint_wear, but no wear.
export function getWear(item: RawItem, names?: NameTable): Wear | null {
  if (!item.paint_index || item.paint_wear == null) return null;
  const { id, name } = findWear(item.paint_wear);
  return { id, name, display_name: translate(name, names) };
}

export const isStatTrak = (item: RawItem) => hasAttribute(item, Attribute.StatTrak);
export const isSouvenir = (item: RawItem) => hasAttribute(item, Attribute.Souvenir);

function getQualifier(item: RawItem): string {
  if (isStatTrak(item)) return 'StatTrak™ ';
  if (isSouvenir(item)) return 'Souvenir ';
  if (item.quality === Quality.Genuine) return 'Genuine ';
  return '';
}

export function decorateSkinName(name: string, item: RawItem): string {
  const qualifier = getQualifier(item);
  // The market puts the prefix after the star: "★ StatTrak™ Karambit | Fade"
  const decorated =
    qualifier && item.quality === Quality.Unusual && name.startsWith('★ ')
      ? `★ ${qualifier}${name.slice(2)}`
      : `${qualifier}${name}`;

  const wear = getWear(item);
  return wear ? `${decorated} (${wear.name})` : decorated;
}
