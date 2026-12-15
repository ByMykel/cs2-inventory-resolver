import { describe, expect, it } from 'vitest';
import { resolveAttachments } from '../src/attachments.js';
import { attr, emptyInventory, entry } from './helpers.js';

const data = emptyInventory({
  stickers: { '10': entry('Sticker | A'), '11': entry('Sticker | B') },
  patches: { '10': entry('Patch | A') },
  keychains: { '1': entry('Charm | A'), '37': entry('Charm | Slab') },
  highlights: { '5': entry('Souvenir Charm | A') },
  sticker_slabs: { '6110': entry('Sticker Slab | A') },
});

const names = (attachments: ReturnType<typeof resolveAttachments>) =>
  attachments.map(a => `${a.entity} ${a.slot}: ${a.name}`);

describe('resolveAttachments', () => {
  it('lists stickers by slot, then the charm', () => {
    const item = {
      def_index: 7,
      stickers: [
        { sticker_id: 10, slot: 0 },
        { sticker_id: 11, slot: 3 },
      ],
      attribute: [attr(299, 1)],
    };
    expect(names(resolveAttachments(item, 'skin', data))).toEqual([
      'sticker 0: Sticker | A',
      'sticker 3: Sticker | B',
      'keychain 0: Charm | A',
    ]);
  });

  it('uses the array position when there is no slot', () => {
    const item = { def_index: 7, stickers: [{ sticker_id: 10 }, { sticker_id: 11 }] };
    expect(names(resolveAttachments(item, 'weapon', data))).toEqual([
      'sticker 0: Sticker | A',
      'sticker 1: Sticker | B',
    ]);
  });

  it('reads patches on agents', () => {
    const agent = { def_index: 4613, stickers: [{ sticker_id: 10 }] };
    expect(names(resolveAttachments(agent, 'agent', data))).toEqual(['patch 0: Patch | A']);
  });

  it('prefers a slab or highlight over the keychain id they also carry', () => {
    const withSlab = { def_index: 7, attribute: [attr(299, 37), attr(321, 6110)] };
    expect(names(resolveAttachments(withSlab, 'skin', data))).toEqual([
      'sticker_slab 0: Sticker Slab | A',
    ]);

    const withHighlight = { def_index: 7, attribute: [attr(299, 37), attr(314, 5)] };
    expect(names(resolveAttachments(withHighlight, 'skin', data))).toEqual([
      'highlight 0: Souvenir Charm | A',
    ]);
  });

  it('keeps unknown ids, with a null name', () => {
    const item = { def_index: 7, stickers: [{ sticker_id: 999 }] };
    expect(resolveAttachments(item, 'skin', data)).toEqual([
      {
        entity: 'sticker',
        slot: 0,
        id: 999,
        name: null,
        display_name: null,
        image: null,
        rarity: null,
        marketable: false,
      },
    ]);
  });

  it('skips empty slots', () => {
    const item = { def_index: 7, stickers: [{ sticker_id: 0 }, {}] };
    expect(resolveAttachments(item, 'skin', data)).toEqual([]);
  });

  it('translates the names it knows', () => {
    const item = { def_index: 7, stickers: [{ sticker_id: 10 }, { sticker_id: 11 }] };
    const translated = resolveAttachments(item, 'skin', data, { 'Sticker | A': '印花 | A' });
    expect(translated.map(a => a.display_name)).toEqual(['印花 | A', 'Sticker | B']);
  });

  it('is empty for items that are attachments themselves', () => {
    const sticker = { def_index: 1209, stickers: [{ sticker_id: 10 }] };
    expect(resolveAttachments(sticker, 'sticker', data)).toEqual([]);
  });
});
