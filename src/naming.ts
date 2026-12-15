import {hasAttribute} from './attributes.js';
import {Attribute, Quality} from './schema.js';
import type {RawItem} from './types.js';

const WEAR_TIERS: readonly [max: number, name: string][] = [
  [0.07, 'Factory New'],
  [0.15, 'Minimal Wear'],
  [0.38, 'Field-Tested'],
  [0.45, 'Well-Worn'],
];

export function getWearName(paintWear: number): string {
  return WEAR_TIERS.find(([max]) => paintWear <= max)?.[1] ?? 'Battle-Scarred';
}

function getQualifier(item: RawItem): string {
  if (hasAttribute(item, Attribute.StatTrak)) return 'StatTrak™ ';
  if (hasAttribute(item, Attribute.Souvenir)) return 'Souvenir ';
  if (item.quality === Quality.Genuine) return 'Genuine ';
  return '';
}

/** Turn a base name from the data into the full market name. */
export function decorateSkinName(name: string, item: RawItem): string {
  const qualifier = getQualifier(item);
  // The market puts the prefix after the star: "★ StatTrak™ Karambit | Fade"
  const decorated =
    qualifier && item.quality === Quality.Unusual && name.startsWith('★ ')
      ? `★ ${qualifier}${name.slice(2)}`
      : `${qualifier}${name}`;

  // Knives without a skin have a paint_wear, but no wear in their name.
  const wear =
    item.paint_index && item.paint_wear != null ? ` (${getWearName(item.paint_wear)})` : '';

  return `${decorated}${wear}`;
}
