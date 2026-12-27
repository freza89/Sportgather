"use client";
import { RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, Toggle } from "@/components/ui/form";
import { Dialog } from "@/components/ui/overlay";
import { kuChanges } from "@/lib/ku";
import { serverDelay } from "@/lib/server";
import { selectAcuan, useDemo } from "@/store";
import { syncPending } from "@/store/actions/schedule";
import { toast } from "@/store/toast";
import type { KuRule } from "@/store/types";
import { useResetDemo } from "./use-reset-demo";

export function DemoPanel({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const s = useDemo();
  const { loading, reset } = useResetDemo();

  const changeRule = (rule: KuRule) => {
    const ref = selectAcuan(s);
    const n = kuChanges(s.players, { ref, rule: s.kuRule }, { ref, rule }).length;
    s.setKuRule(rule);
    toast(`Aturan KU diganti: ${n} pemain berubah KU`);
  };

  const changeOffline = async (on: boolean) => {
    s.setOfflineMode(on);
    const { pendingSync, pendingScores } = useDemo.getState();
    if (on || pendingSync.length + pendingScores.length === 0) return;
    await serverDelay();
    if (syncPending()) toast("Absensi terkirim");
    if (pendingScores.length) {
      useDemo.setState({ pendingScores: [] });
      toast("Penilaian terkirim");
    }
  };

  return (
    <Dialog fullWindow open={open} onOpenChange={onOpenChange} title="Panel demo" desc="Pengaturan khusus presentasi, tidak ada di produk asli.">
      <div className="flex flex-col gap-4">
        <Toggle label="Mode offline" desc="Absensi dan penilaian pelatih masuk antrean sampai sinyal kembali." checked={s.offlineMode} onChange={changeOffline} />
        <Toggle label="Tampilkan state kosong" desc="Tampilan klub baru di hari pertama. Data tidak terhapus." checked={s.emptyStateDemo} onChange={s.setEmptyStateDemo} />
        <Toggle label="Mulai dari login" desc="Orang tua masuk lewat layar OTP dulu." checked={s.startFromLogin} onChange={s.setStartFromLogin} />
        <Toggle label="Simulasikan gagal memuat" desc="Halaman menampilkan pesan gagal dan tombol Muat ulang." checked={s.failDemo} onChange={s.setFailDemo} />
        <Select label="Aturan KU (belum final)" value={s.kuRule} onChange={(e) => changeRule(e.target.value as KuRule)}>
          <option value="MAX_N">KU-N = maksimal N tahun</option>
          <option value="UNDER_N">KU-N = di bawah N tahun</option>
        </Select>
        <Button variant="danger" block loading={loading} onClick={reset}>
          {!loading && <RotateCcw size={18} strokeWidth={1.75} aria-hidden />}
          Reset data demo
        </Button>
      </div>
    </Dialog>
  );
}
