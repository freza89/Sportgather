import { RESERVED_SLOTS } from "./constants";

export type SlotKind = "p" | "s" | "t" | "inv" | "k";

/** ID untuk data baru; halamannya sudah dibuat saat build lewat reservedIds. */
export const slotId = (kind: SlotKind, n: number) => `${kind}-baru-${String(n).padStart(2, "0")}`;

export const reservedIds = (kind: SlotKind) =>
  Array.from({ length: RESERVED_SLOTS }, (_, i) => slotId(kind, i + 1));
