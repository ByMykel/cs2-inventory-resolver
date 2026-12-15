import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { resolveRestriction } from '../src/restriction.js';
import { attr } from './helpers.js';

describe('resolveRestriction', () => {
  beforeEach(() => vi.useFakeTimers({ now: new Date('2026-06-01T00:00:00Z') }));
  afterEach(() => vi.useRealTimers());

  it('is null when attribute 312 is absent', () => {
    expect(resolveRestriction({ def_index: 7 })).toEqual({
      restriction: null,
      restriction_expires: null,
    });
  });

  it('is market_listed, without expiry, when attribute 312 is 0', () => {
    expect(resolveRestriction({ def_index: 7, attribute: [attr(312, 0)] })).toEqual({
      restriction: 'market_listed',
      restriction_expires: null,
    });
  });

  it('is trade_protected until the date in attribute 312', () => {
    // 1781161200 = 2026-06-11T07:00:00.000Z
    expect(resolveRestriction({ def_index: 7, attribute: [attr(312, 1781161200)] })).toEqual({
      restriction: 'trade_protected',
      restriction_expires: '2026-06-11T07:00:00.000Z',
    });
  });

  it('is null once the date in attribute 312 has passed', () => {
    vi.setSystemTime(new Date('2026-06-11T07:00:00Z'));
    expect(resolveRestriction({ def_index: 7, attribute: [attr(312, 1781161200)] })).toEqual({
      restriction: null,
      restriction_expires: null,
    });
  });

  it('ignores a malformed attribute 312', () => {
    const item = { def_index: 7, attribute: [{ def_index: 312, value_bytes: Buffer.from([1]) }] };
    expect(resolveRestriction(item).restriction).toBeNull();
  });
});
