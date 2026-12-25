import type { Metadata } from "next";

import { company } from "@/lib/site";

export const metadata: Metadata = { title: "Aviso legal" };

// TODO: add the final legal text once the client approves it.
export default function LegalNoticePage() {
  return (
    <>
      <h1>Aviso legal</h1>
      <p>Titular: {company.legalName}</p>
      <p>CIF: {company.taxId}</p>
      <p>Correo electrónico: {company.email}</p>
    </>
  );
}
