import type {RawItem} from './types.js';

type WithAttributes = Pick<RawItem, 'attribute'>;

/**
 * Read an attribute as a uint32, or `undefined` if the item doesn't have it.
 *
 * @example readAttribute(item, 166) // music kit id
 */
export function readAttribute(item: WithAttributes, defIndex: number): number | undefined {
  const bytes = item.attribute?.find(a => a.def_index === defIndex)?.value_bytes;
  if (!bytes || bytes.length < 4) return undefined;
  return bytes.readUInt32LE(0);
}

export function hasAttribute(item: WithAttributes, defIndex: number): boolean {
  return item.attribute?.some(a => a.def_index === defIndex) ?? false;
}
