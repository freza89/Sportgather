"use client";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { FacilitiesTab } from "@/components/features/facilities-tab";
import { ItemDialog } from "@/components/features/inventory-dialogs";
import { InventoryTab } from "@/components/features/inventory-tab";
import { PageHeader } from "@/components/shell/desktop-shell";
import { Button } from "@/components/ui/button";
import { Tabs } from "@/components/ui/nav";
import { useView } from "@/store/view";

type Tab = "fasilitas" | "inventaris";

function FasilitasPage({ initial }: { initial: Tab }) {
  const v = useView();
  const [tab, setTab] = useState<Tab>(initial);
  const [adding, setAdding] = useState(false);
  return (
    <>
      <PageHeader title="Fasilitas & inventaris" sub="Kondisi lapangan dan perlengkapan klub">{tab === "inventaris" && <Button onClick={() => setAdding(true)}>Tambah barang</Button>}</PageHeader>
      <Tabs label="Fasilitas dan inventaris" value={tab} onChange={setTab} tabs={[{ value: "fasilitas", label: "Fasilitas" }, { value: "inventaris", label: "Inventaris" }]} />
      {tab === "fasilitas" ? <FacilitiesTab v={v} /> : <InventoryTab v={v} onAdd={() => setAdding(true)} />}
      {adding && <ItemDialog v={v} onClose={() => setAdding(false)} />}
    </>
  );
}

function WithTab() {
  const initial: Tab = useSearchParams().get("tab") === "inventaris" ? "inventaris" : "fasilitas";
  return <FasilitasPage key={initial} initial={initial} />;
}

export default function Page() {
  return <Suspense><WithTab /></Suspense>;
}
