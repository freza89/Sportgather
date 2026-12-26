"use client";
import { ChevronDown } from "lucide-react";
import { useId, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/cn";

const field = (error?: string) =>
  cn(
    "t-body w-full rounded-control border bg-surface px-3.5 text-ink placeholder:text-ink-3 disabled:bg-canvas disabled:text-ink-2",
    error ? "border-danger" : "border-line",
  );

interface FieldProps {
  label: string;
  hint?: string;
  error?: string;
}

function Field({ id, label, hint, error, children }: FieldProps & { id: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="t-caption-bold text-ink-2">{label}</label>
      {children}
      {(error || hint) && (
        <p id={`${id}-msg`} className={cn("t-caption", error ? "text-danger" : "text-ink-2")}>{error || hint}</p>
      )}
    </div>
  );
}

const aria = (id: string, { error, hint }: Omit<FieldProps, "label">) => ({
  id,
  "aria-invalid": !!error || undefined,
  "aria-describedby": error || hint ? `${id}-msg` : undefined,
});

export function Input({ label, hint, error, ...rest }: FieldProps & Omit<ComponentProps<"input">, "id" | "className">) {
  const id = useId();
  return (
    <Field id={id} label={label} hint={hint} error={error}>
      <input {...rest} {...aria(id, { error, hint })} className={cn(field(error), "h-11")} />
    </Field>
  );
}

export function Textarea({ label, hint, error, ...rest }: FieldProps & Omit<ComponentProps<"textarea">, "id" | "className">) {
  const id = useId();
  return (
    <Field id={id} label={label} hint={hint} error={error}>
      <textarea rows={4} {...rest} {...aria(id, { error, hint })} className={cn(field(error), "py-3")} />
    </Field>
  );
}

export function Select({ label, hint, error, children, ...rest }: FieldProps & Omit<ComponentProps<"select">, "id" | "className">) {
  const id = useId();
  return (
    <Field id={id} label={label} hint={hint} error={error}>
      <span className="relative block">
        <select {...rest} {...aria(id, { error, hint })} className={cn(field(error), "h-11 appearance-none pr-10")}>{children}</select>
        <ChevronDown size={18} strokeWidth={1.75} className="pointer-events-none absolute top-3 right-3 text-ink-2" aria-hidden />
      </span>
    </Field>
  );
}

export function Toggle({ label, desc, checked, onChange, disabled }: {
  label: string;
  desc?: string;
  checked: boolean;
  onChange: (next: boolean) => void;
  disabled?: boolean;
}) {
  const id = useId();
  return (
    <div className="flex min-h-10 items-center justify-between gap-4">
      <div className="min-w-0">
        <p id={id} className="t-medium">{label}</p>
        {desc && <p id={`${id}-d`} className="t-caption text-ink-2">{desc}</p>}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-labelledby={id}
        aria-describedby={desc ? `${id}-d` : undefined}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className="flex h-10 w-11 shrink-0 items-center disabled:opacity-50"
      >
        <span className={cn("flex h-6 w-11 items-center rounded-full p-0.5 transition-colors", checked ? "bg-brand" : "bg-ink-3")}>
          <span className={cn("size-5 rounded-full bg-surface transition-transform", checked && "translate-x-5")} />
        </span>
      </button>
    </div>
  );
}
