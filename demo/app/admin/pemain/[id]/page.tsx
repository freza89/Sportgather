import { PlayerScreen } from "@/components/features/player-screen";
import { reservedIds } from "@/lib/ids";
import seed from "@/mock/seed.json";

export const dynamicParams = false;

export function generateStaticParams() {
  return [...seed.players.map((x) => x.id), ...reservedIds("p")].map((id) => ({ id }));
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <PlayerScreen key={id} id={id} />;
}
