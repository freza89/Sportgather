"use client";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { SessionScoreScreen } from "@/components/features/session-score-screen";

function WithId() {
  const id = useSearchParams().get("id") ?? "";
  return <SessionScoreScreen key={id} sessionId={id} />;
}

export default function Page() {
  return <Suspense><WithId /></Suspense>;
}
