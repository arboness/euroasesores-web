"use client";

import ErrorPage from "./error";

type GlobalErrorPageProps = Readonly<{ error: unknown; retry: () => void }>;

// Replaces the root layout when it fails, so it needs its own html and body.
export default function GlobalErrorPage({ error, retry }: GlobalErrorPageProps) {
  return (
    <html lang="es">
      <body>
        <title>Ha ocurrido un error | Euro Asesores</title>
        <main>
          <ErrorPage error={error} retry={retry} />
        </main>
      </body>
    </html>
  );
}
