import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";

import { JsonLd } from "@/components/json-ld";
import { MobileContactBar } from "@/components/mobile-contact-bar";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { fontVariables } from "@/lib/fonts";
import { company } from "@/lib/site";
import { organizationData } from "@/lib/structured-data";

import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(company.url),
  title: {
    default: `${company.name} | Asesoría de empresas en Vigo y Porriño`,
    template: `%s | ${company.name}`,
  },
  description:
    "Asesoría en Vigo y Porriño para empresas, autónomos y particulares: fiscal, laboral, contable, jurídica y financiera.",
  twitter: { card: "summary_large_image" },
};

// Lets the contact bar fill the safe area at the bottom of the screen.
export const viewport: Viewport = { viewportFit: "cover" };

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="es" className={fontVariables}>
      <body>
        <a href="#content" className="skip-link">Saltar al contenido</a>
        <SiteHeader />
        <main id="content" tabIndex={-1}>{children}</main>
        <SiteFooter />
        <MobileContactBar />
        <JsonLd data={organizationData} />
      </body>
    </html>
  );
}
