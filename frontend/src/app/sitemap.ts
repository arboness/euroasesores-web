import type { MetadataRoute } from "next";

// Relative imports with extension: Node runs this file directly in the tests.
import { services, serviceUrl } from "../lib/services.ts";
import { company } from "../lib/site.ts";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    "",
    "/servicios",
    ...services.map(serviceUrl),
    "/empresa",
    "/contacto",
    "/aviso-legal",
    "/privacidad",
  ];
  return paths.map((path) => ({ url: `${company.url}${path}` }));
}
