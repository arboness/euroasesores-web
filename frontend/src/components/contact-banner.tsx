import Link from "next/link";

import { Reveal } from "@/components/reveal";
import { headOffice, phoneHref } from "@/lib/site";

import styles from "./contact-banner.module.css";

export function ContactBanner() {
  return (
    <section className={styles.section} data-nav-section="contact">
      <Reveal className={`container ${styles.banner}`}>
        <h2 className={styles.title}>Cuéntenos su caso</h2>
        <div className="stack">
          <p className="lead">
            Escríbanos o llámenos. Somos un equipo de economistas, graduados sociales y
            abogados.
          </p>
          <div className="actions">
            <Link href="/contacto" className="button">Enviar una consulta</Link>
            <a href={phoneHref(headOffice.phone)} className="action-link">{headOffice.phone}</a>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
