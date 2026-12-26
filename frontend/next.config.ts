import type { NextConfig } from "next";

// Folders are in English; public URLs are in Spanish.
const publicPaths = [
  { folder: "/company", url: "/empresa" },
  { folder: "/services", url: "/servicios" },
  { folder: "/services/:slug", url: "/servicios/:slug" },
  { folder: "/contact", url: "/contacto" },
  { folder: "/legal-notice", url: "/aviso-legal" },
  { folder: "/privacy", url: "/privacidad" },
] as const;

// Pages of the previous website, still indexed by search engines.
const legacyPaths = [
  { source: "/index.htm", destination: "/" },
  { source: "/empresa.htm", destination: "/empresa" },
  { source: "/equipo.htm", destination: "/empresa" },
  { source: "/socios.htm", destination: "/empresa" },
  { source: "/locales.htm", destination: "/empresa" },
  { source: "/actividades.htm", destination: "/empresa" },
  { source: "/servicios.htm", destination: "/servicios" },
  { source: "/contabilidad.htm", destination: "/servicios/contabilidad" },
  { source: "/fiscal.htm", destination: "/servicios/fiscal" },
  { source: "/laboral.htm", destination: "/servicios/laboral" },
  { source: "/mercantil.htm", destination: "/servicios/mercantil" },
  { source: "/juridico.htm", destination: "/servicios/juridico" },
  { source: "/financiero.htm", destination: "/servicios/financiero" },
  { source: "/subvenciones.htm", destination: "/servicios/subvenciones" },
  { source: "/rrhh.htm", destination: "/servicios/recursos-humanos" },
  { source: "/contactar.htm", destination: "/contacto" },
  { source: "/consultas.htm", destination: "/contacto" },
  { source: "/correo.htm", destination: "/contacto" },
  { source: "/legal.htm", destination: "/aviso-legal" },
  { source: "/privacidad.htm", destination: "/privacidad" },
] as const;

const nextConfig: NextConfig = {
  // The arguments of the contact form's Server Action contain personal data.
  logging: { serverFunctions: false },
  rewrites: async () =>
    publicPaths.map(({ folder, url }) => ({ source: url, destination: folder })),
  redirects: async () => [
    // Avoid serving the same page under two URLs.
    ...publicPaths.map(({ folder, url }) => ({
      source: folder,
      destination: url,
      permanent: true,
    })),
    ...legacyPaths.map((path) => ({ ...path, permanent: true })),
  ],
};

export default nextConfig;
