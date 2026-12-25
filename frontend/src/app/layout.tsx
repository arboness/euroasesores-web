import type { Metadata } from "next";
import type { ReactNode } from "react";

import { company } from "@/lib/site";

export const metadata: Metadata = {
  title: {
    default: `${company.name} | Asesoría de empresas en Vigo`,
    template: `%s | ${company.name}`,
  },
  description:
    "Asesoría en Vigo para empresas, autónomos y particulares: fiscal, laboral, contable, jurídica y financiera.",
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="es">
      <body>
        <header>
          <nav aria-label="Principal">
            <ul>
              <li><a href="/">Inicio</a></li>
              <li><a href="/empresa">La empresa</a></li>
              <li><a href="/servicios">Servicios</a></li>
              <li><a href="/contacto">Contacto</a></li>
            </ul>
          </nav>
        </header>
        <main>{children}</main>
        <footer>
          <p>{company.legalName}</p>
          <ul>
            <li><a href="/aviso-legal">Aviso legal</a></li>
            <li><a href="/privacidad">Política de privacidad</a></li>
          </ul>
        </footer>
      </body>
    </html>
  );
}
