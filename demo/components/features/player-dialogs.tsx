"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge, Note } from "@/components/ui/display";
import { Input, Select, Textarea } from "@/components/ui/form";
import { Dialog } from "@/components/ui/overlay";
import { formatWa, wajib, waError } from "@/lib/validasi";
import { kuFor, kuLabel } from "@/lib/ku";
import { useServerAction } from "@/lib/use-server-action";
import { atPlanLimit } from "@/store/actions/club";
import { addPlayer, messageParents, movePlayers, updatePlayer } from "@/store/actions/people";
import { toast } from "@/store/toast";
import type { Player } from "@/store/types";
import { useView } from "@/store/view";

const foot = (onClose: () => void, label: string, submit: () => void, loading: boolean, disabled = false) => (
  <><Button variant="secondary" onClick={onClose}>Batal</Button><Button loading={loading} disabled={disabled} onClick={submit}>{label}</Button></>
);

/** Tanggal lahir yang masuk akal: tidak di masa depan dan usia 4–20 tahun. */
export function dobError(dob: string, today: string) {
  if (!dob) return "Tanggal lahir wajib diisi";
  const age = Number(today.slice(0, 4)) - Number(dob.slice(0, 4));
  return dob > today || age < 4 || age > 20 ? "Periksa lagi tanggal lahir (usia 4–20 tahun)" : undefined;
}

export function AddPlayerDialog({ onClose }: { onClose: () => void }) {
  const v = useView();
  const [f, setF] = useState({ name: "", dob: "", sex: "M" as "M" | "F", teamId: "", guardian: "", phone: "" });
  const [touched, setTouched] = useState(false);
  const { loading, run } = useServerAction();
  const err = { name: wajib(f.name, "Nama pemain"), dob: dobError(f.dob, v.today), guardian: wajib(f.guardian, "Nama orang tua"), phone: waError(f.phone) };
  const ku = err.dob ? null : kuFor(f.dob, v.acuan, v.kuRule);
  const full = atPlanLimit();
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value });
  const submit = () => {
    setTouched(true);
    if (Object.values(err).some(Boolean)) return;
    void run(() => {
      addPlayer({ name: f.name.trim(), dob: f.dob, sex: f.sex, school: "Belum diisi", medical: null, teamId: f.teamId || null, guardianName: f.guardian.trim(), phone: formatWa(f.phone), documents: "missing_birth_cert" });
      toast(`${f.name.trim()} ditambahkan`);
      onClose();
    });
  };
  const show = (k: keyof typeof err) => (touched ? err[k] : undefined);
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()} title="Tambah pemain" footer={foot(onClose, "Tambah pemain", submit, loading, full)}>
      <div className="flex flex-col gap-4">
        {full && <Note tone="danger">Batas {v.club.plan.maxAthletes} atlet paket {v.club.plan.name} sudah penuh. Minta owner menaikkan paket.</Note>}
        <Input label="Nama pemain" value={f.name} error={show("name")} onChange={set("name")} />
        <div className="grid grid-cols-2 gap-3">
          <Input label="Tanggal lahir" type="date" value={f.dob} error={show("dob")} onChange={set("dob")} />
          <Select label="Jenis kelamin" value={f.sex} onChange={set("sex")}><option value="M">Laki-laki</option><option value="F">Perempuan</option></Select>
        </div>
        {ku && <p className="t-small flex items-center gap-2 text-ink-2">Kelompok umur otomatis <Badge tone="green">{kuLabel(ku)}</Badge></p>}
        <Select label="Tim (opsional)" value={f.teamId} onChange={set("teamId")}>
          <option value="">Belum ada tim</option>
          {v.teams.filter((t) => ku !== null && ku !== "lulus" && t.ku >= ku).map((t) => { const n = v.members(t.id).length; return <option key={t.id} value={t.id} disabled={n >= t.quota}>{t.name} ({n}/{t.quota}{n >= t.quota ? ", penuh" : ""})</option>; })}
        </Select>
        <Input label="Nama orang tua" value={f.guardian} error={show("guardian")} onChange={set("guardian")} />
        <Input label="Nomor WhatsApp orang tua" inputMode="tel" placeholder="0812-3456-7890" value={f.phone} error={show("phone")} onChange={set("phone")} />
      </div>
    </Dialog>
  );
}

export function MessageDialog({ players, onClose }: { players: Player[]; onClose: () => void }) {
  const [text, setText] = useState("");
  const { loading, run } = useServerAction();
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()} title="Kirim pesan ke orang tua" desc={players.length === 1 ? `Orang tua ${players[0].name}` : `Orang tua dari ${players.length} pemain`}
      footer={foot(onClose, "Kirim lewat WhatsApp", () => void run(() => { const n = messageParents(players.map((p) => p.id), text.trim()); toast(`Pesan terkirim ke ${n} orang tua`); onClose(); }), loading, !text.trim())}>
      <Textarea label="Pesan" value={text} onChange={(e) => setText(e.target.value)} placeholder="Contoh: Mohon unggah akta kelahiran sebelum Jumat." />
    </Dialog>
  );
}

export function MoveDialog({ players, onClose }: { players: Player[]; onClose: () => void }) {
  const v = useView();
  const [teamId, setTeamId] = useState("");
  const { loading, run } = useServerAction();
  const team = v.team(teamId);
  const older = team ? players.filter((p) => { const ku = v.ku(p); return ku === "lulus" || ku > team.ku; }) : [];
  const incoming = players.filter((p) => p.teamId !== teamId).length;
  const over = team ? v.members(team.id).length + incoming > team.quota : false;
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()} title={`Pindahkan ${players.length} pemain`} footer={foot(onClose, "Pindahkan", () => void run(() => { movePlayers(players.map((p) => p.id), teamId); toast(`${players.length} pemain dipindahkan ke ${team?.name}`); onClose(); }), loading, !team || over || older.length > 0)}>
      <div className="flex flex-col gap-4">
        <Select label="Tim tujuan" value={teamId} onChange={(e) => setTeamId(e.target.value)}>
          <option value="">Pilih tim</option>
          {v.teams.map((t) => <option key={t.id} value={t.id}>{t.name} ({v.members(t.id).length}/{t.quota})</option>)}
        </Select>
        {over && <Note tone="warning">Kuota {team?.name} tidak cukup.</Note>}
        {older.length > 0 && <Note tone="warning">{older.length} pemain berasal dari KU lebih tua. Ajukan play-down satu per satu dari halaman tim agar disetujui owner.</Note>}
      </div>
    </Dialog>
  );
}

export function EditPlayerDialog({ player, onClose }: { player: Player; onClose: () => void }) {
  const v = useView();
  const [f, setF] = useState({ name: player.name, dob: player.dob, school: player.school, position: player.position, number: String(player.number), medical: player.medical ?? "" });
  const { loading, run } = useServerAction();
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value });
  const err = { name: wajib(f.name, "Nama pemain"), dob: dobError(f.dob, v.today), number: /^\d{1,2}$/.test(f.number) ? undefined : "Isi angka 0–99" };
  const before = v.ku(player);
  const after = err.dob ? before : kuFor(f.dob, v.acuan, v.kuRule);
  const save = () => run(() => {
    updatePlayer(player.id, { name: f.name.trim(), dob: f.dob, school: f.school, position: f.position, number: Number(f.number), medical: f.medical.trim() || null });
    toast("Data pemain disimpan");
    onClose();
  });
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()} title="Edit data pemain" footer={foot(onClose, f.dob !== player.dob ? "Simpan & hitung ulang KU" : "Simpan", () => void save(), loading, Object.values(err).some(Boolean))}>
      <div className="flex flex-col gap-4">
        <Input label="Nama pemain" value={f.name} error={err.name} onChange={set("name")} />
        <Input label="Tanggal lahir" type="date" value={f.dob} error={err.dob} onChange={set("dob")} />
        {f.dob !== player.dob && !err.dob && <Note tone={after === before ? "info" : "warning"}>{after === before ? `KU tetap ${kuLabel(before)}.` : `KU berubah dari ${kuLabel(before)} menjadi ${kuLabel(after)}. Periksa kembali tim pemain ini.`}</Note>}
        <div className="grid grid-cols-2 gap-3"><Input label="Posisi" value={f.position} onChange={set("position")} /><Input label="Nomor" inputMode="numeric" value={f.number} error={err.number} onChange={set("number")} /></div>
        <Input label="Sekolah" value={f.school} onChange={set("school")} />
        <Input label="Riwayat medis (opsional)" value={f.medical} onChange={set("medical")} />
      </div>
    </Dialog>
  );
}
