import {hasAttribute} from './attributes.js';
import {Attribute, Quality} from './schema.js';
import type {RawItem, Wear} from './types.js';

const WEAR_TIERS: readonly [max: number, name: Wear][] = [
  [0.07, 'Factory New'],
  [0.15, 'Minimal Wear'],
  [0.38, 'Field-Tested'],
  [0.45, 'Well-Worn'],
];

export function getWearName(paintWear: number): Wear {
  return WEAR_TIERS.find(([max]) => paintWear <= max)?.[1] ?? 'Battle-Scarred';
}

// Knives without a skin have a paint_wear, but no wear.
export function getWear(item: RawItem): Wear | null {
  return item.paint_index && item.paint_wear != null ? getWearName(item.paint_wear) : null;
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
  return wear ? `${decorated} (${wear})` : decorated;
}
