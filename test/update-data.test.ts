import { describe, expect, it, vi } from 'vitest';
import { buildNames } from '../scripts/update-data.mjs';

const input = (overrides = {}) => ({
  inventory: {
    stickers: { '1': { name: 'Sticker | A', rarity: { name: 'High Grade' } } },
    crates: { '2': { name: 'Case' } },
  },
  translatedInventory: {
    stickers: { '1': { name: '印花 | A', rarity: { name: '高级' } } },
    crates: { '2': { name: 'Case' } },
  },
  skins: [
    {
      id: 'skin-1_st',
      name: 'StatTrak™ AK-47 | Redline (Field-Tested)',
      wear: { name: 'Field-Tested' },
    },
  ],
  translatedSkins: [
    { id: 'skin-1_st', name: 'AK-47（StatTrak™） | 红线 (久经沙场)', wear: { name: '久经沙场' } },
  ],
  ...overrides,
});

describe('buildNames', () => {
  it('pairs item and rarity names by path, and skin and wear names by id, skipping the ones that are the same', () => {
    expect(buildNames(input())).toEqual({
      'Sticker | A': '印花 | A',
      'High Grade': '高级',
      'StatTrak™ AK-47 | Redline (Field-Tested)': 'AK-47（StatTrak™） | 红线 (久经沙场)',
      'Field-Tested': '久经沙场',
    });
  });

  it('keeps the first translation when one English name has two, and warns', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const conflicting = input({
      inventory: { stickers: { '1': { name: 'Sticker | A' }, '3': { name: 'Sticker | A' } } },
      translatedInventory: { stickers: { '1': { name: '印花 | A' }, '3': { name: '印花 | B' } } },
    });
    expect(buildNames(conflicting)['Sticker | A']).toBe('印花 | A');
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining('Two translations for "Sticker | A"'),
    );
    warn.mockRestore();
  });
});
