"use client";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { StaffProfileScreen } from "@/components/features/staff-profile";

/** ID lewat query agar staf yang baru diundang juga punya halaman di static export. */
function WithId() {
  const id = useSearchParams().get("id") ?? "";
  return <StaffProfileScreen key={id} id={id} />;
}

export default function Page() {
  return <Suspense><WithId /></Suspense>;
}
