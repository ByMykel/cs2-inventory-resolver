import { describe, expect, it } from 'vitest';
import { buildNotes, diffInventory, groupCommits } from '../scripts/release-notes.mjs';
import { emptyInventory, entry } from './helpers.js';

describe('groupCommits', () => {
  it('sorts user-facing commits and skips the rest', () => {
    expect(
      groupCommits([
        'v0.5.0',
        'chore: update inventory data',
        'feat!: rename status to restriction',
        'feat: support genuine skins',
        'fix(naming): resolve vanilla knives',
        'perf: load the data once',
        'docs: improve examples',
        'ci: test on Node 24',
        'not a conventional commit',
      ]),
    ).toEqual({
      breaking: ['Rename status to restriction'],
      features: ['Support genuine skins'],
      fixes: ['Resolve vanilla knives', 'Load the data once'],
    });
  });
});

describe('diffInventory', () => {
  const before = emptyInventory({
    skins: { '7': { '282': entry('AK-47 | Redline') } },
    keys: { '1203': entry('CS:GO Case Key') },
    tools: { '1200': entry('Name Tag'), '1201': entry('Storage Unit') },
    collectibles: { '874': entry('Map Coin') },
  });
  const after = emptyInventory({
    skins: {
      '7': {
        '282': { ...entry('AK-47 | Redline'), image: 'https://new' },
        '44': entry('AK-47 | Case Hardened'),
      },
    },
    tools: { '1200': entry('Name Tag'), '9999': entry('Storage Unit') },
    collectibles: { '874': entry('Prototype Map Coin') },
  });

  it('lists added, removed and updated items per category', () => {
    expect(diffInventory(before, after)).toEqual([
      {
        category: 'skins',
        label: 'Skins',
        added: ['AK-47 | Case Hardened'],
        removed: [],
        updated: ['AK-47 | Redline (image)'],
      },
      { category: 'keys', label: 'Keys', added: [], removed: ['CS:GO Case Key'], updated: [] },
      {
        category: 'collectibles',
        label: 'Collectibles',
        added: [],
        removed: [],
        updated: ['Map Coin → Prototype Map Coin'],
      },
      { category: 'tools', label: 'Tools', added: [], removed: [], updated: ['Storage Unit (id)'] },
    ]);
  });

  it('merges stickers and sticker slabs when both changed the same way', () => {
    const diff = diffInventory(
      emptyInventory(),
      emptyInventory({
        stickers: { '1': entry('Sticker | A') },
        sticker_slabs: { '1': entry('Sticker Slab | A') },
      }),
    );
    expect(diff).toEqual([
      {
        category: 'stickers',
        label: 'Stickers and sticker slabs',
        added: ['Sticker | A'],
        removed: [],
        updated: [],
      },
    ]);
  });
});

describe('buildNotes', () => {
  const base = { repo: 'ByMykel/cs2-inventory-resolver', tag: 'v0.5.1', previousTag: 'v0.5.0' };
  const noCommits = { breaking: [], features: [], fixes: [] };

  it('uses the same layout for code and data changes', () => {
    const notes = buildNotes({
      ...base,
      commits: { breaking: [], features: ['Support genuine skins'], fixes: [] },
      diff: [
        {
          category: 'skins',
          label: 'Skins',
          added: ['AK-47 | Case Hardened'],
          removed: [],
          updated: [],
        },
      ],
    });
    expect(notes).toBe(`## Features

- Support genuine skins

## Item data

| | Added | Removed | Updated |
|---|--:|--:|--:|
| Skins | 1 |  |  |

<details><summary>Added items (1)</summary>

**Skins**

- AK-47 | Case Hardened

</details>

**Full changelog**: [v0.5.0...v0.5.1](https://github.com/ByMykel/cs2-inventory-resolver/compare/v0.5.0...v0.5.1)
`);
  });

  it('cuts long lists', () => {
    const added = Array.from({ length: 30 }, (_, i) => `Sticker | ${i}`);
    const notes = buildNotes({
      ...base,
      commits: noCommits,
      diff: [{ category: 'stickers', label: 'Stickers', added, removed: [], updated: [] }],
    });
    expect(notes).toContain('- Sticker | 24\n- …and 5 more');
    expect(notes).not.toContain('Sticker | 25');
  });

  it('says so when nothing changed', () => {
    expect(buildNotes({ ...base, commits: noCommits, diff: [] })).toMatch(
      /^No changes\.\n\n\*\*Full changelog\*\*/,
    );
  });

  it('has no changelog link on the first release', () => {
    expect(buildNotes({ ...base, previousTag: undefined, commits: noCommits, diff: [] })).toBe(
      'No changes.\n',
    );
  });
});
