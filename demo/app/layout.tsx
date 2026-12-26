import type { Metadata, Viewport } from "next";
import { Inter, Sora } from "next/font/google";
import { PrintArea } from "@/components/demo/print-area";
import { RoleSwitcher } from "@/components/demo/role-switcher";
import { StoreHydrator } from "@/components/demo/store-hydrator";
import { Toaster } from "@/components/ui/toaster";
import { APP_NAME } from "@/lib/constants";
import "./globals.css";

const sora = Sora({ subsets: ["latin"], variable: "--font-sora" });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: `Demo ${APP_NAME}`,
  description: "Sistem manajemen klub basket KU8–KU16. Demo dengan data fiktif.",
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#0B121A" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={`${sora.variable} ${inter.variable}`}>
      {/* Ekstensi browser sering menambah atribut ke <body>; bukan perbedaan dari aplikasi. */}
      <body suppressHydrationWarning>
        <StoreHydrator />
        <PrintArea>
          {children}
          <RoleSwitcher />
        </PrintArea>
        <Toaster />
      </body>
    </html>
  );
}
