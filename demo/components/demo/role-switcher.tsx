"use client";
import { Check, ChevronDown, Home, MessageSquare, Settings, Users } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { IconButton } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { ROLE_META, cleanPath, hasBottomNav } from "@/lib/nav";
import { useDemo, useHydrated } from "@/store";
import type { Role } from "@/store/types";
import { DemoPanel } from "./demo-panel";
import { WaDrawer } from "./wa-drawer";

const ROLES = Object.keys(ROLE_META) as Role[];

export function useEnterRole() {
  const router = useRouter();
  return (role: Role, href?: string) => {
    const { setRole, startFromLogin } = useDemo.getState();
    setRole(role);
    router.push(href ?? (role === "parent" && startFromLogin ? "/ortu/masuk" : ROLE_META[role].home));
  };
}

export function RoleSwitcher() {
  const hydrated = useHydrated();
  const path = cleanPath(usePathname());
  const role = useDemo((s) => s.role);
  const unread = useDemo((s) => s.waInbox.filter((m) => !m.read).length);
  const enter = useEnterRole();
  const [menu, setMenu] = useState(false);
  const [wa, setWa] = useState(false);
  const [panel, setPanel] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!menu) return;
    const onDown = (e: PointerEvent) => {
      if (!box.current?.contains(e.target as Node)) setMenu(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setMenu(false);
      trigger.current?.focus();
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [menu]);

  if (!hydrated) return null;
  const current = role && path !== "/" ? ROLE_META[role] : null;
  const Icon = current?.icon ?? Users;

  return (
    <div ref={box} className={cn("fixed right-4 z-40 md:right-6 md:bottom-6 print:hidden", hasBottomNav(path) ? "bottom-[calc(82px+var(--footer-h,0px))]" : "bottom-[calc(12px+var(--footer-h,0px))]")}>
      {menu && (
        <div id="menu-peran" className="absolute right-0 bottom-full mb-2 w-60 rounded-card border border-navy-700 bg-navy-900 p-2">
          <p className="t-caption px-3 py-2 text-navy-muted">Lihat sebagai</p>
          {ROLES.map((r) => {
            const meta = ROLE_META[r];
            const active = current === meta;
            return (
              <button
                key={r}
                type="button"
                aria-current={active || undefined}
                onClick={() => {
                  setMenu(false);
                  enter(r);
                }}
                className={cn("t-medium flex h-10 w-full items-center gap-3 rounded-control px-3 text-ink-inv", active ? "bg-navy-700" : "hover:bg-navy-700")}
              >
                <meta.icon size={18} strokeWidth={1.75} aria-hidden />
                <span className="flex-1 text-left">{meta.label}</span>
                {active && <Check size={18} strokeWidth={1.75} aria-hidden />}
              </button>
            );
          })}
          <Link href="/" onClick={() => setMenu(false)} className="t-medium mt-1 flex h-10 items-center gap-3 rounded-control px-3 text-navy-muted hover:bg-navy-700">
            <Home size={18} strokeWidth={1.75} aria-hidden /> Halaman peluncur
          </Link>
        </div>
      )}
      <div className="flex items-center gap-1 rounded-card border border-navy-700 bg-navy-900 p-1 text-ink-inv">
        <button
          ref={trigger}
          type="button"
          aria-expanded={menu}
          aria-controls="menu-peran"
          aria-label={`Ganti peran${current ? `, sekarang ${current.label}` : ""}`}
          onClick={() => setMenu((v) => !v)}
          className="t-button flex h-10 items-center gap-2 rounded-control px-3 hover:bg-navy-700"
        >
          <Icon size={18} strokeWidth={1.75} aria-hidden />
          <span className="max-md:hidden">{current?.label ?? "Pilih peran"}</span>
          <ChevronDown size={18} strokeWidth={1.75} className={cn("transition-transform", !menu && "rotate-180")} aria-hidden />
        </button>
        <IconButton label={`Kotak WhatsApp simulasi, ${unread} belum dibaca`} className="relative hover:bg-navy-700" onClick={() => setWa(true)}>
          <MessageSquare size={18} strokeWidth={1.75} aria-hidden />
          {unread > 0 && (
            <span className="t-caption-bold absolute -top-1 -right-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-dark px-1">{unread}</span>
          )}
        </IconButton>
        <IconButton label="Panel demo" className="hover:bg-navy-700" onClick={() => setPanel(true)}>
          <Settings size={18} strokeWidth={1.75} aria-hidden />
        </IconButton>
      </div>
      <WaDrawer
        open={wa}
        onOpenChange={(open) => {
          setWa(open);
          if (!open) useDemo.getState().markWaRead();
        }}
      />
      <DemoPanel open={panel} onOpenChange={setPanel} />
    </div>
  );
}
