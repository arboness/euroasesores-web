import type { Metadata } from "next";

import { ContactForm } from "./contact-form";

export const metadata: Metadata = {
  title: "Contacto",
  description:
    "Contacte con Euro Asesores, asesoría en Vigo y Porriño, y envíenos su consulta mediante el formulario.",
};

export default function ContactPage() {
  return (
    <>
      <h1>Contacto</h1>
      <ContactForm />
    </>
  );
}
