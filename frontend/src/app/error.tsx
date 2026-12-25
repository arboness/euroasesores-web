"use client";

import { useEffect } from "react";

type ErrorPageProps = Readonly<{ error: unknown; retry: () => void }>;

export default function ErrorPage({ error, retry }: ErrorPageProps) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <>
      <h1>Ha ocurrido un error</h1>
      <p>No hemos podido mostrar esta página. Inténtelo de nuevo.</p>
      <button type="button" onClick={() => retry()}>Reintentar</button>
    </>
  );
}
