import { DesktopShell } from "@/components/shell/desktop-shell";

export default function Layout({ children }: { children: React.ReactNode }) {
  return <DesktopShell area="admin">{children}</DesktopShell>;
}
