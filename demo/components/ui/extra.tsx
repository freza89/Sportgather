"use client";
import * as DM from "@radix-ui/react-dropdown-menu";
import { Check, ChevronRight, MoreHorizontal, Upload, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { useId, useRef, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { usePhoneFrame } from "@/components/shell/phone-frame";
import { Badge, type BadgeTone } from "./display";

/** Label kiri, nilai kanan. */
export function KV({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <span className="t-small shrink-0 text-ink-2">{label}</span>
      <span className="t-medium text-right">{children}</span>
    </div>
  );
}

const ICON_TONE = {
  green: "bg-brand-tint text-brand-dark",
  success: "bg-success-bg text-success",
  danger: "bg-danger-bg text-danger",
  plain: "bg-surface text-brand-dark",
};
export function IconBox({ icon: Icon, tone = "green", size = 34 }: { icon: LucideIcon; tone?: keyof typeof ICON_TONE; size?: number }) {
  return (
    <span style={{ width: size, height: size }} className={cn("inline-flex shrink-0 items-center justify-center rounded-icon", ICON_TONE[tone])}>
      <Icon size={18} strokeWidth={1.75} aria-hidden />
    </span>
  );
}

/** Baris kartu yang bisa diketuk: ikon, dua baris teks, dan elemen kanan. */
export function RowCard({ lead, title, sub, right, href, onClick, selected, chevron = true }: {
  lead?: ReactNode;
  title: ReactNode;
  sub?: ReactNode;
  right?: ReactNode;
  href?: string;
  onClick?: () => void;
  selected?: boolean;
  chevron?: boolean;
}) {
  const cls = cn(
    "flex w-full items-center gap-3 rounded-card bg-surface px-3.5 py-3.5 text-left",
    selected ? "outline-2 -outline-offset-2 outline-brand" : "border border-line",
    (href || onClick) && "hover:bg-canvas",
  );
  const body = (
    <>
      {lead}
      <span className="min-w-0 flex-1">
        <span className="t-medium block">{title}</span>
        {sub && <span className="t-caption block text-ink-2">{sub}</span>}
      </span>
      {right}
      {chevron && (href || onClick) && <ChevronRight size={18} strokeWidth={1.75} className="shrink-0 text-ink-2" aria-hidden />}
    </>
  );
  if (href) return <Link href={href} className={cls}>{body}</Link>;
  if (onClick) return <button type="button" aria-pressed={selected} onClick={onClick} className={cls}>{body}</button>;
  return <div className={cls}>{body}</div>;
}

export interface MenuItem {
  label: string;
  onSelect: () => void;
  danger?: boolean;
  disabled?: boolean;
}
export function MoreMenu({ label, items }: { label: string; items: MenuItem[] }) {
  return (
    <DM.Root modal={false}>
      <DM.Trigger aria-label={label} onClick={(e) => e.stopPropagation()} className="inline-flex size-10 items-center justify-center rounded-control text-ink-2 hover:bg-canvas">
        <MoreHorizontal size={18} strokeWidth={1.75} aria-hidden />
      </DM.Trigger>
      <DM.Portal>
        <DM.Content align="end" sideOffset={4} onClick={(e) => e.stopPropagation()} className="z-[60] min-w-48 rounded-control border border-line bg-surface p-1.5">
          {items.map((i) => (
            <DM.Item
              key={i.label}
              disabled={i.disabled}
              onSelect={i.onSelect}
              className={cn("t-medium flex h-10 cursor-pointer items-center rounded-icon px-3 outline-none data-[disabled]:cursor-default data-[disabled]:opacity-50 data-[highlighted]:bg-canvas", i.danger && "text-danger")}
            >
              {i.label}
            </DM.Item>
          ))}
        </DM.Content>
      </DM.Portal>
    </DM.Root>
  );
}

export function Checkbox({ label, checked, onChange, hideLabel, disabled }: { label: ReactNode; checked: boolean; onChange: (v: boolean) => void; hideLabel?: boolean; disabled?: boolean }) {
  return (
    <label className={cn("flex min-h-10 cursor-pointer items-center gap-3", hideLabel && "min-w-10 justify-center")}>
      <input type="checkbox" checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} className="peer sr-only" />
      <span className={cn("flex size-5 shrink-0 items-center justify-center rounded-[6px] border peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand-dark peer-disabled:opacity-50", checked ? "border-brand bg-brand text-ink-inv" : "border-ink-3 bg-surface")}>
        {checked && <Check size={14} strokeWidth={2.5} aria-hidden />}
      </span>
      <span className={cn("t-small", hideLabel && "sr-only")}>{label}</span>
    </label>
  );
}

/** Pilihan tunggal berbentuk kartu. */
export function RadioCard({ name, checked, onChange, title, desc, icon, dot, className }: {
  name: string;
  checked: boolean;
  onChange: () => void;
  title: string;
  desc?: string;
  icon?: LucideIcon;
  dot?: boolean;
  className?: string;
}) {
  return (
    <label className={cn("relative flex cursor-pointer items-center gap-3 rounded-control border px-3.5 py-3.5 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-brand-dark", checked ? "border-brand bg-brand-tint" : "border-line bg-surface", className)}>
      <input type="radio" name={name} checked={checked} onChange={onChange} className="sr-only" />
      {icon && <IconBox icon={icon} tone={checked ? "plain" : "green"} />}
      <span className="min-w-0 flex-1">
        <span className="t-medium block">{title}</span>
        {desc && <span className="t-caption block text-ink-2">{desc}</span>}
      </span>
      {dot ? (
        <span className={cn("flex size-[18px] shrink-0 items-center justify-center rounded-full border", checked ? "border-[5px] border-brand bg-surface" : "border-ink-3")} />
      ) : (
        checked && <Check size={18} strokeWidth={1.75} className="shrink-0 text-brand-dark" aria-hidden />
      )}
    </label>
  );
}

export function Stepper({ steps, current }: { steps: string[]; current: number }) {
  return (
    <ol className="flex flex-wrap items-center gap-2" aria-label="Langkah">
      {steps.map((s, i) => (
        <li key={s} className="flex items-center gap-2" aria-current={i === current ? "step" : undefined}>
          {i > 0 && <span className="h-px w-6 bg-line" aria-hidden />}
          <span className={cn("t-caption-bold inline-flex h-[30px] items-center gap-1.5 rounded-full border px-3", i === current ? "border-navy-900 bg-navy-900 text-ink-inv" : "border-line bg-surface text-ink-2")}>
            {i < current ? <Check size={14} strokeWidth={2.5} className="text-brand-dark" aria-label="Selesai" /> : <span>{i + 1}</span>}
            {s}
          </span>
        </li>
      ))}
    </ol>
  );
}

export function Dropzone({ title, hint, accept, fileName, onFile, error }: { title: string; hint: string; accept: string; fileName?: string; onFile: (f: File) => void; error?: string }) {
  const id = useId();
  const pick = (f?: File | null) => f && onFile(f);
  return (
    <div>
      <label
        htmlFor={id}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          pick(e.dataTransfer.files[0]);
        }}
        className={cn("flex cursor-pointer items-center gap-3.5 rounded-control border border-dashed bg-surface p-4 focus-within:outline-2 focus-within:outline-brand-dark hover:bg-canvas", error ? "border-danger" : "border-ink-3")}
      >
        <IconBox icon={fileName ? Check : Upload} tone={fileName ? "success" : "green"} size={40} />
        <span className="min-w-0">
          <span className="t-medium block truncate">{fileName || title}</span>
          <span className="t-caption block text-ink-2">{fileName ? "Ketuk untuk mengganti" : hint}</span>
        </span>
        <input id={id} type="file" accept={accept} className="sr-only" onChange={(e) => pick(e.target.files?.[0])} />
      </label>
      {error && <p className="t-caption mt-1.5 text-danger">{error}</p>}
    </div>
  );
}

/** Enam kotak kode; mengetik, menghapus, dan menempel ditangani satu input tersembunyi. */
export function OtpInput({ value, onChange, error, autoFocus }: { value: string; onChange: (v: string) => void; error?: boolean; autoFocus?: boolean }) {
  const ref = useRef<HTMLInputElement>(null);
  return (
    <div className="group relative" onClick={() => ref.current?.focus()}>
      <input
        ref={ref}
        autoFocus={autoFocus}
        aria-label="Kode OTP 6 digit"
        aria-invalid={error || undefined}
        inputMode="numeric"
        autoComplete="one-time-code"
        value={value}
        onChange={(e) => onChange(e.target.value.replace(/\D/g, "").slice(0, 6))}
        className="absolute inset-0 z-10 w-full cursor-text opacity-0"
      />
      <div className="grid grid-cols-6 gap-2" aria-hidden>
        {Array.from({ length: 6 }, (_, i) => (
          <span
            key={i}
            className={cn(
              "t-h1 flex h-[60px] items-center justify-center rounded-control border bg-canvas",
              error ? "border-danger bg-danger-bg text-danger" : i === Math.min(value.length, 5) ? "border-line group-focus-within:border-2 group-focus-within:border-brand group-focus-within:bg-surface" : "border-line",
            )}
          >
            {value[i]}
          </span>
        ))}
      </div>
    </div>
  );
}

export function StatusLegend({ items }: { items: { className: string; label: string }[] }) {
  return (
    <ul className="flex flex-wrap gap-4">
      {items.map((i) => (
        <li key={i.label} className="t-caption flex items-center gap-1.5 text-ink-2">
          <span className={cn("size-3 rounded-[4px] border border-line", i.className)} aria-hidden /> {i.label}
        </li>
      ))}
    </ul>
  );
}

/** Batang satu seri dengan label langsung; batang terbanyak disorot. */
export function BarChart({ data, unit, onSelect }: { data: { key: string; label: string; value: number }[]; unit: string; onSelect: (key: string) => void }) {
  const max = Math.max(1, ...data.map((d) => d.value));
  const top = data.findIndex((d) => d.value === max);
  return (
    <div className="flex h-[230px] items-end justify-center gap-7">
      {data.map((d, i) => (
        <button
          key={d.key}
          type="button"
          onClick={() => onSelect(d.key)}
          aria-label={`${d.label}: ${d.value} ${unit}. Lihat daftar`}
          className="group relative flex h-full w-14 flex-col items-center justify-end gap-2 rounded-icon"
        >
          <span className="t-caption-bold pointer-events-none absolute -top-1 hidden rounded-icon bg-navy-900 px-2.5 py-1.5 whitespace-nowrap text-ink-inv group-hover:block group-focus-visible:block" aria-hidden>
            Lihat {d.value} {unit}
          </span>
          <span className="t-caption-bold text-ink-2">{d.value}</span>
          <span style={{ height: Math.max(4, (d.value / max) * 170) }} className={cn("w-full rounded-t-icon transition-colors", i === top ? "bg-brand group-hover:bg-brand-dark" : "bg-navy-700 group-hover:bg-ink-2")} />
          <span className="t-caption text-ink-2">{d.label}</span>
        </button>
      ))}
    </div>
  );
}

export function CompareBox({ label, title, sub, badge }: { label: string; title: string; sub: string; badge?: [BadgeTone, string] }) {
  return (
    <div className="flex flex-1 flex-col items-start gap-1.5 rounded-control bg-canvas p-4">
      <p className="t-caption-bold text-ink-2">{label}</p>
      <p className="t-h3">{title}</p>
      <p className="t-small text-ink-2">{sub}</p>
      {badge && <Badge tone={badge[0]}>{badge[1]}</Badge>}
    </div>
  );
}

/** Dipakai bila komponen perlu tahu apakah ia berada di layar mobile. */
export const useIsMobileScreen = () => usePhoneFrame() !== null;
