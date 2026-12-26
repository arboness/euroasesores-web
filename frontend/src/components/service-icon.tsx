import type { ServiceSlug } from "@/lib/services";

// Line drawings on a 32 x 32 grid.
const paths: Readonly<Record<ServiceSlug, string>> = {
  contabilidad:
    "M6 24V8a3 3 0 0 1 3-3h17v22H9a3 3 0 0 1 0-6h17M11 10h10M11 14.5h6",
  fiscal:
    "M7 4h12l6 6v18H7V4ZM19 4v6h6M12 22l8-8M14 15a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0ZM21 21.5a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0Z",
  laboral:
    "M4 9h24v18H4V9ZM13 9V5h6v4M14 16a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0ZM7.5 23.5a4 4 0 0 1 8 0M19.5 16h4.5M19.5 20h4.5",
  mercantil:
    "M6 28V5h12v23M18 12h8v16M3 28h26M10 10h4M10 15h4M10 20h4M21.5 17h1M21.5 22h1",
  juridico:
    "M16 4v24M10 28h12M6 8h20M6 8 2.5 18h7L6 8ZM26 8l-3.5 10h7L26 8ZM2.5 18a3.5 3.5 0 0 0 7 0M22.5 18a3.5 3.5 0 0 0 7 0",
  financiero: "M5 5v22h22M9 21l6-7 4 4 8-10M21.5 8H27v5.5",
  subvenciones:
    "M24 13V4H6v24h8M11 10h8M11 15h4M28 22a5.5 5.5 0 1 1-11 0 5.5 5.5 0 0 1 11 0ZM20 22l2 2 3.5-3.5",
  "recursos-humanos":
    "M16 11a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM4 26a8 8 0 0 1 16 0M21 7.3a4 4 0 0 1 0 7.4M23.5 18.7A8 8 0 0 1 28 26",
};

type ServiceIconProps = Readonly<{ slug: ServiceSlug; className?: string | undefined }>;

export function ServiceIcon({ slug, className }: ServiceIconProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 32 32"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.25}
      strokeLinejoin="round"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d={paths[slug]} />
    </svg>
  );
}
