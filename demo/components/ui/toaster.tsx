"use client";
import { AlertTriangle, CircleCheck, Info, X } from "lucide-react";
import { useToasts } from "@/store/toast";
import { cn } from "@/lib/cn";
import { IconButton } from "./button";

const ICON = { success: CircleCheck, info: Info, warning: AlertTriangle, danger: AlertTriangle };
const CHIP = {
  success: "bg-success-bg text-success",
  info: "bg-info-bg text-info",
  warning: "bg-warning-bg text-warning",
  danger: "bg-danger-bg text-danger",
};

export function Toaster() {
  const { items, dismiss } = useToasts();
  return (
    <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-4 top-4 z-[70] flex flex-col items-center gap-2 print:hidden">
      {items.map((t) => {
        const Icon = ICON[t.tone];
        return (
          <div key={t.id} className="pointer-events-auto flex w-full max-w-[400px] items-center gap-3 rounded-control border border-navy-700 bg-navy-900 py-1.5 pr-1.5 pl-3 text-ink-inv">
            <span className={cn("flex size-7 shrink-0 items-center justify-center rounded-full", CHIP[t.tone])}>
              <Icon size={18} strokeWidth={1.75} aria-hidden />
            </span>
            <p className="t-medium min-w-0 flex-1 py-1.5">{t.message}</p>
            {t.action && (
              <button
                type="button"
                className="t-button h-10 rounded-control px-2 underline underline-offset-4"
                onClick={() => {
                  t.action?.onClick();
                  dismiss(t.id);
                }}
              >
                {t.action.label}
              </button>
            )}
            <IconButton label="Tutup pemberitahuan" className="text-navy-muted" onClick={() => dismiss(t.id)}>
              <X size={18} strokeWidth={1.75} aria-hidden />
            </IconButton>
          </div>
        );
      })}
    </div>
  );
}
