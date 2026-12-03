import type { Metadata } from "next";
import { Figtree, Unbounded } from "next/font/google";
import "./globals.css";

const display = Unbounded({ subsets: ["latin"], weight: ["600", "800"], variable: "--font-display" });
const body = Figtree({ subsets: ["latin"], variable: "--font-body" });

export const metadata: Metadata = {
  title: "plusone – find the party behind the door",
  description: "Find or host house parties, chess nights, wine clubs and supper tables near you.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${display.variable} ${body.variable} font-sans`}>{children}</body>
    </html>
  );
}
