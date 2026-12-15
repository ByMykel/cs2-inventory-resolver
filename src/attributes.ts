import type { RawItem } from './types.js';

type WithAttributes = Pick<RawItem, 'attribute'>;

/** Read an attribute as a uint32, or `undefined` if the item doesn't have it. */
export function readAttribute(item: WithAttributes, defIndex: number): number | undefined {
  const bytes = item.attribute?.find(a => a.def_index === defIndex)?.value_bytes;
  if (!bytes || bytes.length < 4) return undefined;
  // Not readUInt32LE: Electron's IPC turns a Buffer into a plain Uint8Array.
  return new DataView(bytes.buffer, bytes.byteOffset, 4).getUint32(0, true);
}

export function hasAttribute(item: WithAttributes, defIndex: number): boolean {
  return item.attribute?.some(a => a.def_index === defIndex) ?? false;
}
