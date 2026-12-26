import Link from "next/link";

import { ServiceIcon } from "@/components/service-icon";
import { serviceUrl, type Service } from "@/lib/services";
import { useIsHydrated } from "@/lib/use-is-hydrated";

import styles from "./service-card.module.css";

type ServiceCardProps = Readonly<{
  service: Service;
  // Undefined when there is nothing selected.
  isHighlighted: boolean | undefined;
  isOpen: boolean;
  onToggle: () => void;
}>;

export function detailId(service: Service): string {
  return `detail-${service.slug}`;
}

export function ServiceCard({ service, isHighlighted, isOpen, onToggle }: ServiceCardProps) {
  const isHydrated = useIsHydrated();

  return (
    <li className={styles.item} data-highlighted={isHighlighted}>
      <div className={styles.card} data-open={isOpen}>
        <ServiceIcon slug={service.slug} className={styles.icon} />
        <h3 className={styles.name}>
          {/* Without JavaScript the detail is always visible and there is nothing to press. */}
          {isHydrated ? (
            <button
              type="button"
              className={styles.toggle}
              aria-expanded={isOpen}
              aria-controls={detailId(service)}
              onClick={onToggle}
            >
              {service.name}
            </button>
          ) : (
            <span className={styles.toggle}>{service.name}</span>
          )}
        </h3>
        <p className={styles.summary}>{service.summary}</p>
        <p className={styles.tag}>{isHighlighted === true && "Destacado"}</p>
        <span className={styles.sign} aria-hidden="true" />
      </div>
      {/* Closed, it stays here for search engines and for browsers without JavaScript. */}
      {!isOpen && <DetailPanel service={service} isOpen={false} />}
    </li>
  );
}

// Detail of an open card, which the list places below the row of the card.
export function ServiceDetail({ service }: Readonly<{ service: Service }>) {
  return (
    <li className={styles.item}>
      <DetailPanel service={service} isOpen />
    </li>
  );
}

function DetailPanel({ service, isOpen }: Readonly<{ service: Service; isOpen: boolean }>) {
  return (
    <div id={detailId(service)} className={styles.panel} hidden={!isOpen}>
      <div className="stack">
        <h4 className={styles.title}>{service.title}</h4>
        {service.description.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
        <Link href={serviceUrl(service)} className="action-link">
          Ver la página de {service.title.toLowerCase()}
        </Link>
      </div>
      <div className={styles.lists}>
        <div>
          <h4 className={styles.listTitle}>Qué incluye</h4>
          <ul className={styles.included}>
            {service.includes.map((item) => <li key={item}>{item}</li>)}
          </ul>
        </div>
        {service.extraCost && (
          <div className={styles.extraCost}>
            <h4 className={styles.listTitle}>Con coste adicional</h4>
            <ul>
              {service.extraCost.map((item) => <li key={item}>{item}</li>)}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
