import type { ReactNode } from "react";

import styles from "./page-header.module.css";

type PageHeaderProps = Readonly<{
  title: string;
  lead?: string;
  breadcrumb?: ReactNode;
  icon?: ReactNode;
}>;

export function PageHeader({ title, lead, breadcrumb, icon }: PageHeaderProps) {
  return (
    <div className={`container ${styles.header}`}>
      {breadcrumb}
      {icon !== undefined && <div className={styles.icon}>{icon}</div>}
      <h1 className={styles.title}>{title}</h1>
      {lead !== undefined && <p className="lead">{lead}</p>}
    </div>
  );
}
