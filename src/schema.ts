// Ids from CS2's items_game. Names in comments are the ones in items_game.txt.

export const Attribute = {
  /** `kill eater` */
  StatTrak: 80,
  /** `tournament event team1 id` */
  Souvenir: 140,
  /** `music id` */
  MusicIndex: 166,
  /** `spray tint id`. `0` is a real tint. */
  GraffitiTint: 233,
  /** `pet id` */
  PetId: 296,
  /** `keychain slot 0 id`. Sticker slabs also have it, always `37`. */
  KeychainIndex: 299,
  /** `trade protected escrow date` */
  TradeProtectedEscrowDate: 312,
  /** `keychain slot 0 highlight` */
  HighlightIndex: 314,
  /** `keychain slot 0 sticker` */
  StickerSlabIndex: 321,
} as const;

export const DefIndex = {
  Sticker: 1209,
  /** A `keychain` item in items_game. */
  StickerSlab: 1355,
  Patch: 4609,
  StorageUnit: 1201,
  Pet: 4681,
} as const;

export const Quality = {
  /** Only the P250 | X-Ray. */
  Genuine: 1,
  /** ★ knives and gloves. */
  Unusual: 3,
} as const;

export const Origin = {
  /** `Timed Drop` in Valve's origin list. The default music kits have it. */
  TimedDrop: 0,
} as const;
