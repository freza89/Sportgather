"use client";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { cleanPath } from "@/lib/nav";
import { useDemo, useHydrated } from "@/store";
import type { Role } from "@/store/types";

/**
 * Menyelaraskan peran aktif dengan area yang dibuka lewat URL. Owner boleh membuka
 * halaman admin tanpa berganti peran. Hanya dicek saat halaman berganti, supaya
 * pengalih peran tidak ditimpa sebelum navigasinya selesai.
 */
export function useAreaRole(area: Role): { role: Role; hydrated: boolean } {
  const hydrated = useHydrated();
  const path = cleanPath(usePathname());
  const stored = useDemo((s) => s.role);

  useEffect(() => {
    if (!hydrated) return;
    const { role, setRole } = useDemo.getState();
    if (role !== area && !(area === "admin" && role === "owner")) setRole(area);
  }, [hydrated, path, area]);

  const allowed = stored === area || (area === "admin" && stored === "owner");
  return { role: allowed && stored ? stored : area, hydrated };
}
