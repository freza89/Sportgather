import { PayScreen } from "@/components/features/pay-screen";
import { reservedIds } from "@/lib/ids";
import seed from "@/mock/seed.json";

export const dynamicParams = false;

export function generateStaticParams() {
  return [...seed.invoices.map((x) => x.id), ...reservedIds("inv")].map((invoiceId) => ({ invoiceId }));
}

export default async function Page({ params }: { params: Promise<{ invoiceId: string }> }) {
  const { invoiceId } = await params;
  return <PayScreen key={invoiceId} invoiceId={invoiceId} />;
}
