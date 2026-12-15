import {describe, expect, it} from 'vitest';
import {buildNames} from '../scripts/update-data.mjs';

const input = (overrides = {}) => ({
  inventory: {stickers: {'1': {name: 'Sticker | A'}}, crates: {'2': {name: 'Case'}}},
  translatedInventory: {stickers: {'1': {name: '印花 | A'}}, crates: {'2': {name: 'Case'}}},
  skins: [{id: 'skin-1_st', name: 'StatTrak™ AK-47 | Redline (Field-Tested)'}],
  translatedSkins: [{id: 'skin-1_st', name: 'AK-47（StatTrak™） | 红线 (久经沙场)'}],
  ...overrides,
});

describe('buildNames', () => {
  it('pairs inventory names by path and skin names by id, skipping the ones that are the same', () => {
    expect(buildNames(input())).toEqual({
      'Sticker | A': '印花 | A',
      'StatTrak™ AK-47 | Redline (Field-Tested)': 'AK-47（StatTrak™） | 红线 (久经沙场)',
    });
  });

  it('fails when one English name has two translations', () => {
    const conflicting = input({
      inventory: {stickers: {'1': {name: 'Sticker | A'}, '3': {name: 'Sticker | A'}}},
      translatedInventory: {stickers: {'1': {name: '印花 | A'}, '3': {name: '印花 | B'}}},
    });
    expect(() => buildNames(conflicting)).toThrow('Two translations for "Sticker | A"');
  });
});
