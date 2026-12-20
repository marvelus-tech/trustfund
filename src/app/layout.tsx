import type { Metadata } from "next";
import { Geist, Geist_Mono, Source_Serif_4 } from "next/font/google";

import { AppProviders } from "@/components/providers/AppProviders";
import { RoutePageShell } from "@/components/layout/RoutePageShell";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { ClusterBanner } from "@/components/trust/ClusterBanner";
import { descriptions } from "@/lib/seo";
import { SITE_URL } from "@/lib/site";

import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const sourceSerif = Source_Serif_4({
  variable: "--font-display-serif",
  subsets: ["latin"],
  weight: ["500", "600"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Trust Fund | USDC usability studies on Solana",
    template: "%s | Trust Fund",
  },
  description: descriptions.layout,
  alternates: { canonical: "/" },
  openGraph: {
    siteName: "Trust Fund",
    locale: "en_US",
    type: "website",
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "Trust Fund: USDC usability studies on Solana",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    images: ["/opengraph-image"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} ${sourceSerif.variable} flex min-h-screen flex-col antialiased`}
      >
        <AppProviders>
          <div className="sticky top-0 z-40">
            <ClusterBanner />
            <SiteHeader />
          </div>
          <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:py-12">
            <RoutePageShell>{children}</RoutePageShell>
          </main>
          <SiteFooter />
        </AppProviders>
      </body>
    </html>
  );
}
