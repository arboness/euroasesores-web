import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Página no encontrada",
  description: "La página que busca no existe o ha cambiado de dirección.",
};

export default function NotFoundPage() {
  return (
    <>
      <h1>Página no encontrada</h1>
      <p>La página que busca no existe o ha cambiado de dirección.</p>
      <a href="/">Volver al inicio</a>
    </>
  );
}
