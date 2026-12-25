import type { Metadata } from "next";

import { services } from "@/lib/site";

export const metadata: Metadata = { title: "Servicios" };

export default function ServicesPage() {
  return (
    <>
      <h1>Servicios</h1>
      <ul>
        {services.map((service) => (
          <li key={service}>{service}</li>
        ))}
      </ul>
    </>
  );
}
