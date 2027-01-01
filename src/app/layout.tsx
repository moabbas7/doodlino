import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Sidebar, navProps } from "@/components/shell/Sidebar";
import { TopBar } from "@/components/shell/TopBar";
import { Footer } from "@/components/shell/Footer";
import { SearchPalette } from "@/components/shell/SearchPalette";
import { CopiedToast } from "@/components/CopiedToast";
import { FinderLauncher } from "@/components/finder/FinderLauncher";
import { Away } from "@/components/shell/Away";
import { THEME_SCRIPT } from "@/lib/theme";
import { SITE_URL, SITE_NAME, TAGLINE, asset } from "@/lib/site";
import { totals } from "@/lib/data";
import { mona } from "@/lib/font";

const description = `${totals.components} free animated React and Tailwind CSS components your AI can't mess up. Tell Doodlino what you want, watch it move, then copy the code or one prompt for your AI editor.`;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL + "/"),
  title: { default: `${SITE_NAME}: ${TAGLINE}`, template: `%s | ${SITE_NAME}` },
  description,
  applicationName: SITE_NAME,
  openGraph: { siteName: SITE_NAME, type: "website", title: `${SITE_NAME}: ${TAGLINE}`, description, images: [{ url: `${SITE_URL}/brand/share.png`, width: 1200, height: 630, alt: "Doodlino" }] },
  twitter: { card: "summary_large_image" },
  icons: { icon: [{ url: asset("/favicon.svg"), type: "image/svg+xml" }, { url: asset("/favicon.ico"), sizes: "32x32" }], apple: asset("/apple-touch-icon.png") },
};
export const viewport: Viewport = { themeColor: [{ media: "(prefers-color-scheme: light)", color: "#ece8e4" }, { media: "(prefers-color-scheme: dark)", color: "#161310" }] };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={mona.variable} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} /></head>
      <body id="top" className="min-h-full">
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-bg">Skip to content</a>
        <Sidebar />
        <div className="flex min-h-screen flex-col lg:pl-[258px]">
          <TopBar nav={navProps()} />
          <main id="main" className="flex-1">{children}</main>
          <Footer />
        </div>
        <SearchPalette total={totals.components} />
        <CopiedToast />
        <FinderLauncher />
        <Away />
      </body>
    </html>
  );
}
