import { readAttribute } from './attributes.js';
import { Attribute } from './schema.js';
import type { RawItem, ResolvedItem } from './types.js';

export function resolveRestriction(
  item: RawItem,
): Pick<ResolvedItem, 'restriction' | 'restriction_expires'> {
  const escrow = readAttribute(item, Attribute.TradeProtectedEscrowDate);
  if (escrow === undefined) return { restriction: null, restriction_expires: null };
  // The GC sets the date to 0 while the item is listed on the Market.
  if (escrow === 0) return { restriction: 'market_listed', restriction_expires: null };
  const expires = escrow * 1000;
  // An item kept from earlier in the session still has the date after it passes.
  if (expires <= Date.now()) return { restriction: null, restriction_expires: null };
  return { restriction: 'trade_protected', restriction_expires: new Date(expires).toISOString() };
}
