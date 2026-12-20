import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "DERIVA — O Litoral e o Mar",
  description:
    "Simulador sistémico mobile-first de deriva litoral, defesa costeira, ZEE, upwelling e pesca sustentável.",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Deriva",
  },
};

export const viewport: Viewport = {
  themeColor: "#0c0a09",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-PT" className="dark">
      <body className="bg-stone-950 text-stone-100 antialiased selection:bg-amber-500/30">
        {children}
      </body>
    </html>
  );
}
