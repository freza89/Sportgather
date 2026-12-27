import { AlertTriangle, CircleCheck, Info, Inbox, Trophy, type LucideIcon } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import { APP_NAME } from "@/lib/constants";
import { cn } from "@/lib/cn";
import type { Tone } from "@/store/types";
import { Button } from "./button";

export function Logo({ variant = "light" }: { variant?: "light" | "dark" }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <span className="flex size-9 items-center justify-center rounded-icon bg-brand text-ink-inv">
        <Trophy size={20} strokeWidth={1.75} aria-hidden />
      </span>
      <span className={cn("t-logo", variant === "dark" ? "text-ink-inv" : "text-ink")}>{APP_NAME}</span>
    </span>
  );
}

export function Avatar({ initials, photo, square, size = 32 }: { initials: string; photo?: string; square?: boolean; size?: number }) {
  return (
    <span
      aria-hidden
      style={{ width: size, height: size, backgroundImage: photo && `url(${photo})` }}
      className={cn(
        "inline-flex shrink-0 items-center justify-center bg-brand-tint bg-cover bg-center text-brand-dark",
        square ? "rounded-icon" : "rounded-full",
        size >= 56 ? "t-h2" : "t-caption-bold",
      )}
    >
      {!photo && initials}
    </span>
  );
}

const BADGE = {
  success: "bg-success-bg text-success",
  warning: "bg-warning-bg text-warning",
  danger: "bg-danger-bg text-danger",
  info: "bg-info-bg text-info",
  neutral: "bg-canvas text-ink-2",
  brand: "bg-cream text-cream-ink",
  green: "bg-brand-tint text-brand-dark",
};
export type BadgeTone = keyof typeof BADGE;

export function Badge({ tone = "neutral", children }: { tone?: BadgeTone; children: ReactNode }) {
  return (
    <span className={cn("t-caption-bold inline-flex items-center rounded-full px-2.5 py-1 whitespace-nowrap", BADGE[tone])}>
      {children}
    </span>
  );
}

export function Card({ className, tone = "surface", ...rest }: { tone?: "surface" | "navy" } & ComponentProps<"div">) {
  return (
    <div
      className={cn("rounded-card p-5", tone === "navy" ? "bg-navy-900 text-ink-inv" : "border border-line bg-surface", className)}
      {...rest}
    />
  );
}

export function StatCard({ label, value, hint, hintTone = "neutral" }: {
  label: string;
  value: string;
  hint?: string;
  hintTone?: "neutral" | "success" | "warning" | "danger";
}) {
  const color = { neutral: "text-ink-2", success: "text-success", warning: "text-warning", danger: "text-danger" }[hintTone];
  return (
    <Card className="flex flex-col gap-1.5">
      <p className="t-caption text-ink-2">{label}</p>
      <p className="t-stat">{value}</p>
      {hint && <p className={cn("t-caption", color)}>{hint}</p>}
    </Card>
  );
}

const NOTE: Record<Tone, { box: string; icon: LucideIcon }> = {
  success: { box: "bg-success-bg text-success", icon: CircleCheck },
  warning: { box: "bg-warning-bg text-warning", icon: AlertTriangle },
  danger: { box: "bg-danger-bg text-danger", icon: AlertTriangle },
  info: { box: "bg-info-bg text-info", icon: Info },
};

export function Note({ tone = "info", icon, children }: { tone?: Tone; icon?: LucideIcon; children: ReactNode }) {
  const Icon = icon ?? NOTE[tone].icon;
  return (
    <div className={cn("t-small flex gap-2.5 rounded-control px-3.5 py-3", NOTE[tone].box)}>
      <Icon size={18} strokeWidth={1.75} className="shrink-0" aria-hidden />
      <div className="min-w-0">{children}</div>
    </div>
  );
}

export function ProgressBar({ value, max, label, tone }: { value: number; max: number; label: string; tone?: "brand" | "warning" }) {
  const pct = max > 0 ? Math.min(100, (value / max) * 100) : 0;
  const warn = tone ? tone === "warning" : pct >= 90;
  return (
    <div role="progressbar" aria-label={label} aria-valuenow={value} aria-valuemin={0} aria-valuemax={max} className="h-2 overflow-hidden rounded-full bg-line">
      <div className={cn("h-full rounded-full", warn ? "bg-warning" : "bg-brand")} style={{ width: `${pct}%` }} />
    </div>
  );
}

export function ScoreDots({ score, max = 5 }: { score: number; max?: number }) {
  return (
    <span role="img" aria-label={`Skor ${score.toLocaleString("id-ID")} dari ${max}`} className="inline-flex gap-1">
      {Array.from({ length: max }, (_, i) => (
        <span key={i} className={cn("size-2 rounded-full", i < Math.round(score) ? "bg-brand" : "bg-line")} />
      ))}
    </span>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden className={cn("animate-pulse rounded-control bg-line", className)} />;
}

export function EmptyState({ icon: Icon = Inbox, title, desc, children }: { icon?: LucideIcon; title: string; desc?: string; children?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-3 px-6 py-10 text-center">
      <span className="flex size-12 items-center justify-center rounded-control bg-brand-tint text-brand-dark">
        <Icon size={22} strokeWidth={1.75} aria-hidden />
      </span>
      <div className="flex flex-col gap-1">
        <p className="t-h3">{title}</p>
        {desc && <p className="t-small text-ink-2">{desc}</p>}
      </div>
      {children && <div className="flex flex-wrap justify-center gap-2">{children}</div>}
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div role="alert" className="flex flex-col items-center gap-3 px-6 py-8 text-center">
      <AlertTriangle size={22} strokeWidth={1.75} className="text-danger" aria-hidden />
      <p className="t-small text-ink-2">{message}</p>
      <Button variant="secondary" onClick={onRetry}>Muat ulang</Button>
    </div>
  );
}
