import type { Metadata } from "next";
import Link from "next/link";

import { Notice } from "@/components/notice";

export const metadata: Metadata = {
  title: "Página no encontrada",
  description: "La página que busca no existe o ha cambiado de dirección.",
};

export default function NotFoundPage() {
  return (
    <Notice
      title="Página no encontrada"
      text="La página que busca no existe o ha cambiado de dirección."
    >
      <Link href="/" className="button">Volver al inicio</Link>
      <Link href="/servicios" className="action-link">Ver los servicios</Link>
    </Notice>
  );
}
