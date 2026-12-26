import { ButtonLink } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/display";

export default function NotFound() {
  return (
    <main className="grid min-h-dvh place-items-center">
      <EmptyState title="Halaman tidak ditemukan" desc="Data ini mungkin sudah hilang setelah demo di-reset.">
        <ButtonLink href="/">Ke halaman peluncur</ButtonLink>
      </EmptyState>
    </main>
  );
}
