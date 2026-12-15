import type { Metadata, Viewport } from "next";
import "@fontsource-variable/manrope";
import { DemoBanner } from "@/components/demo-banner";
import { publicSiteConfig, siteMode } from "@/lib/data/mode";
import { ModeProvider } from "@/lib/sandbox/mode-context";
import { getSiteUrl } from "@/lib/site-url";
import "./globals.css";

const isProduction = siteMode() === "production";

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: isProduction ? "The Wolf Project | Your Dog Can Stay" : "The Wolf Project | Platform demonstration",
    template: isProduction ? "%s | The Wolf Project" : "%s | The Wolf Project (demo)",
  },
  description:
    "The Wolf Project helps families access emergency veterinary care so dogs can stay in the homes where they belong.",
  // Only an intentionally configured production deployment may be indexed.
  robots: isProduction ? undefined : { index: false, follow: false },
  icons: { icon: "/brand/wolf-project-logo.png", apple: "/brand/wolf-project-logo.png" },
  openGraph: {
    title: "The Wolf Project | Your Dog Can Stay",
    description:
      "When treatment exists but access to care doesn't, The Wolf Project helps families keep dogs where they belong — at home.",
    images: [{ url: "/brand/wolf-project-logo.png", width: 512, height: 512, alt: "The Wolf Project logo" }],
  },
};

export const viewport: Viewport = {
  themeColor: "#111111",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="flex min-h-full flex-col">
        <ModeProvider config={publicSiteConfig()}>
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-3 focus:z-[60] focus:rounded-lg focus:bg-surface focus:px-3 focus:py-2 focus:shadow-lg"
          >
            Skip to content
          </a>
          <DemoBanner />
          {children}
        </ModeProvider>
      </body>
    </html>
  );
}
