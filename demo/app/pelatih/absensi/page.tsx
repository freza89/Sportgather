"use client";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useDemo, useHydrated } from "@/store";

/** Tab Absensi: buka sesi pelatih hari ini, atau beranda bila tidak ada. */
export default function Page() {
  const router = useRouter();
  const hydrated = useHydrated();
  useEffect(() => {
    if (!hydrated) return;
    const s = useDemo.getState();
    const mine = new Set(s.teams.filter((t) => t.coachId === s.demoUsers.coach).map((t) => t.id));
    const session = s.sessions.find((x) => x.date === s._meta.today && x.teamId && mine.has(x.teamId));
    router.replace(session ? `/pelatih/absensi/${session.id}` : "/pelatih");
  }, [hydrated, router]);
  return <div className="flex-1" />;
}
