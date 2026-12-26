"use client";
import type { ComponentProps, KeyboardEvent } from "react";
import { cn } from "@/lib/cn";

/** Chip filter: aktif = navy. Tampak setinggi 30 px sesuai Figma, area sentuhnya 40 px. */
export function Chip({ active, className, children, ...rest }: { active?: boolean } & ComponentProps<"button">) {
  return (
    <button type="button" aria-pressed={!!active} className={cn("group flex h-10 shrink-0 items-center rounded-full", className)} {...rest}>
      <span
        className={cn(
          "t-caption-bold inline-flex h-[30px] items-center rounded-full border px-3 whitespace-nowrap",
          active ? "border-navy-900 bg-navy-900 text-ink-inv" : "border-line bg-surface text-ink-2 group-hover:bg-canvas",
        )}
      >
        {children}
      </span>
    </button>
  );
}

export interface TabDef<T extends string> {
  value: T;
  label: string;
}

export function Tabs<T extends string>({ label, tabs, value, onChange }: {
  label: string;
  tabs: TabDef<T>[];
  value: T;
  onChange: (next: T) => void;
}) {
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const i = (tabs.findIndex((t) => t.value === value) + step + tabs.length) % tabs.length;
    onChange(tabs[i].value);
    (e.currentTarget.children[i] as HTMLElement).focus();
  };
  return (
    <div role="tablist" aria-label={label} onKeyDown={onKeyDown} className="flex gap-6 overflow-x-auto border-b border-line">
      {tabs.map((t) => (
        <button
          key={t.value}
          type="button"
          role="tab"
          aria-selected={t.value === value}
          tabIndex={t.value === value ? 0 : -1}
          onClick={() => onChange(t.value)}
          className={cn(
            "t-button h-11 border-b-2 whitespace-nowrap -outline-offset-2",
            t.value === value ? "border-brand text-brand-dark" : "border-transparent text-ink-2 hover:text-ink",
          )}
        >
          {t.label}
        </button>
      ))}
    </div>
  );
}
