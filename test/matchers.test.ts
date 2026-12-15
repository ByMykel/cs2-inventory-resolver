import { describe, expect, it } from 'vitest';
import { resolveWith } from '../src/resolve.js';
import type { RawItem } from '../src/types.js';
import { attr, emptyInventory, entry } from './helpers.js';

// Ids overlap on purpose, so each test shows which table wins.
const data = emptyInventory({
  skins: {
    '7': { '282': entry('skin 7/282') },
    '507': { null: entry('★ vanilla 507'), '38': entry('★ skin 507/38') },
  },
  base_weapons: { '7': entry('weapon 7'), '17': entry('weapon 17') },
  music_kits: { '3': entry('music 3'), '3_st': entry('music 3 st'), '38_st': entry('music 38 st') },
  highlights: { '5': entry('highlight 5') },
  sticker_slabs: { '6110': entry('slab 6110') },
  keychains: { '37': entry('keychain 37') },
  pets: { '2': entry('pet 2'), '5_9': entry('pet 5 style 9') },
  graffiti: { '1653': entry('graffiti 1653'), '1697_1': entry('graffiti 1697 tint 1') },
  keys: { '1203': entry('key 1203') },
  crates: { '1203': entry('crate 1203'), '1210': entry('crate 1210') },
  collectibles: { '874': entry('collectible 874') },
  agents: { '4613': entry('agent 4613') },
  tools: { '1200': entry('tool 1200') },
  patches: { '6110': entry('patch 6110') },
  stickers: { '6110': entry('sticker 6110') },
});

const resolve = (item: RawItem) => {
  const result = resolveWith(item, data);
  return result && `${result.entity}: ${result.name}`;
};

describe('each matcher', () => {
  it.each<[string, RawItem, string]>([
    ['painted skin', { def_index: 7, paint_index: 282 }, 'skin: skin 7/282'],
    ['vanilla knife', { def_index: 507 }, 'skin: ★ vanilla 507'],
    ['stock weapon', { def_index: 17 }, 'weapon: weapon 17'],
    ['music kit', { def_index: 1314, attribute: [attr(166, 3)] }, 'music_kit: music 3'],
    [
      'StatTrak™ music kit',
      { def_index: 1314, attribute: [attr(166, 3), attr(80, 0)] },
      'music_kit: music 3 st',
    ],
    [
      'StatTrak™-only music kit',
      { def_index: 1314, attribute: [attr(166, 38), attr(80, 0)] },
      'music_kit: music 38 st',
    ],
    ['highlight', { def_index: 1355, attribute: [attr(314, 5)] }, 'highlight: highlight 5'],
    [
      'sticker slab by attribute 321',
      { def_index: 1355, attribute: [attr(321, 6110)] },
      'sticker_slab: slab 6110',
    ],
    ['keychain', { def_index: 1355, attribute: [attr(299, 37)] }, 'keychain: keychain 37'],
    [
      'pet without style',
      { def_index: 4681, style: null, attribute: [attr(296, 2)] },
      'pet: pet 2',
    ],
    [
      'pet with style',
      { def_index: 4681, style: 9, attribute: [attr(296, 5)] },
      'pet: pet 5 style 9',
    ],
    [
      'tinted graffiti',
      { def_index: 1348, stickers: [{ sticker_id: 1697 }], attribute: [attr(233, 1)] },
      'graffiti: graffiti 1697 tint 1',
    ],
    [
      'single-color graffiti',
      { def_index: 1348, stickers: [{ sticker_id: 1653 }], attribute: [attr(233, 0)] },
      'graffiti: graffiti 1653',
    ],
    ['key', { def_index: 1203 }, 'key: key 1203'],
    ['crate', { def_index: 1210 }, 'crate: crate 1210'],
    ['collectible', { def_index: 874 }, 'collectible: collectible 874'],
    ['agent', { def_index: 4613 }, 'agent: agent 4613'],
    ['tool', { def_index: 1200 }, 'tool: tool 1200'],
    [
      'sticker slab by sticker_id',
      { def_index: 1355, stickers: [{ sticker_id: 6110 }] },
      'sticker_slab: slab 6110',
    ],
    ['patch', { def_index: 4609, stickers: [{ sticker_id: 6110 }] }, 'patch: patch 6110'],
    ['sticker', { def_index: 1209, stickers: [{ sticker_id: 6110 }] }, 'sticker: sticker 6110'],
  ])('%s', (_, item, expected) => {
    expect(resolve(item)).toBe(expected);
  });
});

describe('resolution order', () => {
  it('a painted skin wins over the stock weapon', () => {
    expect(resolve({ def_index: 7, paint_index: 282 })).toBe('skin: skin 7/282');
  });

  it('paint_index 0 means no paint', () => {
    expect(resolve({ def_index: 7, paint_index: 0 })).toBe('weapon: weapon 7');
    expect(resolve({ def_index: 1210, paint_index: 0 })).toBe('crate: crate 1210');
  });

  it('a painted weapon with an unknown paint does not fall back to the stock weapon', () => {
    expect(resolve({ def_index: 17, paint_index: 999 })).toBeNull();
  });

  it('a stock weapon wins over its applied sticker and attached charm', () => {
    const item = { def_index: 17, stickers: [{ sticker_id: 6110 }], attribute: [attr(299, 37)] };
    expect(resolve(item)).toBe('weapon: weapon 17');
  });

  it('attribute matchers win over def_index matchers', () => {
    expect(resolve({ def_index: 1210, attribute: [attr(166, 3)] })).toBe('music_kit: music 3');
  });

  it('a sticker slab wins over the keychain marker it also carries', () => {
    const slab = { def_index: 1355, attribute: [attr(299, 37), attr(321, 6110)] };
    expect(resolve(slab)).toBe('sticker_slab: slab 6110');
  });

  it('a key wins over a crate with the same def_index', () => {
    expect(resolve({ def_index: 1203 })).toBe('key: key 1203');
  });

  it('pet ids only count on the pet def_index', () => {
    expect(resolve({ def_index: 4000, attribute: [attr(296, 2)] })).toBeNull();
  });

  it('a pet with an unknown style does not resolve', () => {
    expect(resolve({ def_index: 4681, style: 99, attribute: [attr(296, 5)] })).toBeNull();
  });

  it('sticker ids only count on the sticker, patch and slab def_index', () => {
    expect(resolve({ def_index: 50000, stickers: [{ sticker_id: 6110 }] })).toBeNull();
  });

  it.each<[string, RawItem]>([
    ['an unknown def_index', { def_index: 999999 }],
    ['a negative def_index', { def_index: -1 }],
    ['a fractional def_index', { def_index: 7.5 }],
    ['an id of 0 in attribute 321', { def_index: 1355, attribute: [attr(321, 0)] }],
    ['an unknown id in attribute 321', { def_index: 1355, attribute: [attr(321, 999)] }],
    ['a sticker_id of 0', { def_index: 1355, stickers: [{ sticker_id: 0 }] }],
    ['an empty stickers array', { def_index: 1209, stickers: [] }],
  ])('%s resolves to null', (_, item) => {
    expect(resolve(item)).toBeNull();
  });
});

describe('result', () => {
  it('copies the entry and adds the restriction', () => {
    const result = resolveWith({ def_index: 1210, attribute: [attr(312, 0)] }, data);
    expect(result).toEqual({
      ...entry('crate 1210'),
      display_name: 'crate 1210',
      entity: 'crate',
      stattrak: false,
      souvenir: false,
      wear: null,
      movable: false,
      restriction: 'market_listed',
      restriction_expires: null,
      attachments: [],
    });
  });

  it('translates the full name, and falls back to English', () => {
    const names = { 'StatTrak™ skin 7/282': 'skin 7/282（StatTrak™）', 'crate 1210': '箱子' };
    const statTrak = { def_index: 7, paint_index: 282, attribute: [attr(80, 0)] };
    expect(resolveWith(statTrak, data, names)?.display_name).toBe('skin 7/282（StatTrak™）');
    expect(resolveWith({ def_index: 1210 }, data, names)?.display_name).toBe('箱子');
    expect(resolveWith({ def_index: 7, paint_index: 282 }, data, names)?.display_name).toBe(
      'skin 7/282',
    );
  });

  it('only decorates skin names', () => {
    const statTrak = [attr(80, 0)];
    expect(resolve({ def_index: 7, paint_index: 282, attribute: statTrak })).toBe(
      'skin: StatTrak™ skin 7/282',
    );
    expect(resolve({ def_index: 1210, attribute: statTrak })).toBe('crate: crate 1210');
  });

  it('makes Genuine skins not marketable', () => {
    expect(resolveWith({ def_index: 7, paint_index: 282, quality: 1 }, data)!.marketable).toBe(
      false,
    );
    expect(resolveWith({ def_index: 7, paint_index: 282, quality: 4 }, data)!.marketable).toBe(
      true,
    );
  });
});
