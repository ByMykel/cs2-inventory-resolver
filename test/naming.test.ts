import { describe, expect, it } from 'vitest';
import { decorateSkinName, getWear, getWearName } from '../src/naming.js';
import { attr } from './helpers.js';

const STATTRAK = attr(80, 0);
const SOUVENIR = attr(140, 1);

describe('getWearName', () => {
  it.each([
    [0, 'Factory New'],
    [0.07, 'Factory New'],
    [0.071, 'Minimal Wear'],
    [0.15, 'Minimal Wear'],
    [0.151, 'Field-Tested'],
    [0.38, 'Field-Tested'],
    [0.381, 'Well-Worn'],
    [0.45, 'Well-Worn'],
    [0.451, 'Battle-Scarred'],
    [1, 'Battle-Scarred'],
  ])('%f is %s', (wear, name) => {
    expect(getWearName(wear)).toBe(name);
  });

  it.each([
    [-1, 'Factory New'],
    [Infinity, 'Battle-Scarred'],
    [NaN, 'Battle-Scarred'],
  ])('out-of-range %f is %s', (wear, name) => {
    expect(getWearName(wear)).toBe(name);
  });
});

describe('decorateSkinName', () => {
  const ak = { def_index: 7, paint_index: 282, paint_wear: 0.3 };
  const karambit = { def_index: 507, paint_index: 38, quality: 3, paint_wear: 0.01 };

  it.each([
    ['a plain skin', 'AK-47 | Redline', ak, 'AK-47 | Redline (Field-Tested)'],
    [
      'a StatTrak™ skin',
      'AK-47 | Redline',
      { ...ak, attribute: [STATTRAK] },
      'StatTrak™ AK-47 | Redline (Field-Tested)',
    ],
    [
      'a Souvenir skin',
      'AK-47 | Redline',
      { ...ak, attribute: [SOUVENIR] },
      'Souvenir AK-47 | Redline (Field-Tested)',
    ],
    [
      'StatTrak™ over Souvenir',
      'AK-47 | Redline',
      { ...ak, attribute: [SOUVENIR, STATTRAK] },
      'StatTrak™ AK-47 | Redline (Field-Tested)',
    ],
    [
      'a Genuine skin',
      'P250 | X-Ray',
      { def_index: 36, paint_index: 125, quality: 1, paint_wear: 0.01 },
      'Genuine P250 | X-Ray (Factory New)',
    ],
    ['a knife', '★ Karambit | Fade', karambit, '★ Karambit | Fade (Factory New)'],
    [
      'a StatTrak™ knife, prefix after the ★',
      '★ Karambit | Fade',
      { ...karambit, attribute: [STATTRAK] },
      '★ StatTrak™ Karambit | Fade (Factory New)',
    ],
    [
      'a vanilla knife, never with a wear',
      '★ Karambit',
      { def_index: 507, quality: 3, paint_wear: 0.01 },
      '★ Karambit',
    ],
    [
      'a StatTrak™ vanilla knife',
      '★ Karambit',
      { def_index: 507, quality: 3, attribute: [STATTRAK] },
      '★ StatTrak™ Karambit',
    ],
    [
      'a skin without paint_wear',
      'AK-47 | Redline',
      { def_index: 7, paint_index: 282 },
      'AK-47 | Redline',
    ],
  ])('names %s', (_, base, item, expected) => {
    expect(decorateSkinName(base, item)).toBe(expected);
  });
});

describe('getWear', () => {
  it('is the wear of a skin, with the game id', () => {
    expect(getWear({ def_index: 7, paint_index: 282, paint_wear: 0.3 })).toEqual({
      id: 'SFUI_InvTooltip_Wear_Amount_2',
      name: 'Field-Tested',
      display_name: 'Field-Tested',
    });
  });

  it('translates the name', () => {
    const wear = getWear(
      { def_index: 7, paint_index: 282, paint_wear: 0.3 },
      { 'Field-Tested': '久经沙场' },
    );
    expect(wear?.display_name).toBe('久经沙场');
  });

  it('is null without a skin or a paint_wear', () => {
    expect(getWear({ def_index: 507, paint_wear: 0.3 })).toBeNull();
    expect(getWear({ def_index: 7, paint_index: 282 })).toBeNull();
  });
});
