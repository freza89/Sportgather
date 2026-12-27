import { useSyncExternalStore } from "react";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { STORAGE_KEY } from "@/lib/constants";
import { freshSeed, STARTER_NOTIFICATIONS } from "./seed";
import { slotId, type SlotKind } from "@/lib/ids";
import type {
  Attendance, AuditEntry, BillingSettings, KuRule, Notification, Role, SeedData, WaMessage,
} from "./types";

interface RuntimeData {
  role: Role | null;
  activeChildId: string;
  kuRule: KuRule;
  attendance: Attendance[];
  /** ID sesi yang absensinya tersimpan di perangkat dan belum terkirim. */
  pendingSync: string[];
  /** Sama, untuk penilaian sesi. */
  pendingScores: string[];
  waInbox: WaMessage[];
  auditLog: AuditEntry[];
  offlineMode: boolean;
  emptyStateDemo: boolean;
  startFromLogin: boolean;
  failDemo: boolean;
  notifications: Notification[];
  billing: BillingSettings;
  paymentMethod: string;
  /** Isian yang belum dikirim, disimpan otomatis per formulir. */
  drafts: Record<string, unknown>;
  counters: Partial<Record<SlotKind, number>>;
}

interface Actions {
  setRole: (role: Role) => void;
  setActiveChild: (playerId: string) => void;
  setKuRule: (rule: KuRule) => void;
  setOfflineMode: (on: boolean) => void;
  setEmptyStateDemo: (on: boolean) => void;
  setStartFromLogin: (on: boolean) => void;
  setFailDemo: (on: boolean) => void;
  setDraft: (key: string, value: unknown) => void;
  notify: (role: Role, text: string, href: string) => void;
  markNotificationsRead: (role: Role) => void;
  nextId: (kind: SlotKind) => string;
  pushWa: (msg: Pick<WaMessage, "to" | "toName" | "text" | "kind">) => void;
  markWaRead: () => void;
  addAudit: (entry: Omit<AuditEntry, "at">) => void;
  resetDemo: () => void;
}

export type DemoState = SeedData & RuntimeData & Actions;

function initialData(): SeedData & RuntimeData {
  const seed = freshSeed();
  return {
    ...seed,
    role: null,
    activeChildId: seed.demoUsers.parent.children[0],
    kuRule: seed._meta.kuRule,
    attendance: [],
    pendingSync: [],
    pendingScores: [],
    waInbox: [],
    auditLog: [],
    offlineMode: false,
    emptyStateDemo: false,
    startFromLogin: false,
    failDemo: false,
    notifications: STARTER_NOTIFICATIONS,
    billing: { issueDay: "Setiap tanggal 1", dueDay: "Tanggal 10", reminders: "H-3, H+0, H+7" },
    paymentMethod: "Virtual Account BCA",
    drafts: {},
    counters: {},
  };
}

/** Tanggal selalu "hari ini" versi demo; hanya jamnya yang mengikuti perangkat. */
export function demoNow(today: string) {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${today}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export const useDemo = create<DemoState>()(
  persist(
    (set, get) => ({
      ...initialData(),
      setRole: (role) => set({ role }),
      setActiveChild: (activeChildId) => set({ activeChildId }),
      setKuRule: (kuRule) => set({ kuRule }),
      setOfflineMode: (offlineMode) => set({ offlineMode }),
      setEmptyStateDemo: (emptyStateDemo) => set({ emptyStateDemo }),
      setStartFromLogin: (startFromLogin) => set({ startFromLogin }),
      setFailDemo: (failDemo) => set({ failDemo }),
      setDraft: (key, value) => set((s) => ({ drafts: { ...s.drafts, [key]: value } })),
      notify: (role, text, href) =>
        set((s) => ({
          notifications: [{ id: crypto.randomUUID(), role, text, href, at: demoNow(s._meta.today), read: false }, ...s.notifications],
        })),
      markNotificationsRead: (role) =>
        set((s) => ({ notifications: s.notifications.map((n) => (n.role === role ? { ...n, read: true } : n)) })),
      nextId: (kind) => {
        const n = (get().counters[kind] ?? 0) + 1;
        set((s) => ({ counters: { ...s.counters, [kind]: n } }));
        return slotId(kind, n);
      },
      pushWa: (msg) =>
        set((s) => ({
          waInbox: [{ ...msg, id: crypto.randomUUID(), at: demoNow(s._meta.today), read: false }, ...s.waInbox],
        })),
      markWaRead: () => set((s) => ({ waInbox: s.waInbox.map((m) => (m.read ? m : { ...m, read: true })) })),
      addAudit: (entry) =>
        set((s) => ({ auditLog: [{ ...entry, at: demoNow(s._meta.today) }, ...s.auditLog] })),
      resetDemo: () => set((s) => ({ ...initialData(), role: s.role })),
    }),
    {
      name: STORAGE_KEY,
      version: 16,
      storage: createJSONStorage(() => localStorage),
      skipHydration: true, // dimuat oleh StoreHydrator setelah mount agar HTML statis cocok
      migrate: () => initialData() as DemoState, // bentuk data berubah: mulai dari seed
    },
  ),
);

export const actorLabel = () => `${actor().name} (${useDemo.getState().role === "owner" ? "Owner" : "Admin"})`;

/** Staf yang sedang memakai portal. */
export function actor() {
  const s = useDemo.getState();
  const id = s.role === "admin" ? s.demoUsers.admin : s.role === "coach" ? s.demoUsers.coach : s.demoUsers.owner;
  return { id, name: s.staff.find((u) => u.id === id)?.name ?? "Owner" };
}

export function useHydrated() {
  return useSyncExternalStore(
    (cb) => useDemo.persist.onFinishHydration(cb),
    () => useDemo.persist.hasHydrated(),
    () => false,
  );
}

/** Tanggal acuan KU = kompetisi yang ditandai acuan utama. */
export const selectAcuan = (s: DemoState) =>
  s.competitions.find((c) => c.status === "primary")?.acuan ?? s._meta.acuanUtama;
