import Link from "next/link";
import { LoaderCircle } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";

const VARIANTS = {
  primary: "bg-brand text-ink-inv hover:bg-brand-dark",
  secondary: "bg-surface text-ink border border-line hover:bg-canvas",
  ghost: "text-brand-dark hover:bg-brand-tint",
  dark: "bg-navy-900 text-ink-inv hover:bg-navy-700",
  danger: "bg-danger-bg text-danger border border-danger-bg hover:border-danger",
};
export type ButtonVariant = keyof typeof VARIANTS;

const base =
  "t-button inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-control px-[18px] whitespace-nowrap transition-colors";

interface Common {
  variant?: ButtonVariant;
  block?: boolean;
  children: ReactNode;
}

export function Button({
  variant = "primary", block, loading, disabled, className, children, type = "button", ...rest
}: Common & { loading?: boolean } & ComponentProps<"button">) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn(base, VARIANTS[variant], block && "w-full", "disabled:pointer-events-none", !loading && "disabled:opacity-50", className)}
      {...rest}
    >
      {loading && <LoaderCircle size={18} strokeWidth={1.75} className="animate-spin" aria-hidden />}
      {children}
    </button>
  );
}

export function ButtonLink({ variant = "primary", block, className, children, ...rest }: Common & ComponentProps<typeof Link>) {
  return (
    <Link className={cn(base, VARIANTS[variant], block && "w-full", className)} {...rest}>
      {children}
    </Link>
  );
}

/** Tombol ikon 40 px; `label` wajib untuk pembaca layar. */
export function IconButton({ label, className, children, ...rest }: { label: string } & ComponentProps<"button">) {
  return (
    <button
      type="button"
      aria-label={label}
      className={cn("inline-flex size-10 shrink-0 items-center justify-center rounded-control", className)}
      {...rest}
    >
      {children}
    </button>
  );
}
