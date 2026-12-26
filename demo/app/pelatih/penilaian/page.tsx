"use client";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useDemo, useHydrated } from "@/store";

/** Tab Penilaian: buka pemain pertama di tim pelatih. */
export default function Page() {
  const router = useRouter();
  const hydrated = useHydrated();
  useEffect(() => {
    if (!hydrated) return;
    const s = useDemo.getState();
    const mine = new Set(s.teams.filter((t) => t.coachId === s.demoUsers.coach).map((t) => t.id));
    const player = s.players.find((p) => p.status === "active" && p.teamId && mine.has(p.teamId));
    router.replace(player ? `/pelatih/penilaian/${player.id}` : "/pelatih/tim");
  }, [hydrated, router]);
  return <div className="flex-1" />;
}
