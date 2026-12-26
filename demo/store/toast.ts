import { create } from "zustand";
import type { Tone } from "./types";

export interface ToastItem {
  id: string;
  tone: Tone;
  message: string;
  action?: { label: string; onClick: () => void };
}

interface ToastState {
  items: ToastItem[];
  dismiss: (id: string) => void;
}

export const useToasts = create<ToastState>((set) => ({
  items: [],
  dismiss: (id) => set((s) => ({ items: s.items.filter((t) => t.id !== id) })),
}));

/** Tampil 5 detik; `action` dipakai untuk Urungkan. */
export function toast(message: string, opts: { tone?: Tone; action?: ToastItem["action"] } = {}) {
  const id = crypto.randomUUID();
  useToasts.setState((s) => ({
    items: [...s.items.slice(-2), { id, message, tone: opts.tone ?? "success", action: opts.action }],
  }));
  setTimeout(() => useToasts.getState().dismiss(id), 5000);
}
