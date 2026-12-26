"use client";
import { ChevronLeft, Wifi, WifiOff, BatteryFull } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useState, type ReactNode } from "react";
import { Skeleton } from "@/components/ui/display";
import { cn } from "@/lib/cn";
import { NAV, cleanPath, hasBottomNav, isActive } from "@/lib/nav";
import { useDemo } from "@/store";
import { PhoneFrameContext } from "./phone-frame";
import { PageLoad } from "./page-load";
import { useAreaRole } from "./use-area-role";

export function MobileShell({ area, children }: { area: "coach" | "parent"; children: ReactNode }) {
  const path = cleanPath(usePathname());
  const [frame, setFrame] = useState<HTMLElement | null>(null);
  const { hydrated } = useAreaRole(area);
  const offline = useDemo((s) => area === "coach" && s.offlineMode);
  const showNav = hasBottomNav(path);

  return (
    <div className="min-h-dvh md:grid md:place-items-center md:p-4">
      <div
        ref={setFrame}
        className="relative flex h-dvh w-full flex-col overflow-hidden bg-canvas md:h-[min(860px,calc(100dvh-32px))] md:w-[406px] md:rounded-frame md:border-8 md:border-navy-900"
      >
        <PhoneFrameContext value={frame}>
          <div aria-hidden className="hidden h-11 shrink-0 items-center justify-between bg-surface px-6 md:flex">
            <span className="t-caption-bold">09.41</span>
            <span className="flex items-center gap-1.5">
              {offline ? <WifiOff size={18} strokeWidth={1.75} /> : <Wifi size={18} strokeWidth={1.75} />}
              <BatteryFull size={20} strokeWidth={1.75} />
            </span>
          </div>
          {hydrated ? <PageLoad key={path} path={path} skeleton={<MobileSkeleton />}>{children}</PageLoad> : <MobileSkeleton />}
          {showNav && (
            <nav aria-label="Menu utama" className="grid h-[70px] shrink-0 grid-cols-5 border-t border-line bg-surface">
              {NAV[area].map((n) => {
                const active = isActive(n, path);
                return (
                  <Link
                    key={n.href}
                    href={n.href}
                    aria-current={active ? "page" : undefined}
                    className={cn("t-caption flex flex-col items-center justify-center gap-1 -outline-offset-2", active ? "text-brand-dark" : "text-ink-2")}
                  >
                    <n.icon size={22} strokeWidth={1.75} className={cn(active && "text-brand")} aria-hidden />
                    {n.label}
                  </Link>
                );
              })}
            </nav>
          )}
        </PhoneFrameContext>
      </div>
    </div>
  );
}

function MobileSkeleton() {
  return (
    <div role="status" aria-label="Memuat" className="flex flex-1 flex-col gap-3.5 p-4">
      <Skeleton className="h-12" />
      <Skeleton className="h-44" />
      <Skeleton className="h-24" />
      <Skeleton className="h-24" />
    </div>
  );
}

/** App bar + konten bergulir + footer aksi. Dipakai semua layar mobile. */
export function MobilePage({ title, sub, back, action, footer, children }: {
  title: string;
  sub?: string;
  back?: string;
  action?: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
}) {
  // Tinggi footer dipakai pengalih peran agar tidak menutupi tombol utama di HP.
  const measure = useCallback((el: HTMLDivElement | null) => {
    if (!el) return;
    const root = document.documentElement;
    const ro = new ResizeObserver(() => root.style.setProperty("--footer-h", `${el.offsetHeight}px`));
    ro.observe(el);
    return () => {
      ro.disconnect();
      root.style.removeProperty("--footer-h");
    };
  }, []);
  return (
    <>
      <header className="flex shrink-0 items-center gap-2 border-b border-line bg-surface px-4 pt-2 pb-3">
        {back && (
          <Link href={back} aria-label="Kembali" className="-ml-2 flex size-10 items-center justify-center rounded-control">
            <ChevronLeft size={22} strokeWidth={1.75} aria-hidden />
          </Link>
        )}
        <div className="min-w-0 flex-1">
          <h1 className="t-h2">{title}</h1>
          {sub && <p className="t-caption text-ink-2">{sub}</p>}
        </div>
        {action}
      </header>
      {/* Ruang bawah ekstra di HP asli agar konten tidak tertutup pengalih peran. */}
      <main className="flex min-h-0 flex-1 flex-col gap-3.5 overflow-y-auto p-4 max-md:pb-20">{children}</main>
      {footer && <div ref={measure} className="shrink-0 border-t border-line bg-surface p-4">{footer}</div>}
    </>
  );
}
