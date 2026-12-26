"use client";

import { useEffect } from "react";

import { Notice } from "@/components/notice";

type ErrorPageProps = Readonly<{ error: unknown; retry: () => void }>;

export default function ErrorPage({ error, retry }: ErrorPageProps) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <Notice
      title="Ha ocurrido un error"
      text="No hemos podido mostrar esta página. Inténtelo de nuevo."
    >
      <button type="button" className="button" onClick={() => retry()}>Reintentar</button>
    </Notice>
  );
}
