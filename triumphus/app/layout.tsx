import type { Metadata } from "next";
import { Orbitron, Rajdhani, Space_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { ThemeToggle } from "@/components/shared/ThemeToggle";
import { CookieConsent } from "@/components/shared/CookieConsent";
import { Providers } from "@/components/providers/SessionProvider";

const orbitron = Orbitron({
  subsets: ["latin"],
  variable: "--font-orbitron",
  weight: ["400", "500", "600", "700", "800", "900"],
});

const rajdhani = Rajdhani({
  subsets: ["latin"],
  variable: "--font-rajdhani",
  weight: ["300", "400", "500", "600", "700"],
});

const spaceMono = Space_Mono({
  subsets: ["latin"],
  variable: "--font-space-mono",
  weight: ["400", "700"],
});

export const metadata: Metadata = {
  title: "Triumphus - AI Business Builder",
  description: "Baue mit KI in Stunden statt Wochen. Strategie, Produkt, Marketing – alles in einem Flow.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="de" suppressHydrationWarning>
      <body className={`${orbitron.variable} ${rajdhani.variable} ${spaceMono.variable} font-sans`}>
        <Providers>
          {children}
          <ThemeToggle />
          <Toaster />
          <CookieConsent />
        </Providers>
      </body>
    </html>
  );
}
