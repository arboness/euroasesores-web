import type { Metadata } from "next";

import { CompanyDetails } from "@/components/company-details";
import { PageHeader } from "@/components/page-header";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Aviso legal",
  description:
    "Aviso legal y datos identificativos del titular de la web de Euro Asesores.",
  path: "/aviso-legal",
});

// TODO: add the final legal text once the client approves it.
export default function LegalNoticePage() {
  return (
    <>
      <PageHeader title="Aviso legal" />
      <CompanyDetails holderLabel="Titular" />
    </>
  );
}
