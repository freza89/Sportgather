"use client";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { ChildDetail, CHILD_TABS } from "@/components/features/child-detail";

/** ID lewat query agar anak yang baru didaftarkan juga punya halaman di static export. */
function WithParams() {
  const q = useSearchParams();
  const id = q.get("id") ?? "";
  const tab = CHILD_TABS.find((t) => t.value === q.get("tab"))?.value ?? "info";
  return <ChildDetail key={`${id}-${tab}`} id={id} initial={tab} />;
}

export default function Page() {
  return <Suspense><WithParams /></Suspense>;
}
