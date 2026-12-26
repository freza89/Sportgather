"use client";
import { ArrowRight, RotateCcw } from "lucide-react";
import { useState } from "react";
import { useEnterRole } from "@/components/demo/role-switcher";
import { useResetDemo } from "@/components/demo/use-reset-demo";
import { Button, ButtonLink } from "@/components/ui/button";
import { Badge, Card, Logo } from "@/components/ui/display";
import { Dialog } from "@/components/ui/overlay";
import { APP_NAME } from "@/lib/constants";
import { ROLE_META } from "@/lib/nav";
import { SCENARIO } from "@/lib/scenario";
import type { Role } from "@/store/types";

const ROLES = Object.keys(ROLE_META) as Role[];

export default function LauncherPage() {
  const enter = useEnterRole();
  const { loading, reset } = useResetDemo();
  const [scenario, setScenario] = useState(false);

  return (
    <main className="mx-auto flex min-h-dvh max-w-[1120px] flex-col justify-center gap-8 px-4 pt-10 pb-24 md:px-8">
      <div className="flex flex-col gap-5">
        <Logo />
        <div className="flex flex-col gap-1.5">
          <h1 className="t-display">Demo {APP_NAME}</h1>
          <p className="t-body text-ink-2">Sistem manajemen klub basket KU8–KU16</p>
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {ROLES.map((r) => {
          const { icon: Icon, label, desc, enter: cta } = ROLE_META[r];
          return (
            <Card key={r} className="flex flex-col gap-4">
              <span className="flex size-11 items-center justify-center rounded-icon bg-brand-tint text-brand-dark">
                <Icon size={22} strokeWidth={1.75} aria-hidden />
              </span>
              <div className="flex flex-1 flex-col gap-1">
                <h2 className="t-h3">{r === "owner" ? "Owner klub" : label}</h2>
                <p className="t-small text-ink-2">{desc}</p>
              </div>
              <Button block className="px-2" onClick={() => enter(r)}>{cta}</Button>
            </Card>
          );
        })}
      </div>

      <div className="flex flex-wrap gap-3">
        <Button variant="secondary" loading={loading} onClick={reset}>
          {!loading && <RotateCcw size={18} strokeWidth={1.75} aria-hidden />}
          Reset data demo
        </Button>
        <Button variant="secondary" onClick={() => setScenario(true)}>Lihat skenario demo</Button>
        <ButtonLink variant="ghost" href="/owner/daftar">
          Mulai dari pendaftaran klub <ArrowRight size={18} strokeWidth={1.75} aria-hidden />
        </ButtonLink>
      </div>
      <p className="t-caption text-ink-2">Semua nama, angka, dan pesan di demo ini fiktif. Data tersimpan di perangkat ini saja.</p>

      <Dialog open={scenario} onOpenChange={setScenario} title="Skenario demo 7 menit" desc="Tekan Reset data demo sebelum mulai. Klik satu langkah untuk membukanya.">
        <ol className="flex flex-col">
          {SCENARIO.map((s) => (
            <li key={s.time} className="border-t border-line first:border-t-0">
              <button type="button" onClick={() => enter(s.role, s.href)} className="flex w-full items-center gap-3 py-2.5 text-left hover:bg-canvas">
                <span className="t-caption w-8 shrink-0 text-ink-2">{s.time}</span>
                <span className="t-small flex-1">{s.step}</span>
                <Badge tone="green">{ROLE_META[s.role].label}</Badge>
              </button>
            </li>
          ))}
        </ol>
      </Dialog>
    </main>
  );
}
