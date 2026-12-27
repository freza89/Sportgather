"use client";
import { ChevronRight, Phone, Search, ShieldAlert, Users } from "lucide-react";
import { useState } from "react";
import { MobilePage } from "@/components/shell/mobile-shell";
import { ButtonLink } from "@/components/ui/button";
import { Avatar, Badge, Card, EmptyState, Note } from "@/components/ui/display";
import { Chip } from "@/components/ui/nav";
import { persen, sapaan, timPendek } from "@/lib/format";
import { ageAt } from "@/lib/ku";
import { useView } from "@/store/view";

export default function TimSaya() {
  const v = useView();
  const [teamId, setTeamId] = useState(v.coachTeams[0]?.id ?? "");
  const [q, setQ] = useState("");
  const members = teamId ? v.members(teamId) : [...new Set(v.coachTeams.flatMap((t) => v.members(t.id)))];
  const [openId, setOpenId] = useState<string | null>(members[0]?.id ?? null);
  const list = members.filter((p) => p.name.toLowerCase().includes(q.trim().toLowerCase()));
  const total = v.coachTeams.reduce((n, t) => n + v.members(t.id).length, 0);
  return (
    <MobilePage title="Tim saya" sub={`${v.coachTeams.length} tim · ${total} pemain`}>
      {v.coachTeams.length === 0 ? <Card><EmptyState icon={Users} title="Belum ada tim" desc="Admin akan menempatkan Anda di sebuah tim." /></Card> : (
        <>
          <div className="flex shrink-0 gap-2 overflow-x-auto"><Chip active={!teamId} onClick={() => { setTeamId(""); setOpenId(null); }}>Semua ({total})</Chip>{v.coachTeams.map((t) => <Chip key={t.id} active={t.id === teamId} onClick={() => { setTeamId(t.id); setOpenId(v.members(t.id)[0]?.id ?? null); }}>{timPendek(t.name)} ({v.members(t.id).length})</Chip>)}</div>
          <label className="flex h-11 shrink-0 items-center gap-2.5 rounded-control border border-line bg-surface px-3.5 text-ink-2 focus-within:outline-2 focus-within:outline-brand-dark"><Search size={18} strokeWidth={1.75} aria-hidden /><span className="sr-only">Cari pemain</span><input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari pemain" className="t-body w-full bg-transparent text-ink outline-none placeholder:text-ink-3" /></label>
          {list.length === 0 && <Card><EmptyState icon={Search} title={members.length ? "Tidak ada pemain yang cocok" : "Belum ada pemain di tim ini"} /></Card>}
          {list.map((p) => {
            const open = p.id === openId;
            const g = v.guardian(p);
            const s = v.playStatus(p);
            const rate = p.attendance30d === null ? "–" : persen(p.attendance30d);
            return (
              <div key={p.id} className={`shrink-0 rounded-card border bg-surface ${open ? "border-brand" : "border-line"}`}>
                <button type="button" aria-expanded={open} onClick={() => setOpenId(open ? null : p.id)} className="flex w-full items-center gap-2.5 rounded-card p-3 text-left">
                  <Avatar initials={p.initials} photo={p.photo} size={open ? 44 : 36} />
                  <span className="min-w-0 flex-1"><span className={`block ${open ? "t-h3" : "t-medium"}`}>{p.name}</span><span className="t-caption text-ink-2">#{p.number} · {p.position}{open ? ` · ${ageAt(p.dob, v.today).years} th` : s === "play_up" ? " · play-up" : ""}</span></span>
                  {open ? <Badge tone="green">{rate}</Badge> : <><span className="t-caption-bold text-ink-2">{rate}</span><ChevronRight size={18} strokeWidth={1.75} className="text-ink-2" aria-hidden /></>}
                </button>
                {open && (
                  <div className="flex flex-col gap-2.5 px-3 pb-3">
                    {p.medical && <Note tone="danger" icon={ShieldAlert}>{p.medical}</Note>}
                    {g && <div className="flex items-center justify-between gap-3 rounded-control bg-canvas p-3"><span><span className="t-caption block text-ink-2">Kontak darurat</span><span className="t-medium">{sapaan(g.name)} · {g.phone}</span></span><a href={`tel:${g.phone.replaceAll("-", "")}`} aria-label={`Telepon ${g.name}`} className="t-button inline-flex h-10 items-center gap-2 rounded-control border border-line bg-surface px-4 hover:bg-canvas"><Phone size={16} strokeWidth={1.75} aria-hidden />Telepon</a></div>}
                    <ButtonLink block variant="secondary" href={`/pelatih/penilaian/${p.id}`}>Lihat perkembangan</ButtonLink>
                  </div>
                )}
              </div>
            );
          })}
        </>
      )}
    </MobilePage>
  );
}
