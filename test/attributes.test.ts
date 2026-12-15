import { describe, expect, it } from 'vitest';
import { readAttribute, hasAttribute } from '../src/attributes.js';
import { attr } from './helpers.js';

describe('readAttribute', () => {
  it('decodes a uint32 LE value', () => {
    expect(readAttribute({ attribute: [attr(166, 42)] }, 166)).toBe(42);
  });

  it('finds the right attribute among several', () => {
    const item = { attribute: [attr(100, 1), attr(166, 99), attr(200, 3)] };
    expect(readAttribute(item, 166)).toBe(99);
  });

  it('decodes 0 and the uint32 maximum', () => {
    expect(readAttribute({ attribute: [attr(166, 0)] }, 166)).toBe(0);
    expect(readAttribute({ attribute: [attr(166, 0xffffffff)] }, 166)).toBe(0xffffffff);
  });

  it('reads only the first 4 bytes of a longer buffer', () => {
    const value_bytes = Buffer.alloc(8);
    value_bytes.writeUInt32LE(123, 0);
    value_bytes.writeUInt32LE(999, 4);
    expect(readAttribute({ attribute: [{ def_index: 166, value_bytes }] }, 166)).toBe(123);
  });

  it.each([
    ['the attribute array is missing', {}],
    ['the attribute array is empty', { attribute: [] }],
    ['the attribute is not there', { attribute: [attr(80, 1)] }],
    ['value_bytes is missing', { attribute: [{ def_index: 166 }] }],
    [
      'value_bytes is shorter than 4 bytes',
      { attribute: [{ def_index: 166, value_bytes: Buffer.from([1, 2]) }] },
    ],
  ])('returns undefined when %s', (_, item) => {
    expect(readAttribute(item, 166)).toBeUndefined();
  });
});

describe('hasAttribute', () => {
  it('is true whatever the value, even without value_bytes', () => {
    expect(hasAttribute({ attribute: [attr(80, 0)] }, 80)).toBe(true);
    expect(hasAttribute({ attribute: [{ def_index: 80 }] }, 80)).toBe(true);
  });

  it('is false when the attribute is absent', () => {
    expect(hasAttribute({}, 80)).toBe(false);
    expect(hasAttribute({ attribute: [attr(140, 1)] }, 80)).toBe(false);
  });

  it('reads a plain Uint8Array, as Electron IPC sends it', () => {
    expect(
      readAttribute(
        { attribute: [{ def_index: 166, value_bytes: new Uint8Array([3, 0, 0, 0]) }] },
        166,
      ),
    ).toBe(3);
  });

  it('reads a Buffer that is a slice of a bigger one', () => {
    const slice = Buffer.from([9, 9, 3, 0, 0, 0]).subarray(2);
    expect(readAttribute({ attribute: [{ def_index: 166, value_bytes: slice }] }, 166)).toBe(3);
  });
});
