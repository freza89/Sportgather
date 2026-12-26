import { periode, sapaan } from "@/lib/format";
import { useDemo } from "../index";
import type { Guardian } from "../types";
import { buildView, type View } from "../view";

const view = () => buildView(useDemo.getState());

export type Audience = { kind: "all" } | { kind: "team"; id: string } | { kind: "ku"; ku: number } | { kind: "overdue" } | { kind: "players"; ids: string[] };

/** Orang tua penerima, tanpa duplikat untuk kakak-adik. */
export function recipients(v: View, a: Audience): Guardian[] {
  const players =
    a.kind === "all" ? v.active
    : a.kind === "team" ? v.members(a.id)
    : a.kind === "ku" ? v.active.filter((p) => v.ku(p) === a.ku)
    : a.kind === "players" ? v.active.filter((p) => a.ids.includes(p.id))
    : v.active.filter((p) => v.invoices.some((i) => i.playerId === p.id && i.status === "overdue"));
  return [...new Set(players.map((p) => v.guardian(p)))].filter((g): g is Guardian => !!g);
}

export function sendAnnouncement(input: { title: string; body: string; audience: Audience; label: string; by: string; wa: boolean; scheduledFor?: string }) {
  const v = view();
  const to = recipients(v, input.audience);
  useDemo.setState((s) => ({
    announcements: [
      {
        id: `an-${crypto.randomUUID().slice(0, 8)}`,
        title: input.title,
        body: input.body,
        audience: input.label,
        teamIds: null,
        guardianIds: input.audience.kind === "all" ? undefined : to.map((g) => g.id),
        date: v.today,
        scheduledFor: input.scheduledFor,
        read: 0,
        total: to.length,
        by: input.by,
      },
      ...s.announcements,
    ],
  }));
  if (input.scheduledFor) return to.length;
  if (input.wa) {
    const parent = v.demoUsers.parent.guardianId;
    const shown = to.filter((g) => g.waOptIn).toSorted((a, b) => Number(b.id === parent) - Number(a.id === parent)).slice(0, 5);
    for (const g of shown) v.pushWa({ to: g.phone, toName: g.name, kind: "announcement", text: `*${input.title}*\n${input.body.slice(0, 160)}${input.body.length > 160 ? "…" : ""}\n\nBaca lengkap: app.sportgather.example/info` });
  }
  if (to.some((g) => g.id === v.demoUsers.parent.guardianId)) v.notify("parent", input.title, "/ortu");
  return to.length;
}

export function saveAssessment(playerId: string, scores: Record<string, number>, prev: Record<string, number>, note: string) {
  const v = view();
  const p = v.player(playerId);
  if (!p) return;
  useDemo.setState((s) => ({
    assessments: [
      { playerId, period: v.period, coachId: v.demoUsers.coach, shared: true, scores, prev, note },
      ...s.assessments.filter((a) => !(a.playerId === playerId && a.period === v.period)),
    ],
  }));
  const g = v.guardian(p);
  if (g) v.pushWa({ to: g.phone, toName: g.name, kind: "info", text: `Halo ${sapaan(g.name)}, rapor ${periode(v.period)} ${p.name} sudah terbit. Lihat di aplikasi: app.sportgather.example/rapor` });
  if (g?.id === v.demoUsers.parent.guardianId) v.notify("parent", `Rapor ${periode(v.period)} ${p.name} tersedia`, "/ortu/rapor");
}
