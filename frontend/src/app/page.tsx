import type { Metadata } from "next";
import Link from "next/link";

import { ContactBanner } from "@/components/contact-banner";
import { FrequentQuestions } from "@/components/frequent-questions";
import { OfficeList } from "@/components/office-list";
import { Photo } from "@/components/photo";
import { Reveal } from "@/components/reveal";
import { ServiceExplorer } from "@/components/service-explorer";
import { Timeline } from "@/components/timeline";
import { pageMetadata } from "@/lib/metadata";
import { clientGroups, company, specialities } from "@/lib/site";

import styles from "./page.module.css";

const title = `Asesoría de empresas en Vigo y Porriño | ${company.name}`;

export const metadata: Metadata = {
  ...pageMetadata({
    title,
    description:
      "Asesoría fiscal, laboral, contable y jurídica en Vigo y Porriño para empresas, autónomos y particulares. Economistas, graduados sociales y abogados.",
    path: "/",
  }),
  title: { absolute: title },
};

export default function HomePage() {
  return (
    <>
      <section className={styles.hero}>
        <div className="container">
          <h1 className={styles.heroTitle}>
            Que la empresa que nace llegue a ser grande
          </h1>
        </div>
        <div className={`bleed ${styles.heroBody}`}>
          <div className={styles.heroAside}>
            <p className="lead">
              Ese es, dentro de lo posible, nuestro propósito. Somos una asesoría de
              empresas en Vigo y Porriño, con economistas, graduados sociales y abogados.
            </p>
            <div className="actions">
              <Link href="/contacto" className="button">Enviar una consulta</Link>
              <Link href="/servicios" className="action-link">Ver los servicios</Link>
            </div>
          </div>
          <Photo
            photo="meetingRoom"
            // On wide screens the height may set the size: the photo is cropped at the sides.
            sizes="(min-width: 60rem) max(67vw, min(118vh, 77rem)), 100vw"
            className={styles.heroPhoto}
            isPriority
          />
        </div>
      </section>

      <section className="section surface" data-nav-section="services">
        <Reveal className="container">
          <div className={styles.intro}>
            <h2>Servicios para toda la vida de la empresa</h2>
            <p className="lead">
              Los ámbitos contable, fiscal, laboral y jurídico, atendidos por un mismo
              equipo.
            </p>
          </div>
          <ServiceExplorer />
        </Reveal>
      </section>

      <section className="section" data-nav-section="services">
        <Reveal className="container split">
          <div className="stack">
            <h2>Asuntos en los que estamos especializados</h2>
            <p className="lead">
              Además del asesoramiento general a la empresa, trabajamos de forma
              especializada en estas materias.
            </p>
          </div>
          <ul className={`ruled ${styles.specialities}`}>
            {specialities.map((speciality) => (
              <li key={speciality}>{speciality}</li>
            ))}
          </ul>
        </Reveal>
      </section>

      <section className="section navy" data-nav-section="company">
        <Reveal className="container">
          <h2 className={styles.clientsTitle}>A quién asesoramos</h2>
          <ul className={styles.clients}>
            {clientGroups.map(({ name, detail }) => (
              <li key={name}>
                <span className={styles.clientName}>{name}</span>
                {detail !== undefined && <span className="muted">{detail}</span>}
              </li>
            ))}
          </ul>
        </Reveal>
      </section>

      <section className="section" data-nav-section="company">
        <Reveal className="container">
          <div className={styles.intro}>
            <h2>Desde 1987, junto a nuestros clientes</h2>
            <div className="stack">
              <p className="lead">
                Hemos acompañado el crecimiento de muchos de los clientes que hoy siguen
                con nosotros.
              </p>
              <Link href="/empresa" className="action-link">Conocer la empresa</Link>
            </div>
          </div>
          <Timeline />
        </Reveal>
      </section>

      <section className="section surface">
        <Reveal className="container split">
          <h2>Preguntas frecuentes</h2>
          <FrequentQuestions />
        </Reveal>
      </section>

      <section className="section" data-nav-section="contact">
        <Reveal className="container split">
          <h2>Dos oficinas en la provincia de Pontevedra</h2>
          <OfficeList />
        </Reveal>
      </section>

      <ContactBanner />
    </>
  );
}
