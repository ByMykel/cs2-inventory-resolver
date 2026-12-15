import { describe, expect, it } from 'vitest';
import * as api from '../src/index.js';
import { resolveItem } from '../src/index.js';
import type { RawItem, ItemEntity } from '../src/types.js';
import { attr } from './helpers.js';

// If one of these breaks after a data update, upstream renamed or removed the item.
describe('resolveItem with the bundled data', () => {
  const STATTRAK = attr(80, 0);

  it.each<[RawItem, ItemEntity, string]>([
    [{ def_index: 7, paint_index: 282, paint_wear: 0.3 }, 'skin', 'AK-47 | Redline (Field-Tested)'],
    [
      { def_index: 7, paint_index: 282, paint_wear: 0.3, attribute: [STATTRAK] },
      'skin',
      'StatTrak™ AK-47 | Redline (Field-Tested)',
    ],
    [
      { def_index: 7, paint_index: 282, paint_wear: 0.3, attribute: [attr(140, 1)] },
      'skin',
      'Souvenir AK-47 | Redline (Field-Tested)',
    ],
    [
      { def_index: 36, paint_index: 125, quality: 1, paint_wear: 0.01 },
      'skin',
      'Genuine P250 | X-Ray (Factory New)',
    ],
    [
      { def_index: 507, paint_index: 38, quality: 3, paint_wear: 0.01, attribute: [STATTRAK] },
      'skin',
      '★ StatTrak™ Karambit | Fade (Factory New)',
    ],
    [
      { def_index: 5027, paint_index: 10006, quality: 3, paint_wear: 0.2 },
      'skin',
      '★ Bloodhound Gloves | Charred (Field-Tested)',
    ],
    [{ def_index: 507, quality: 3 }, 'skin', '★ Karambit'],
    [
      {
        def_index: 17,
        quality: 4,
        style: null,
        stickers: [{ sticker_id: 6981 }],
        attribute: [attr(113, 6981), attr(290, 2)],
      },
      'weapon',
      'MAC-10',
    ],
    [
      { def_index: 1314, attribute: [attr(166, 3), STATTRAK] },
      'music_kit',
      'StatTrak™ Music Kit | Daniel Sadowski, Crimson Assault',
    ],
    [
      { def_index: 1314, quality: 9, attribute: [attr(166, 38), STATTRAK, attr(81, 1)] },
      'music_kit',
      'StatTrak™ Music Kit | Skog, III-Arena',
    ],
    [
      { def_index: 1355, attribute: [attr(314, 1)] },
      'highlight',
      'Souvenir Charm | Austin 2025 Highlight | chopper Double Kill',
    ],
    [{ def_index: 1355, attribute: [attr(299, 1)] }, 'keychain', "Charm | Lil' Ava"],
    // Sticker slab as sent by the GC: 299 is a slab marker, 321 the slab
    [
      {
        def_index: 1355,
        quality: 8,
        attribute: [attr(299, 37), attr(321, 6110), attr(75, 1786777200)],
      },
      'sticker_slab',
      'Sticker Slab | rain | Rio 2022',
    ],
    [
      { def_index: 4681, quality: 4, style: null, attribute: [attr(296, 2), attr(313, 57173217)] },
      'pet',
      'Pet Chick',
    ],
    [
      { def_index: 4681, style: 9, attribute: [attr(296, 5), attr(268, 3)] },
      'pet',
      'Pet Chicken | Polish (Pink)',
    ],
    [
      { def_index: 1348, stickers: [{ sticker_id: 1697 }], attribute: [attr(233, 1)] },
      'graffiti',
      'Sealed Graffiti | X-Axes (Brick Red)',
    ],
    [
      { def_index: 1348, stickers: [{ sticker_id: 1653 }], attribute: [attr(233, 9999)] },
      'graffiti',
      'Sealed Graffiti | Blood Boiler',
    ],
    [{ def_index: 1203 }, 'key', 'CS:GO Case Key'],
    [{ def_index: 1210 }, 'crate', 'Gift Package'],
    [{ def_index: 874 }, 'collectible', '5 Year Veteran Coin'],
    [{ def_index: 4613 }, 'agent', 'Bloody Darryl The Strapped | The Professionals'],
    [{ def_index: 1200 }, 'tool', 'Name Tag'],
    [{ def_index: 4609, stickers: [{ sticker_id: 4550 }] }, 'patch', 'Patch | Crazy Banana'],
    [{ def_index: 1209, stickers: [{ sticker_id: 6110 }] }, 'sticker', 'Sticker | rain | Rio 2022'],
    [
      { def_index: 1355, stickers: [{ sticker_id: 6110 }] },
      'sticker_slab',
      'Sticker Slab | rain | Rio 2022',
    ],
  ])('%j → %s %s', (item, entity, name) => {
    expect(resolveItem(item)).toMatchObject({ entity, name });
  });

  it('returns the full result shape', () => {
    expect(resolveItem({ def_index: 7, paint_index: 282, paint_wear: 0.3 })).toEqual({
      name: 'AK-47 | Redline (Field-Tested)',
      display_name: 'AK-47 | Redline (Field-Tested)',
      image: expect.stringMatching(/^https:\/\//),
      entity: 'skin',
      rarity: {
        id: 'rarity_legendary_weapon',
        name: 'Classified',
        display_name: 'Classified',
        color: '#d32ce6',
      },
      marketable: true,
      stattrak: false,
      souvenir: false,
      wear: {
        id: 'SFUI_InvTooltip_Wear_Amount_2',
        name: 'Field-Tested',
        display_name: 'Field-Tested',
      },
      movable: true,
      restriction: null,
      restriction_expires: null,
      attachments: [],
    });
  });

  it('resolves the attachments of a real stock MAC-10', () => {
    const mac10 = {
      def_index: 17,
      stickers: [{ sticker_id: 6981, slot: 2 }],
      attribute: [attr(113, 6981), attr(290, 2), attr(299, 17)],
    };
    expect(resolveItem(mac10)?.attachments).toEqual([
      expect.objectContaining({
        entity: 'sticker',
        slot: 2,
        id: 6981,
        name: 'Sticker | NEKiZ | Paris 2023',
      }),
      expect.objectContaining({ entity: 'keychain', slot: 0, id: 17, name: "Charm | Baby's AK" }),
    ]);
  });

  it('returns new objects, so changing a result does not change the next one', () => {
    const item = { def_index: 17, stickers: [{ sticker_id: 6981 }] };
    const first = resolveItem(item)!;
    first.rarity!.color = 'changed';
    first.attachments[0]!.rarity!.color = 'changed';
    const second = resolveItem(item)!;
    expect(second.rarity?.color).not.toBe('changed');
    expect(second.attachments[0]?.rarity?.color).not.toBe('changed');
  });

  it('returns null for an unknown item', () => {
    expect(resolveItem({ def_index: 999999 })).toBeNull();
  });
});

describe('resolveItem in Chinese', () => {
  const knife = { def_index: 507, quality: 3, attribute: [attr(80, 0)] };
  it.each<[string, RawItem, string]>([
    ['skin', { def_index: 7, paint_index: 282, paint_wear: 0.3 }, 'AK-47 | 红线 (久经沙场)'],
    [
      'StatTrak™ skin',
      { def_index: 7, paint_index: 282, paint_wear: 0.3, attribute: [attr(80, 0)] },
      'AK-47（StatTrak™） | 红线 (久经沙场)',
    ],
    [
      'Souvenir skin',
      { def_index: 7, paint_index: 282, paint_wear: 0.1, attribute: [attr(140, 1)] },
      'AK-47（纪念品） | 红线 (略有磨损)',
    ],
    ['StatTrak™ knife without a skin', knife, '爪子刀（★ StatTrak™）'],
    [
      'sticker',
      { def_index: 1209, stickers: [{ sticker_id: 6981 }] },
      '印花 | NEKiZ | 2023年巴黎锦标赛',
    ],
  ])('%s', (_, item, expected) => {
    const result = resolveItem(item, { language: 'zh-CN' });
    expect(result?.display_name).toBe(expected);
    expect(result?.name).toBe(resolveItem(item)?.name);
  });

  it('translates the wear', () => {
    const ak = resolveItem(
      { def_index: 7, paint_index: 282, paint_wear: 0.3 },
      { language: 'zh-CN' },
    );
    expect(ak?.wear).toEqual({
      id: 'SFUI_InvTooltip_Wear_Amount_2',
      name: 'Field-Tested',
      display_name: '久经沙场',
    });
  });

  it('translates rarities', () => {
    const ak = resolveItem({ def_index: 7, paint_index: 282 }, { language: 'zh-CN' });
    expect(ak?.rarity).toEqual({
      id: 'rarity_legendary_weapon',
      name: 'Classified',
      display_name: '保密级',
      color: '#d32ce6',
    });
  });

  it('translates attachments', () => {
    const mac10 = { def_index: 17, stickers: [{ sticker_id: 6981 }] };
    expect(resolveItem(mac10, { language: 'zh-CN' })?.attachments[0]?.display_name).toBe(
      '印花 | NEKiZ | 2023年巴黎锦标赛',
    );
  });

  it('rejects languages it does not have', () => {
    // @ts-expect-error not a Language
    expect(() => resolveItem({ def_index: 7 }, { language: 'xx' })).toThrow(
      'Unsupported language "xx"',
    );
  });
});

describe('deprecated names', () => {
  it('still work', () => {
    expect(api.getAttributeUint32).toBe(api.readAttribute);
    const item: api.GcItemInput = { def_index: 1203 };
    const result: api.ResolvedItemData | null = resolveItem(item);
    expect(result?.name).toBe('CS:GO Case Key');
  });
});
