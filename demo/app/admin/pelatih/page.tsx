import { StaffScreen } from "@/components/features/staff-screen";

/** Admin mengelola pelatih saja; owner dan admin lain dikelola owner di Staf & Peran. */
export default function Page() {
  return <StaffScreen coachOnly />;
}
