import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import { SiteHeader, SiteFooter } from "@/components/chrome";
import { brand } from "@/lib/site";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Forma Systems — Private AI Workstations",
    template: "%s | Forma Systems",
  },
  description:
    "Explore compact, on-premises AI workstations, private knowledge bases and local inference for your team.",
  icons: { icon: brand.logo },
};
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={GeistSans.variable + " " + GeistMono.variable}>
      <body>
        <a className="skip" href="#main">
          Skip to content
        </a>
        <SiteHeader />
        <main id="main">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
