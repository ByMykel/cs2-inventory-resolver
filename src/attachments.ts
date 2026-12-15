import { readAttribute } from './attributes.js';
import { localizeRarity, translate } from './naming.js';
import { Attribute } from './schema.js';
import type {
  Attachment,
  InventoryData,
  ItemEntity,
  ItemEntry,
  NameTable,
  RawItem,
} from './types.js';

// Highlights and slabs also have attribute 299, so they go first.
const CHARMS = [
  { attribute: Attribute.HighlightIndex, table: 'highlights', entity: 'highlight' },
  { attribute: Attribute.StickerSlabIndex, table: 'sticker_slabs', entity: 'sticker_slab' },
  { attribute: Attribute.KeychainIndex, table: 'keychains', entity: 'keychain' },
] as const;

const CAN_HAVE_ATTACHMENTS: readonly ItemEntity[] = ['skin', 'weapon', 'agent'];

function attachment(
  entity: Attachment['entity'],
  slot: number,
  id: number,
  entry: ItemEntry | undefined,
  names: NameTable | undefined,
): Attachment {
  const name = entry?.name ?? null;
  return {
    entity,
    slot,
    id,
    name,
    display_name: name && translate(name, names),
    image: entry?.image ?? null,
    rarity: localizeRarity(entry?.rarity ?? null, names),
    marketable: entry?.marketable ?? false,
  };
}

export function resolveAttachments(
  item: RawItem,
  entity: ItemEntity,
  data: InventoryData,
  names?: NameTable,
): Attachment[] {
  if (!CAN_HAVE_ATTACHMENTS.includes(entity)) return [];

  // Agents have patches in their sticker slots.
  const [stickerEntity, stickerTable] =
    entity === 'agent' ? (['patch', data.patches] as const) : (['sticker', data.stickers] as const);

  const attachments = (item.stickers ?? []).flatMap((sticker, i) =>
    sticker.sticker_id
      ? [
          attachment(
            stickerEntity,
            sticker.slot ?? i,
            sticker.sticker_id,
            stickerTable[String(sticker.sticker_id)],
            names,
          ),
        ]
      : [],
  );

  for (const charm of CHARMS) {
    const id = readAttribute(item, charm.attribute);
    if (!id) continue;
    attachments.push(attachment(charm.entity, 0, id, data[charm.table][String(id)], names));
    break;
  }

  return attachments;
}
