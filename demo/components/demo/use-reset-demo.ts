"use client";
import { useServerAction } from "@/lib/use-server-action";
import { useDemo } from "@/store";
import { toast } from "@/store/toast";

export function useResetDemo() {
  const { loading, run } = useServerAction();
  const reset = () =>
    run(() => {
      useDemo.getState().resetDemo();
      toast("Data demo kembali ke awal");
    });
  return { loading, reset };
}
