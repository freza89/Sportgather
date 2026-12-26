"use client";
import { useRouter } from "next/navigation";
import { Tabs } from "@/components/ui/nav";

const HREF = { tagihan: "/admin/iuran", paket: "/admin/iuran/paket", diskon: "/admin/iuran/paket?tab=diskon" };
export type DuesTab = keyof typeof HREF;

export function DuesTabs({ value }: { value: DuesTab }) {
  const router = useRouter();
  return <Tabs label="Iuran & tagihan" value={value} onChange={(t) => router.push(HREF[t])} tabs={[{ value: "tagihan", label: "Tagihan" }, { value: "paket", label: "Paket iuran" }, { value: "diskon", label: "Diskon & beasiswa" }]} />;
}
