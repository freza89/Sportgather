import { AttendanceScreen } from "@/components/features/attendance-screen";
import { reservedIds } from "@/lib/ids";
import seed from "@/mock/seed.json";

export const dynamicParams = false;

export function generateStaticParams() {
  return [...seed.sessions.filter((x) => x.type !== "holiday").map((x) => x.id), ...reservedIds("s")].map((sessionId) => ({ sessionId }));
}

export default async function Page({ params }: { params: Promise<{ sessionId: string }> }) {
  const { sessionId } = await params;
  return <AttendanceScreen key={sessionId} sessionId={sessionId} />;
}
