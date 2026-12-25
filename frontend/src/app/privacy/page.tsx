import type { Metadata } from "next";

import { company } from "@/lib/site";

export const metadata: Metadata = {
  title: "Política de privacidad",
  description:
    "Política de privacidad de Euro Asesores: responsable del tratamiento de los datos personales y datos de contacto.",
};

// TODO: add the final legal text once the client approves it.
export default function PrivacyPage() {
  return (
    <>
      <h1>Política de privacidad</h1>
      <p>Responsable: {company.legalName}</p>
      <p>CIF: {company.taxId}</p>
      <p>Correo electrónico: {company.email}</p>
    </>
  );
}
