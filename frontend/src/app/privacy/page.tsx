import type { Metadata } from "next";

import { CompanyDetails } from "@/components/company-details";
import { PageHeader } from "@/components/page-header";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Política de privacidad",
  description:
    "Política de privacidad de Euro Asesores: responsable del tratamiento de los datos personales y datos de contacto.",
  path: "/privacidad",
});

// TODO: add the final legal text once the client approves it.
export default function PrivacyPage() {
  return (
    <>
      <PageHeader title="Política de privacidad" />
      <CompanyDetails holderLabel="Responsable" />
    </>
  );
}
