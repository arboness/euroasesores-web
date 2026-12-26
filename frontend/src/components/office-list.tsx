import { mapHref, offices, phoneHref } from "@/lib/site";

import styles from "./office-list.module.css";

export function OfficeList() {
  return (
    <ul className={styles.offices}>
      {offices.map((office) => (
        <li key={office.id}>
          <h3>{office.name}</h3>
          <p className="muted">{office.role}</p>
          <address>
            {office.street}
            <br />
            {office.postalCode} {office.locality} (Pontevedra)
          </address>
          <p className={styles.links}>
            <a href={phoneHref(office.phone)} className={styles.phone}>{office.phone}</a>
            <a href={mapHref(office)} target="_blank" rel="noopener noreferrer">
              Cómo llegar
              <span className="visually-hidden">
                {" "}a la oficina de {office.name} (se abre en otra pestaña)
              </span>
            </a>
          </p>
        </li>
      ))}
    </ul>
  );
}
