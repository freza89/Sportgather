"use client";
import { LogOut } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Fragment, useEffect, type ReactNode } from "react";
import { ClubLogo } from "@/components/features/club-logo";
import { Avatar, Logo, Note, Skeleton } from "@/components/ui/display";
import { cn } from "@/lib/cn";
import { NAV, ROLE_META, cleanPath, isActive } from "@/lib/nav";
import { useDemo } from "@/store";
import { GlobalSearch } from "./global-search";
import { NotificationBell } from "./notifications";
import { PageLoad } from "./page-load";
import { useAreaRole } from "./use-area-role";

/** Halaman tanpa sidebar (pendaftaran klub). */
const BARE = ["/owner/daftar"];

export function DesktopShell({ area, children }: { area: "owner" | "admin"; children: ReactNode }) {
  const path = cleanPath(usePathname());
  const { role, hydrated } = useAreaRole(area);
  const club = useDemo((s) => s.club);
  const user = useDemo((s) => s.staff.find((u) => u.id === (role === "owner" ? s.demoUsers.owner : s.demoUsers.admin)));

  // Menu owner bisa lebih panjang dari layar: menu aktif selalu terlihat.
  useEffect(() => {
    document.querySelector('nav [aria-current="page"]')?.scrollIntoView({ block: "nearest" });
  }, [path, role, hydrated]);

  if (BARE.includes(path)) return <main className="min-h-dvh">{children}</main>;
  if (!user) return null;

  return (
    <div className="flex min-h-dvh flex-col">
      <div className="p-3 lg:hidden">
        <Note>Buka di laptop untuk pengalaman terbaik. Halaman ini tetap bisa digeser.</Note>
      </div>
      <div className="flex-1 overflow-x-auto lg:overflow-visible">
        <div className="flex min-h-dvh min-w-[1180px]">
          <aside className="sticky top-0 flex h-dvh w-[248px] shrink-0 flex-col gap-[22px] bg-navy-900 px-4 pt-8 pb-6">
            <div className="flex flex-col gap-3.5">
              <Link href="/" aria-label="Ke halaman peluncur" className="ml-2 self-start">
                <Logo variant="dark" />
              </Link>
              <div className="flex items-center gap-2.5 rounded-control bg-navy-700 px-3 py-2.5">
                <ClubLogo club={club} />
                <div className="min-w-0">
                  <p className="t-caption-bold truncate text-ink-inv">{club.name}</p>
                  <p className="t-caption text-navy-muted">{ROLE_META[role].label} · {club.season.name}</p>
                </div>
              </div>
            </div>
            <nav aria-label="Menu utama" className="flex min-h-0 flex-1 flex-col gap-0.5 overflow-y-auto [scrollbar-color:var(--color-navy-700)_transparent] [scrollbar-width:thin]">
              {NAV[role].map((n) => {
                const active = isActive(n, path);
                return (
                  <Fragment key={n.href}>
                  {n.group && <p className="t-caption-bold mt-2.5 mb-0.5 px-3 text-navy-muted uppercase">{n.group}</p>}
                  <Link
                    href={n.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "t-medium flex shrink-0 items-center gap-3 rounded-control px-3",
                      NAV[role].length > 12 ? "h-8" : NAV[role].length > 9 ? "h-10 [@media(max-height:820px)]:h-8" : "h-10", // menu panjang: lebih rapat di laptop
                      active ? "bg-brand text-ink-inv" : "text-navy-muted hover:bg-navy-700 hover:text-ink-inv",
                    )}
                  >
                    <n.icon size={20} strokeWidth={1.75} aria-hidden />
                    {n.label}
                  </Link>
                  </Fragment>
                );
              })}
            </nav>
            <div className="flex items-center gap-2.5 pl-2">
              <Avatar initials={user.initials} photo={user.photo} size={36} />
              <div className="min-w-0 flex-1">
                <p className="t-caption-bold truncate text-ink-inv">{user.name}</p>
                <p className="t-caption text-navy-muted">{ROLE_META[role].label}</p>
              </div>
              <Link href="/" aria-label="Keluar" className="flex size-10 items-center justify-center rounded-control text-navy-muted hover:text-ink-inv">
                <LogOut size={18} strokeWidth={1.75} aria-hidden />
              </Link>
            </div>
          </aside>
          <div className="flex min-w-0 flex-1 flex-col">
            <header className="sticky top-0 z-30 flex h-[68px] shrink-0 items-center justify-between border-b border-line bg-surface px-8">
              <GlobalSearch />
              <div className="flex items-center gap-4">
                <NotificationBell role={role} />
                <Avatar initials={user.initials} photo={user.photo} size={36} />
              </div>
            </header>
            <main className="flex flex-1 flex-col gap-6 px-8 pt-7 pb-24">
              {hydrated ? <PageLoad key={path} path={path} skeleton={<PageSkeleton />}>{children}</PageLoad> : <PageSkeleton />}
            </main>
          </div>
        </div>
      </div>
    </div>
  );
}

function PageSkeleton() {
  return (
    <div role="status" aria-label="Memuat" className="flex flex-col gap-6">
      <Skeleton className="h-12 w-80" />
      <div className="grid grid-cols-4 gap-5">
        {[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-[120px]" />)}
      </div>
      <Skeleton className="h-80" />
    </div>
  );
}

export function PageHeader({ title, sub, children }: { title: string; sub?: string; children?: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="t-h1">{title}</h1>
        {sub && <p className="t-body text-ink-2">{sub}</p>}
      </div>
      {children && <div className="flex gap-3">{children}</div>}
    </div>
  );
}
