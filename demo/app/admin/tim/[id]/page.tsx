import { TeamScreen } from "@/components/features/team-screen";
import { reservedIds } from "@/lib/ids";
import seed from "@/mock/seed.json";

export const dynamicParams = false;

export function generateStaticParams() {
  return [...seed.teams.map((x) => x.id), ...reservedIds("t")].map((id) => ({ id }));
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <TeamScreen key={id} id={id} />;
}
