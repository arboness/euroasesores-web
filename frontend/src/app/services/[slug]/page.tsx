import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { ContactBanner } from "@/components/contact-banner";
import { JsonLd } from "@/components/json-ld";
import { PageHeader } from "@/components/page-header";
import { Reveal } from "@/components/reveal";
import { ServiceIcon } from "@/components/service-icon";
import { pageMetadata } from "@/lib/metadata";
import { findService, services, serviceUrl } from "@/lib/services";
import { serviceData } from "@/lib/structured-data";

import styles from "./page.module.css";

// Any slug outside generateStaticParams is a 404.
export const dynamicParams = false;

export function generateStaticParams(): { slug: string }[] {
  return services.map(({ slug }) => ({ slug }));
}

type ServicePageProps = Readonly<{ params: Promise<{ slug: string }> }>;

async function loadService(params: ServicePageProps["params"]) {
  const { slug } = await params;
  return findService(slug) ?? notFound();
}

export async function generateMetadata({ params }: ServicePageProps): Promise<Metadata> {
  const service = await loadService(params);
  return pageMetadata({
    title: `${service.title} en Vigo y Porriño`,
    description: service.metaDescription,
    path: serviceUrl(service),
  });
}

export default async function ServicePage({ params }: ServicePageProps) {
  const service = await loadService(params);
  const [lead, ...details] = service.description;

  return (
    <>
      <div className="navy">
        <PageHeader
          icon={<ServiceIcon slug={service.slug} />}
          title={service.title}
          {...(lead !== undefined && { lead })}
          breadcrumb={
            <nav aria-label="Ruta de navegación">
              <ol className={styles.breadcrumb}>
                <li><Link href="/servicios">Servicios</Link></li>
                <li aria-current="page">{service.name}</li>
              </ol>
            </nav>
          }
        />
      </div>

      <section className="section surface">
        <Reveal className="container split">
          <div className="stack">
            <h2>Qué incluye</h2>
            {details.map((paragraph) => (
              <p key={paragraph} className="lead">{paragraph}</p>
            ))}
          </div>
          <div className={styles.includes}>
            <ul className="ruled">
              {service.includes.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            {service.extraCost && (
              <div className={styles.extraCost}>
                <h3>Con coste adicional</h3>
                <ul className="ruled">
                  {service.extraCost.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </Reveal>
      </section>

      <section className="section">
        <Reveal className="container split">
          <h2>Otros servicios</h2>
          <ul className={styles.others}>
            {services
              .filter(({ slug }) => slug !== service.slug)
              .map((other) => (
                <li key={other.slug}>
                  <Link href={serviceUrl(other)}>{other.name}</Link>
                </li>
              ))}
          </ul>
        </Reveal>
      </section>

      <ContactBanner />
      <JsonLd data={serviceData(service)} />
    </>
  );
}
