import type { Metadata } from "next";

import { ContactBanner } from "@/components/contact-banner";
import { OfficeList } from "@/components/office-list";
import { PageHeader } from "@/components/page-header";
import { Reveal } from "@/components/reveal";
import { Timeline } from "@/components/timeline";
import { pageMetadata } from "@/lib/metadata";
import { partners } from "@/lib/site";

import styles from "./page.module.css";

export const metadata: Metadata = pageMetadata({
  title: "La empresa: economistas, graduados sociales y abogados",
  description:
    "Conozca Euro Asesores: historia, forma de trabajar, socios fundadores y oficinas en Porriño y Vigo (Pontevedra).",
  path: "/empresa",
});

export default function CompanyPage() {
  return (
    <>
      <PageHeader
        title="Economistas, graduados sociales y abogados"
        lead="Euro Asesores se constituyó el 1 de abril de 2004, con una experiencia en el asesoramiento a empresas que arranca en 1987."
      />

      <section className="section navy">
        <Reveal className="container">
          <h2 className={styles.title}>Historia</h2>
          <Timeline />
        </Reveal>
      </section>

      <section className="section">
        <Reveal className="container split">
          <h2>Forma de trabajar</h2>
          <ul className={`ruled ${styles.principles}`}>
            <li>
              <h3>Un cliente asesorado y satisfecho</h3>
              <p className="muted">
                Es lo que buscamos con cada empresa, autónomo o particular que nos confía
                sus asuntos.
              </p>
            </li>
            <li>
              <h3>Crecer con la empresa</h3>
              <p className="muted">
                Queremos que la pequeña o mediana empresa que nace llegue a ser, dentro
                de lo posible, una gran empresa. Desde 1987 hemos acompañado el
                crecimiento de muchos de nuestros clientes actuales, que siguen con
                nosotros.
              </p>
            </li>
            <li>
              <h3>Un solo equipo</h3>
              <p className="muted">
                Reunimos los ámbitos contable, fiscal, laboral y jurídico. En este último
                trabajamos en derecho civil, mercantil, penal, concursal y laboral, y
                también somos administradores concursales.
              </p>
            </li>
          </ul>
        </Reveal>
      </section>

      <section aria-labelledby="partners">
        <div className={styles.band}>
          {/* Decorative: its blur and white veil are part of the file on purpose. */}
          <img
            className={styles.bandImage}
            src="/images/socios-fondo.webp"
            alt=""
            width={1248}
            height={832}
            loading="lazy"
            decoding="async"
            draggable={false}
          />
          <div className={`container ${styles.bandText}`}>
            <h2 id="partners">Socios fundadores</h2>
            <p>
              Hemos acompañado el crecimiento de muchos de los clientes que hoy siguen con
              nosotros.
            </p>
          </div>
        </div>
        <Reveal className={`container ${styles.partnerList}`}>
          <ul className={`ruled ${styles.partners}`}>
            {partners.map(({ name, role, bio, focus }) => (
              <li key={name} className={styles.partner}>
                <div>
                  <h3>{name}</h3>
                  <p className="muted">{role}</p>
                </div>
                <div className="stack">
                  <p>{bio}</p>
                  {focus !== undefined && <p className="muted">{focus}</p>}
                </div>
              </li>
            ))}
          </ul>
        </Reveal>
      </section>

      <section className="section surface">
        <Reveal className="container split">
          <h2>Oficinas</h2>
          <OfficeList />
        </Reveal>
      </section>

      <ContactBanner />
    </>
  );
}
