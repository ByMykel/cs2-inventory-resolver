import {describe, expect, it} from 'vitest';
import {loadInventory, loadNames} from '../src/data.js';
import {resolveItem} from '../src/index.js';
import {LANGUAGES} from '../src/languages.js';

describe('bundled inventory data', () => {
  const data = loadInventory();

  it('has every table, none of them empty', () => {
    for (const [table, entries] of Object.entries(data)) {
      expect(Object.keys(entries).length, table).toBeGreaterThan(0);
    }
  });

  it('has a stock weapon for every gun with skins', () => {
    const missing = Object.entries(data.skins)
      .filter(([, skins]) => !Object.values(skins)[0].name.startsWith('★'))
      .map(([defIndex]) => defIndex)
      .filter(defIndex => !data.base_weapons[defIndex]);
    expect(missing).toEqual([]);
  });

  it('resolves every stock weapon as itself', () => {
    for (const [defIndex, weapon] of Object.entries(data.base_weapons)) {
      expect(resolveItem({def_index: Number(defIndex)})).toMatchObject({entity: 'weapon', name: weapon.name});
    }
  });

  it('resolves every skin', () => {
    for (const [defIndex, paints] of Object.entries(data.skins)) {
      for (const paintIndex of Object.keys(paints)) {
        const item = {def_index: Number(defIndex), paint_index: paintIndex === 'null' ? undefined : Number(paintIndex)};
        expect(resolveItem(item)?.entity, `${defIndex}/${paintIndex}`).toBe('skin');
      }
    }
  });
});

describe('translated names', () => {
  it('cover almost every item in zh-CN', () => {
    const names = loadNames('zh-CN') ?? {};
    const all: string[] = [];
    const collect = (node: unknown): void => {
      if (!node || typeof node !== 'object') return;
      if ('name' in node && typeof node.name === 'string') all.push(node.name);
      else Object.values(node).forEach(collect);
    };
    collect(loadInventory());
    const translated = all.filter(name => names[name]).length;
    expect(translated / all.length).toBeGreaterThan(0.99);
  });
});

describe('languages', () => {
  it.each(LANGUAGES.filter(language => language !== 'en'))('%s has a names file', language => {
    expect(Object.keys(loadNames(language) ?? {}).length).toBeGreaterThan(1000);
  });
});
