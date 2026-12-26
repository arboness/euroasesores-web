"use client";

import { fontVariables } from "@/lib/fonts";

import ErrorPage from "./error";
import "./globals.css";

type GlobalErrorPageProps = Readonly<{ error: unknown; retry: () => void }>;

// Replaces the root layout when it fails, so it needs its own html, body and styles.
export default function GlobalErrorPage({ error, retry }: GlobalErrorPageProps) {
  return (
    <html lang="es" className={fontVariables}>
      <body>
        <title>Ha ocurrido un error | Euro Asesores</title>
        <main>
          <ErrorPage error={error} retry={retry} />
        </main>
      </body>
    </html>
  );
}
