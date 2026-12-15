import { describe, expect, it } from 'vitest';
import { isMovable } from '../src/movable.js';
import type { ItemEntity, RawItem, Restriction } from '../src/types.js';

const check = (
  item: Partial<RawItem>,
  entity: ItemEntity,
  {
    marketable = true,
    restriction = null,
  }: { marketable?: boolean; restriction?: Restriction | null } = {},
) => isMovable({ def_index: 1, ...item }, { entity, marketable, restriction });

describe('isMovable', () => {
  it.each<
    [
      string,
      boolean,
      Partial<RawItem>,
      ItemEntity,
      { marketable?: boolean; restriction?: Restriction }?,
    ]
  >([
    ['a skin', true, {}, 'skin'],
    ['a sticker', true, {}, 'sticker'],
    ['a ★ knife', true, { quality: 3 }, 'skin'],
    ['a marketable coin', true, {}, 'collectible'],
    ['a bought music kit', true, { origin: 8 }, 'music_kit'],
    ['a listed item', false, {}, 'skin', { restriction: 'market_listed' }],
    [
      'a trade-protected ★ knife',
      false,
      { quality: 3 },
      'skin',
      { restriction: 'trade_protected' },
    ],
    ['a storage unit', false, { def_index: 1201 }, 'tool'],
    ['a stock weapon', false, {}, 'weapon'],
    ['a service medal', false, {}, 'collectible', { marketable: false }],
    ['a default pet', false, {}, 'pet', { marketable: false }],
    ['a default music kit', false, { origin: 0 }, 'music_kit'],
  ])('%s: %s', (_, expected, item, entity, options) => {
    expect(check(item, entity, options)).toBe(expected);
  });
});
