import type { Metadata } from "next";

import { company } from "@/lib/site";

// Capture of the home page hero; take it again if the design changes.
const socialImage = {
  url: "/opengraph-image.png",
  width: 1200,
  height: 630,
  alt: "Euro Asesores: que la empresa que nace llegue a ser grande",
};

type PageMetadata = Readonly<{ title: string; description: string; path: string }>;

// Next.js replaces nested metadata instead of merging it, so every page needs the
// complete Open Graph block. `path` is the public URL in Spanish.
export function pageMetadata({ title, description, path }: PageMetadata): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      url: path,
      siteName: company.name,
      locale: "es_ES",
      type: "website",
      images: [socialImage],
    },
  };
}
