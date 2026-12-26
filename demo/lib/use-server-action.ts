"use client";
import { useCallback, useState } from "react";
import { serverDelay } from "./server";

/** Pola semua aksi: memuat → ubah store → toast (dilakukan di `fn`). */
export function useServerAction() {
  const [loading, setLoading] = useState(false);
  const run = useCallback(async (fn: () => void) => {
    setLoading(true);
    await serverDelay();
    try {
      fn();
    } finally {
      setLoading(false);
    }
  }, []);
  return { loading, run };
}
