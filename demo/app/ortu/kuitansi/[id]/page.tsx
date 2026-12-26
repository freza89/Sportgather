import { ReceiptScreen } from "@/components/features/receipt-screen";
import { reservedIds } from "@/lib/ids";
import seed from "@/mock/seed.json";

export const dynamicParams = false;

export function generateStaticParams() {
  return [...seed.paymentHistory.map((x) => x.id), ...reservedIds("k")].map((id) => ({ id }));
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ReceiptScreen key={id} id={id} />;
}
