"use client";
import { useEffect, useState, type ReactNode } from "react";
import { ErrorState } from "@/components/ui/display";
import { serverDelay } from "@/lib/server";
import { useDemo } from "@/store";

/** Halaman yang datanya sudah pernah "diambil" sejak aplikasi dibuka. */
const loaded = new Set<string>();

/**
 * Meniru pengambilan data: kunjungan pertama ke tiap halaman menampilkan skeleton 400–800 ms,
 * berikutnya langsung tampil supaya presentasi tetap cepat. Pasang dengan `key={path}`.
 */
export function PageLoad({ path, skeleton, children }: { path: string; skeleton: ReactNode; children: ReactNode }) {
  const [ready, setReady] = useState(() => loaded.has(path));
  const fail = useDemo((s) => s.failDemo);

  useEffect(() => {
    if (ready) return;
    let alive = true;
    void serverDelay().then(() => {
      if (!alive) return;
      loaded.add(path);
      setReady(true);
    });
    return () => {
      alive = false;
    };
  }, [ready, path]);

  if (!ready) return skeleton;
  if (fail) {
    return (
      <div className="grid flex-1 place-items-center">
        <ErrorState
          message="Data gagal dimuat. Periksa koneksi Anda, lalu coba lagi."
          onRetry={() => {
            loaded.delete(path);
            useDemo.getState().setFailDemo(false);
            setReady(false);
          }}
        />
      </div>
    );
  }
  return children;
}
