import { Suspense } from "react";
import { AssessmentScreen } from "@/components/features/assessment-screen";
import { reservedIds } from "@/lib/ids";
import seed from "@/mock/seed.json";

export const dynamicParams = false;

export function generateStaticParams() {
  return [...seed.players.map((x) => x.id), ...reservedIds("p")].map((playerId) => ({ playerId }));
}

export default async function Page({ params }: { params: Promise<{ playerId: string }> }) {
  const { playerId } = await params;
  return <Suspense><AssessmentScreen key={playerId} playerId={playerId} /></Suspense>;
}
