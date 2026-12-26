// Relative imports with extension: Node runs this file directly in the tests.
import { serviceUrl, type Service } from "./services.ts";
import { company, headOffice, offices, partners, type Office } from "./site.ts";

const organizationId = `${company.url}/#organization`;

function postalAddress(office: Office) {
  return {
    "@type": "PostalAddress",
    streetAddress: office.street,
    postalCode: office.postalCode,
    addressLocality: office.locality,
    addressRegion: "Pontevedra",
    addressCountry: "ES",
  };
}

export const organizationData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": organizationId,
      name: company.name,
      legalName: company.legalName,
      taxID: company.taxId,
      url: company.url,
      logo: `${company.url}/logo.svg`,
      email: company.email,
      telephone: headOffice.phone,
      foundingDate: company.foundingDate,
      founder: partners.map(({ name }) => ({ "@type": "Person", name })),
      address: postalAddress(headOffice),
    },
    ...offices.map((office) => ({
      "@type": "AccountingService",
      "@id": `${company.url}/#${office.id}`,
      name: `${company.name} ${office.name}`,
      url: company.url,
      email: company.email,
      telephone: office.phone,
      address: postalAddress(office),
      parentOrganization: { "@id": organizationId },
    })),
  ],
};

export function serviceData(service: Service) {
  const url = `${company.url}${serviceUrl(service)}`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Service",
        name: service.title,
        description: service.metaDescription,
        url,
        provider: { "@id": organizationId },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Servicios",
            item: `${company.url}/servicios`,
          },
          { "@type": "ListItem", position: 2, name: service.name, item: url },
        ],
      },
    ],
  };
}
