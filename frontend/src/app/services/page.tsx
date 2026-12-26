import type { Metadata } from "next";

import { ContactBanner } from "@/components/contact-banner";
import { PageHeader } from "@/components/page-header";
import { ServiceExplorer } from "@/components/service-explorer";
import { pageMetadata } from "@/lib/metadata";

import styles from "./page.module.css";

export const metadata: Metadata = pageMetadata({
  title: "Servicios de asesoría en Vigo y Porriño",
  description:
    "Servicios de asesoría en Vigo y Porriño: contabilidad, fiscal, laboral, mercantil, jurídico, financiero, subvenciones y recursos humanos.",
  path: "/servicios",
});

export default function ServicesPage() {
  return (
    <>
      <div className="navy">
        <PageHeader
          title="Servicios"
          lead="Ocho áreas de trabajo que abarcan la vida de la empresa: sus cuentas, sus impuestos, su personal, sus contratos y su financiación."
        />
      </div>
      <section className={`surface ${styles.index}`} aria-labelledby="service-index">
        <div className="container">
          <h2 id="service-index" className="visually-hidden">Áreas de trabajo</h2>
          <ServiceExplorer />
        </div>
      </section>
      <ContactBanner />
    </>
  );
}
