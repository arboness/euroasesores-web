import Link from "next/link";

import { Logo } from "@/components/logo";
import { serviceUrl, services } from "@/lib/services";
import { company, fullAddress, navigation, offices, phoneHref } from "@/lib/site";

import styles from "./site-footer.module.css";

export function SiteFooter() {
  return (
    <footer className={styles.footer}>
      <div className={`container ${styles.columns}`}>
        <div className={styles.contact}>
          <Logo className={styles.logo} />
          <a href={`mailto:${company.email}`}>{company.email}</a>
          {offices.map((office) => (
            <address key={office.id}>
              <strong>{office.name}</strong>
              <br />
              {fullAddress(office)}
              <br />
              <a href={phoneHref(office.phone)}>{office.phone}</a>
            </address>
          ))}
        </div>
        <nav aria-label="Servicios" className={styles.services}>
          <ul>
            {services.map((service) => (
              <li key={service.slug}>
                <Link href={serviceUrl(service)}>{service.name}</Link>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-label="Pie de página">
          <ul>
            <li><Link href="/">Inicio</Link></li>
            {navigation.map(({ href, label }) => (
              <li key={href}><Link href={href}>{label}</Link></li>
            ))}
          </ul>
        </nav>
      </div>
      <div className={`container ${styles.legal}`}>
        <p>{company.legalName}</p>
        <ul>
          <li><Link href="/aviso-legal">Aviso legal</Link></li>
          <li><Link href="/privacidad">Política de privacidad</Link></li>
        </ul>
      </div>
    </footer>
  );
}
