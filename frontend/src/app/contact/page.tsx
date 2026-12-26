import type { Metadata } from "next";

import { OfficeList } from "@/components/office-list";
import { PageHeader } from "@/components/page-header";
import { Photo } from "@/components/photo";
import { pageMetadata } from "@/lib/metadata";
import { company } from "@/lib/site";

import { ContactForm } from "./contact-form";
import styles from "./page.module.css";

export const metadata: Metadata = pageMetadata({
  title: "Contacto",
  description:
    "Contacte con Euro Asesores, asesoría en Vigo y Porriño: formulario de consulta, teléfonos, correo electrónico y direcciones.",
  path: "/contacto",
});

export default function ContactPage() {
  return (
    <>
      <div className={`navy ${styles.intro}`}>
        <PageHeader
          title="Contacto"
          lead="Cuéntenos qué necesita su empresa. También puede llamar o acudir a cualquiera de nuestras dos oficinas."
        />
        <Photo
          photo="privateOffice"
          // On wide screens the height sets the size: the photo is cropped at the sides.
          sizes="(min-width: 60rem) max(50vw, 48rem), 100vw"
          className={styles.photo}
        />
      </div>
      <div className={`container ${styles.columns}`}>
        <section aria-labelledby="contact-form" data-contact-form>
          <h2 id="contact-form" className={styles.title}>Envíenos su consulta</h2>
          <ContactForm />
        </section>
        <section aria-labelledby="contact-offices" className={styles.details}>
          <h2 id="contact-offices" className={styles.title}>Oficinas</h2>
          <OfficeList />
          <div>
            <h3>Correo electrónico</h3>
            <a href={`mailto:${company.email}`} className={styles.email}>{company.email}</a>
          </div>
        </section>
      </div>
    </>
  );
}
