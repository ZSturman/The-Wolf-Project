import type { Metadata, Viewport } from "next";
import "@fontsource-variable/manrope";
import "@fontsource-variable/newsreader";
import { DemoBanner } from "@/components/demo-banner";
import { dataBackend } from "@/lib/data/mode";
import { ModeProvider } from "@/lib/sandbox/mode-context";
import { getSiteUrl } from "@/lib/site-url";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: "Tallgrass Lifeline — fictional demo",
    template: "%s · Tallgrass Lifeline (fictional demo)",
  },
  description:
    "An unofficial portfolio demonstration of an emergency veterinary-care fundraising and case-intake platform. All organisations, people, animals and money are fictional.",
  robots: { index: false, follow: false },
  openGraph: {
    title: "Tallgrass Lifeline — fictional software demonstration",
    description:
      "Case fundraising, intake review, a family portal and a transparency dashboard — built with Next.js. All data is synthetic.",
  },
};

export const viewport: Viewport = {
  themeColor: "#1f5a43",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="flex min-h-full flex-col">
        <ModeProvider mode={dataBackend()}>
          <DemoBanner />
          {children}
        </ModeProvider>
      </body>
    </html>
  );
}
