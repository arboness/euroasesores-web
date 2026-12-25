import type { Metadata } from "next";

import { offices } from "@/lib/site";

export const metadata: Metadata = {
  title: "La empresa",
  description:
    "Conozca Euro Asesores: direcciones y teléfonos de nuestras oficinas en Vigo y Porriño (Pontevedra).",
};

export default function CompanyPage() {
  return (
    <>
      <h1>La empresa</h1>
      <h2>Oficinas</h2>
      <ul>
        {offices.map((office) => (
          <li key={office.name}>
            {office.name}: {office.address}. Teléfono: {office.phone}
          </li>
        ))}
      </ul>
    </>
  );
}
