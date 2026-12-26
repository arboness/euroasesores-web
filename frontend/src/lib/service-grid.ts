import type { Service, ServiceSlug } from "./services.ts";

type GridItem = Readonly<{ kind: "card" | "detail"; service: Service }>;

// Each open detail takes a whole line below the row of its card, so it goes after the last
// card of that row: the order of the page and of the Tab key is the one that is seen.
export function arrangeServices(
  services: readonly Service[],
  openSlugs: ReadonlySet<ServiceSlug>,
  columns: number,
): GridItem[] {
  const items: GridItem[] = [];
  for (let start = 0; start < services.length; start += columns) {
    const row = services.slice(start, start + columns);
    items.push(...row.map((service) => ({ kind: "card", service }) as const));
    items.push(
      ...row
        .filter(({ slug }) => openSlugs.has(slug))
        .map((service) => ({ kind: "detail", service }) as const),
    );
  }
  return items;
}
