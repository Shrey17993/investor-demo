import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";

const inter = localFont({
  src: [
    { path: "../../public/fonts/Inter-100.ttf", weight: "100" },
    { path: "../../public/fonts/Inter-200.ttf", weight: "200" },
    { path: "../../public/fonts/Inter-300.ttf", weight: "300" },
    { path: "../../public/fonts/Inter-400.ttf", weight: "400" },
    { path: "../../public/fonts/Inter-500.ttf", weight: "500" },
    { path: "../../public/fonts/Inter-600.ttf", weight: "600" },
    { path: "../../public/fonts/Inter-700.ttf", weight: "700" },
    { path: "../../public/fonts/Inter-800.ttf", weight: "800" },
    { path: "../../public/fonts/Inter-900.ttf", weight: "900" },
  ],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = localFont({
  src: [
    { path: "../../public/fonts/JetBrainsMono-100.ttf", weight: "100" },
    { path: "../../public/fonts/JetBrainsMono-200.ttf", weight: "200" },
    { path: "../../public/fonts/JetBrainsMono-300.ttf", weight: "300" },
    { path: "../../public/fonts/JetBrainsMono-400.ttf", weight: "400" },
    { path: "../../public/fonts/JetBrainsMono-500.ttf", weight: "500" },
    { path: "../../public/fonts/JetBrainsMono-600.ttf", weight: "600" },
    { path: "../../public/fonts/JetBrainsMono-700.ttf", weight: "700" },
    { path: "../../public/fonts/JetBrainsMono-800.ttf", weight: "800" },
  ],
  variable: "--font-jetbrains",
  display: "swap",
});

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: "Phasor — Spatial Intelligence",
  description: "AI Decision Engine for Commercial Buildings",
  icons: {
    icon: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="4" fill="%2308090a"/><text x="16" y="22" font-size="18" font-weight="800" text-anchor="middle" fill="%2300ff66" font-family="monospace">P</text></svg>',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${jetbrainsMono.variable} h-full antialiased`}
      style={{ fontFamily: "var(--font-inter), system-ui, sans-serif" }}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
