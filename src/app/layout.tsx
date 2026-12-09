import type { Metadata, Viewport } from "next";
import { Inter, STIX_Two_Text } from "next/font/google";
import "./globals.css";
import Tracking from "@/components/Tracking";
import { BRAND, SITE_URL } from "@/lib/site-url";
import { THEME_SCRIPT } from "@/lib/theme";

const sans = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const display = STIX_Two_Text({ subsets: ["latin"], variable: "--font-stix", display: "swap" });

const description = "Check whether ChatGPT, Claude, Gemini and DeepSeek recommend your business, then get listed on the sites they read.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "Saidlark: be the answer when buyers ask AI", template: "%s · Saidlark" },
  description,
  applicationName: BRAND.name,
  openGraph: { type: "website", siteName: BRAND.name, title: "Saidlark: be the answer when buyers ask AI", description, url: "/" },
  twitter: { card: "summary_large_image", title: "Saidlark: be the answer when buyers ask AI", description },
};

// No themeColor here: THEME_SCRIPT sets the theme-color meta from the visitor's choice, which media queries can't see.
export const viewport: Viewport = {};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${display.variable}`} suppressHydrationWarning>
      {/* Sets data-theme before the first paint; suppressHydrationWarning is for that attribute only. */}
      <head>
        {/* eslint-disable-next-line react/no-danger -- a fixed string from src/lib/theme.ts; no user input */}
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="min-h-screen">
        <a href="#main" className="skip-link">Skip to content</a>
        {children}
        {/* The analytics script is served by Vercel only; elsewhere it would 404 and log errors. */}
        {process.env.VERCEL === "1" && <Tracking />}
      </body>
    </html>
  );
}
