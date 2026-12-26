"use client";
import { useState } from "react";
import { Button, type ButtonVariant } from "@/components/ui/button";
import { Textarea } from "@/components/ui/form";
import { Dialog } from "@/components/ui/overlay";
import { useServerAction } from "@/lib/use-server-action";

/** Dialog dengan alasan wajib: tolak, batalkan, minta hapus data. */
export function ReasonDialog({ open, onOpenChange, title, desc, label = "Alasan", confirm, variant = "danger", onSubmit }: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  title: string;
  desc?: string;
  label?: string;
  confirm: string;
  variant?: ButtonVariant;
  onSubmit: (reason: string) => void;
}) {
  const [reason, setReason] = useState("");
  const [touched, setTouched] = useState(false);
  const { loading, run } = useServerAction();
  const error = touched && !reason.trim() ? "Alasan wajib diisi" : undefined;
  const change = (o: boolean) => {
    if (!o) {
      setReason("");
      setTouched(false);
    }
    onOpenChange(o);
  };
  const submit = () => {
    setTouched(true);
    if (!reason.trim()) return;
    void run(() => {
      onSubmit(reason.trim());
      change(false);
    });
  };
  return (
    <Dialog open={open} onOpenChange={change} title={title} desc={desc} footer={<><Button variant="secondary" onClick={() => change(false)}>Batal</Button><Button variant={variant} loading={loading} onClick={submit}>{confirm}</Button></>}>
      <Textarea label={label} value={reason} error={error} onChange={(e) => setReason(e.target.value)} onBlur={() => setTouched(true)} />
    </Dialog>
  );
}
