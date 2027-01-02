import type { Metadata } from "next";
import { Geist_Mono, Instrument_Sans, Instrument_Serif, Source_Serif_4 } from "next/font/google";

import { AppProviders } from "@/components/providers/AppProviders";
import { RoutePageShell } from "@/components/layout/RoutePageShell";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { ClusterBanner } from "@/components/trust/ClusterBanner";
import { isWaitlistMode } from "@/lib/launch";
import { descriptions } from "@/lib/seo";
import { SITE_NAME, SITE_URL } from "@/lib/site";

import "./globals.css";

const instrumentSans = Instrument_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  display: "swap",
});

const sourceSerif = Source_Serif_4({
  variable: "--font-serif",
  subsets: ["latin"],
  style: ["italic"],
  display: "swap",
});

const instrumentSerif = Instrument_Serif({
  variable: "--font-instrument-serif",
  subsets: ["latin"],
  weight: "400",
  style: ["italic"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "nTrust | USDC usability studies on Solana",
    template: `%s | ${SITE_NAME}`,
  },
  description: descriptions.layout,
  alternates: { canonical: "/" },
  openGraph: {
    siteName: SITE_NAME,
    locale: "en_US",
    type: "website",
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "nTrust: USDC usability studies on Solana",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    images: ["/opengraph-image"],
  },
  icons: {
    icon: [
      { url: "/marketing/brand/favicon.ico", sizes: "48x48" },
      { url: "/marketing/brand/favicon.svg", type: "image/svg+xml" },
      { url: "/marketing/brand/favicon-16.png", sizes: "16x16", type: "image/png" },
      { url: "/marketing/brand/favicon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/marketing/brand/favicon-48.png", sizes: "48x48", type: "image/png" },
    ],
    apple: [
      {
        url: "/marketing/brand/apple-touch-icon.png",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const waitlist = isWaitlistMode();

  return (
    <html lang="en">
      <head>
        <script
          src="https://analytics.ahrefs.com/analytics.js"
          data-key="rvBnasrONjdfsdwhpXmckQ"
          async
        />
      </head>
      <body
        className={`${instrumentSans.variable} ${geistMono.variable} ${sourceSerif.variable} ${instrumentSerif.variable} flex min-h-screen flex-col font-sans antialiased ${waitlist ? "ledger-waitlist" : ""}`}
      >
        <AppProviders>
          <div className="sticky top-0 z-40">
            {!waitlist ? <ClusterBanner /> : null}
            <SiteHeader />
          </div>
          <main className={waitlist ? "ledger-main flex-1" : "mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:py-12"}>
            <RoutePageShell>{children}</RoutePageShell>
          </main>
          <SiteFooter />
        </AppProviders>
      </body>
    </html>
  );
}
