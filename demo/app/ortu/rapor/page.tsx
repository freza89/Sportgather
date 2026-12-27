"use client";
import { ReportCard } from "@/components/features/report-card";
import { MobilePage } from "@/components/shell/mobile-shell";
import { Chip } from "@/components/ui/nav";
import { namaDepan } from "@/lib/format";
import { useView } from "@/store/view";

export default function RaporPage() {
  const v = useView();
  const child = v.kids.find((k) => k.id === v.activeChildId) ?? v.kids[0];
  return (
    <MobilePage title="Rapor" sub={child && namaDepan(child.name)} back="/ortu/anak">
      {v.kids.length > 1 && <div className="flex shrink-0 gap-2" role="group" aria-label="Pilih anak">{v.kids.map((k) => <Chip key={k.id} active={k.id === child.id} onClick={() => v.setActiveChild(k.id)}>{namaDepan(k.name)}</Chip>)}</div>}
      <ReportCard key={child?.id} v={v} child={child} />
    </MobilePage>
  );
}
