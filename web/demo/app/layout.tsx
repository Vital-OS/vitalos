import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "VitalOS · Smart Logging",
  description: "Dein persönliches Journal mit sechs verbundenen Skills.",
  icons: { icon: "/favicon.svg" },
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="de-AT"><body>{children}</body></html>;
}
