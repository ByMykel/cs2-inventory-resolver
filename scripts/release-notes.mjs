// Release notes for every release, manual or from the daily data update.
//
//   node scripts/release-notes.mjs <tag> [previous tag]
//
// The tag must exist. Without a previous tag, it uses the one before <tag>.

import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';

const CATEGORIES = {
  skins: 'Skins',
  base_weapons: 'Weapons',
  stickers: 'Stickers',
  sticker_slabs: 'Sticker slabs',
  patches: 'Patches',
  graffiti: 'Graffiti',
  keychains: 'Charms',
  highlights: 'Souvenir charms',
  music_kits: 'Music kits',
  agents: 'Agents',
  crates: 'Crates',
  keys: 'Keys',
  collectibles: 'Collectibles',
  tools: 'Tools',
  pets: 'Pets',
};

const MAX_LISTED = 25;

const COMMIT = /^(\w+)(?:\([^)]*\))?(!)?: (.+)$/;

/** Sort commit subjects into sections. Anything that isn't a user-facing change is skipped. */
export function groupCommits(subjects) {
  const groups = {breaking: [], features: [], fixes: []};
  for (const subject of subjects) {
    const match = COMMIT.exec(subject);
    if (!match) continue;
    const [, type, bang, description] = match;
    const line = description[0].toUpperCase() + description.slice(1);
    if (bang) groups.breaking.push(line);
    else if (type === 'feat') groups.features.push(line);
    else if (type === 'fix' || type === 'perf') groups.fixes.push(line);
  }
  return groups;
}

// skins is keyed by def_index, then paint_index. Everything else by one id.
function flatten(category, table = {}) {
  if (category !== 'skins') return new Map(Object.entries(table));
  const flat = new Map();
  for (const [defIndex, paints] of Object.entries(table)) {
    for (const [paintIndex, item] of Object.entries(paints)) flat.set(`${defIndex}/${paintIndex}`, item);
  }
  return flat;
}

function changedFields(before, after) {
  return ['name', 'image', 'rarity', 'marketable'].filter(
    field => JSON.stringify(before[field]) !== JSON.stringify(after[field]),
  );
}

export function diffInventory(oldData, newData) {
  const categories = [...new Set([...Object.keys(CATEGORIES), ...Object.keys(oldData), ...Object.keys(newData)])];
  const diff = [];
  for (const category of categories) {
    const before = flatten(category, oldData[category]);
    const after = flatten(category, newData[category]);
    let added = [...after].filter(([key]) => !before.has(key)).map(([, item]) => item.name);
    let removed = [...before].filter(([key]) => !after.has(key)).map(([, item]) => item.name);
    // Same name under a new id: upstream renumbered it, it wasn't really removed.
    const moved = added.filter(name => removed.includes(name));
    added = added.filter(name => !moved.includes(name));
    removed = removed.filter(name => !moved.includes(name));
    const updated = [...after]
      .filter(([key]) => before.has(key))
      .map(([key, item]) => ({item, before: before.get(key), fields: changedFields(before.get(key), item)}))
      .filter(change => change.fields.length)
      .map(({item, before: old, fields}) =>
        fields.includes('name') ? `${old.name} → ${item.name}` : `${item.name} (${fields.join(', ')})`,
      )
      .concat(moved.map(name => `${name} (id)`));
    if (added.length || removed.length || updated.length) {
      diff.push({category, label: CATEGORIES[category] ?? category, added, removed, updated});
    }
  }
  return foldSlabs(diff);
}

// Every sticker has a sticker slab with the same name, so new stickers show up
// twice. Merge both rows when they changed the same way.
function foldSlabs(diff) {
  const stickers = diff.find(d => d.category === 'stickers');
  const slabs = diff.find(d => d.category === 'sticker_slabs');
  if (!stickers || !slabs) return diff;
  const same = ['added', 'removed', 'updated'].every(k => stickers[k].length === slabs[k].length);
  if (!same) return diff;
  stickers.label = 'Stickers and sticker slabs';
  return diff.filter(d => d !== slabs);
}

function list(title, rows, field) {
  const groups = rows.filter(row => row[field].length);
  if (!groups.length) return [];
  const total = groups.reduce((n, row) => n + row[field].length, 0);
  const lines = ['', `<details><summary>${title} (${total.toLocaleString('en-US')})</summary>`];
  for (const row of groups) {
    lines.push('', `**${row.label}**`, '');
    lines.push(...row[field].slice(0, MAX_LISTED).map(name => `- ${name}`));
    const more = row[field].length - MAX_LISTED;
    if (more > 0) lines.push(`- …and ${more.toLocaleString('en-US')} more`);
  }
  lines.push('', '</details>');
  return lines;
}

export function buildNotes({commits, diff, repo, tag, previousTag}) {
  const lines = [];
  const section = (title, items) => {
    if (!items.length) return;
    lines.push(`## ${title}`, '', ...items.map(item => `- ${item}`), '');
  };

  section('Breaking changes', commits.breaking);
  section('Features', commits.features);
  section('Fixes', commits.fixes);

  if (diff?.length) {
    const count = n => (n ? n.toLocaleString('en-US') : '');
    lines.push('## Item data', '', '| | Added | Removed | Updated |', '|---|--:|--:|--:|');
    for (const row of diff) {
      lines.push(`| ${row.label} | ${count(row.added.length)} | ${count(row.removed.length)} | ${count(row.updated.length)} |`);
    }
    lines.push(...list('Added items', diff, 'added'));
    lines.push(...list('Removed items', diff, 'removed'));
    lines.push(...list('Updated items', diff, 'updated'));
    lines.push('');
  }

  if (!lines.length) lines.push('No changes.', '');

  if (previousTag) {
    lines.push(`**Full changelog**: [${previousTag}...${tag}](https://github.com/${repo}/compare/${previousTag}...${tag})`);
  }
  return lines.join('\n').trim() + '\n';
}

function git(...args) {
  return execFileSync('git', args, {encoding: 'utf8', maxBuffer: 256 * 1024 * 1024}).trim();
}

function inventoryAt(ref) {
  return JSON.parse(git('show', `${ref}:data/inventory.json`));
}

function main() {
  const [tag, previousArg] = process.argv.slice(2);
  if (!tag) {
    console.error('usage: node scripts/release-notes.mjs <tag> [previous tag]');
    process.exit(1);
  }

  let previousTag = previousArg;
  if (!previousTag) {
    try {
      previousTag = git('describe', '--tags', '--abbrev=0', `${tag}^`);
    } catch {
      previousTag = undefined; // first release
    }
  }

  const range = previousTag ? `${previousTag}..${tag}` : tag;
  const commits = groupCommits(git('log', '--format=%s', range).split('\n').filter(Boolean));
  const diff = previousTag ? diffInventory(inventoryAt(previousTag), inventoryAt(tag)) : [];
  const {url} = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')).repository;
  const repo = url.match(/github\.com\/(.+?)(?:\.git)?$/)[1];

  process.stdout.write(buildNotes({commits, diff, repo, tag, previousTag}));
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) main();
