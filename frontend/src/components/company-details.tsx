import { company, fullAddress, headOffice } from "@/lib/site";

import styles from "./company-details.module.css";

// Identification data shared by the legal pages.
export function CompanyDetails({ holderLabel }: Readonly<{ holderLabel: string }>) {
  return (
    <dl className={`container ${styles.details}`}>
      <div>
        <dt>{holderLabel}</dt>
        <dd>{company.legalName}</dd>
      </div>
      <div>
        <dt>CIF</dt>
        <dd>{company.taxId}</dd>
      </div>
      <div>
        <dt>Domicilio social</dt>
        <dd>{fullAddress(headOffice)}</dd>
      </div>
      <div>
        <dt>Correo electrónico</dt>
        <dd><a href={`mailto:${company.email}`}>{company.email}</a></dd>
      </div>
    </dl>
  );
}
