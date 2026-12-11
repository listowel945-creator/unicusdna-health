import type { Metadata, Viewport } from "next";
import { JetBrains_Mono, Plus_Jakarta_Sans, Source_Serif_4 } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { MobileTabBar } from "@/components/MobileTabBar";
import { site } from "@/lib/site";

const jakarta = Plus_Jakarta_Sans({ variable: "--font-jakarta", subsets: ["latin"], display: "swap" });
const serif = Source_Serif_4({ variable: "--font-source-serif", subsets: ["latin"], display: "swap" });
const mono = JetBrains_Mono({ variable: "--font-jetbrains", subsets: ["latin"], display: "swap", weight: ["400", "600"] });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.displayName}: ${site.tagline}`, template: `%s · ${site.displayName}` },
  description: site.description,
  openGraph: { siteName: site.displayName, type: "website", locale: "en_GH" },
  // Keep the preview out of search engines until launch (Stage 6).
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: "#0B1026",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-GH" className={`${jakarta.variable} ${serif.variable} ${mono.variable} antialiased`}>
      <body className="flex min-h-screen flex-col pb-16 font-sans lg:pb-0">
        <Header />
        <main id="main" className="flex-1">{children}</main>
        <Footer />
        <MobileTabBar />
      </body>
    </html>
  );
}
