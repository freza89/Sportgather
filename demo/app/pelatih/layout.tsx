import { MobileShell } from "@/components/shell/mobile-shell";

export default function Layout({ children }: { children: React.ReactNode }) {
  return <MobileShell area="coach">{children}</MobileShell>;
}
