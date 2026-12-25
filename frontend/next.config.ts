import type { NextConfig } from "next";

// Folders are in English; public URLs are in Spanish.
const publicPaths = [
  { folder: "/company", url: "/empresa" },
  { folder: "/services", url: "/servicios" },
  { folder: "/contact", url: "/contacto" },
  { folder: "/legal-notice", url: "/aviso-legal" },
  { folder: "/privacy", url: "/privacidad" },
] as const;

const nextConfig: NextConfig = {
  rewrites: async () =>
    publicPaths.map(({ folder, url }) => ({ source: url, destination: folder })),
  // Avoid serving the same page under two URLs.
  redirects: async () =>
    publicPaths.map(({ folder, url }) => ({
      source: folder,
      destination: url,
      permanent: true,
    })),
};

export default nextConfig;
