"use client";
import { Input, Select } from "@/components/ui/form";

export interface BankForm { bank: string; number: string; holder: string }
export const BANKS = ["BCA", "Mandiri", "BNI", "BRI", "BSI", "CIMB Niaga"];

export const bankErrors = (f: BankForm, clubName: string) => ({
  number: /^\d{8,16}$/.test(f.number) ? undefined : "Nomor rekening terdiri dari 8–16 angka",
  holder: f.holder.trim().toLowerCase() === clubName.trim().toLowerCase() ? undefined : "Nama pemilik tidak cocok dengan nama klub",
});

export function BankFields({ value, onChange, errors }: { value: BankForm; onChange: (f: BankForm) => void; errors: Partial<ReturnType<typeof bankErrors>> }) {
  return (
    <>
      <Select label="Bank" value={value.bank} onChange={(e) => onChange({ ...value, bank: e.target.value })}>{BANKS.map((b) => <option key={b}>{b}</option>)}</Select>
      <Input label="Nomor rekening" inputMode="numeric" autoComplete="off" value={value.number} error={errors.number} onChange={(e) => onChange({ ...value, number: e.target.value.replace(/\D/g, "") })} />
      <Input label="Nama pemilik" value={value.holder} error={errors.holder} onChange={(e) => onChange({ ...value, holder: e.target.value })} />
    </>
  );
}
