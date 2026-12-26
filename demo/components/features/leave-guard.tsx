"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/overlay";

/** Dialog konfirmasi bila meninggalkan halaman lewat tautan saat ada perubahan yang belum disimpan. */
export function LeaveGuard({ dirty }: { dirty: boolean }) {
  const router = useRouter();
  const [href, setHref] = useState<string | null>(null);
  useEffect(() => {
    if (!dirty) return;
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element).closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || a.target === "_blank" || a.origin !== location.origin) return;
      e.preventDefault();
      e.stopPropagation();
      setHref(a.pathname + a.search);
    };
    const onUnload = (e: BeforeUnloadEvent) => e.preventDefault();
    document.addEventListener("click", onClick, true);
    window.addEventListener("beforeunload", onUnload);
    return () => {
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("beforeunload", onUnload);
    };
  }, [dirty]);
  return (
    <Dialog open={href !== null} onOpenChange={(o) => !o && setHref(null)} title="Tinggalkan halaman?" desc="Perubahan yang belum disimpan akan hilang."
      footer={<><Button variant="secondary" onClick={() => setHref(null)}>Tetap di sini</Button><Button variant="danger" onClick={() => href && router.push(href)}>Tinggalkan</Button></>} />
  );
}
