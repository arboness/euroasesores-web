export type ServiceSlug =
  | "contabilidad"
  | "fiscal"
  | "laboral"
  | "mercantil"
  | "juridico"
  | "financiero"
  | "subvenciones"
  | "recursos-humanos";

export type Service = Readonly<{
  slug: ServiceSlug;
  name: string;
  title: string;
  metaDescription: string;
  summary: string;
  description: readonly string[];
  includes: readonly string[];
  // Services billed separately: any other text that offers them must say so.
  extraCost?: readonly string[];
}>;

export const services: readonly Service[] = [
  {
    slug: "contabilidad",
    name: "Contabilidad",
    title: "Asesoría contable",
    metaDescription:
      "Asesoría contable en Vigo y Porriño: desarrollo contable, supervisión de su personal administrativo, planes de viabilidad y análisis económicos y financieros.",
    summary:
      "Desarrollo contable, análisis de la situación de la empresa y planes de viabilidad.",
    description: [
      "Desarrollamos la contabilidad de su empresa y le asesoramos después sobre lo que dicen las cuentas.",
      "Si ya cuenta con personal administrativo, actuamos como asesores externos: supervisamos su trabajo, analizamos la situación de la empresa y proponemos medidas para mejorar la rentabilidad.",
    ],
    includes: [
      "Desarrollo contable y asesoramiento posterior",
      "Asesoramiento externo con supervisión del personal administrativo",
      "Análisis de la situación y medidas para mejorar la rentabilidad",
      "Planes de viabilidad",
      "Análisis económicos y financieros regulares, en especial al cierre del ejercicio",
      "En determinados casos, mecanización de la contabilidad con los datos que usted aporte",
    ],
  },
  {
    slug: "fiscal",
    name: "Fiscal",
    title: "Asesoría fiscal",
    metaDescription:
      "Asesoría fiscal en Vigo y Porriño: IVA, IRPF, Sociedades, Patrimonio, Sucesiones, no residentes y representación ante la Inspección.",
    summary:
      "Impuestos con estudio previo, trámites con Hacienda y representación ante la Inspección.",
    description: [
      "Tramitamos sus impuestos, pero antes estudiamos su caso y le asesoramos.",
      "Nos ocupamos de los trámites con la Hacienda estatal, autonómica y local, y le representamos ante la Inspección.",
    ],
    includes: [
      "IVA, operaciones intracomunitarias e Intrastat",
      "IRPF y retenciones por alquileres",
      "Impuesto sobre Sociedades",
      "Impuesto sobre el Patrimonio e Impuesto sobre Sucesiones",
      "Transmisiones Patrimoniales y Actos Jurídicos Documentados",
      "Tributación de no residentes",
      "IAE e IBI",
      "Representación ante la Inspección",
      "Contratos de arrendamiento, préstamos entre particulares y documentos mercantiles",
    ],
  },
  {
    slug: "laboral",
    name: "Laboral",
    title: "Asesoría laboral",
    metaDescription:
      "Asesoría laboral en Vigo y Porriño: nóminas, Seguridad Social, partes de baja y alta, finiquitos y representación ante organismos laborales.",
    summary:
      "Nóminas, Seguridad Social y representación ante los organismos laborales.",
    description: [
      "Damos solución a la problemática laboral de su empresa, desde la nómina de cada mes hasta la representación ante los organismos laborales.",
      "Además de la gestión, le asesoramos en las decisiones que afectan a su plantilla.",
    ],
    includes: [
      "Asesoramiento laboral",
      "Nóminas",
      "Cotización a la Seguridad Social",
      "Retenciones y certificados de IRPF",
      "Partes médicos de baja y alta",
      "Liquidaciones y finiquitos",
      "Calendario laboral",
      "Representación ante organismos laborales",
    ],
  },
  {
    slug: "mercantil",
    name: "Mercantil",
    title: "Asesoría mercantil",
    metaDescription:
      "Asesoría mercantil en Vigo y Porriño: constitución y disolución de sociedades, estatutos, cuentas anuales, legalización de libros y Registro Mercantil.",
    summary:
      "Constitución de sociedades, estatutos, cuentas anuales y Registro Mercantil.",
    description: [
      "Acompañamos a la sociedad en cada trámite de su vida mercantil: la constitución, los cambios de estatutos, las obligaciones de cada ejercicio y, si llega el caso, la disolución.",
      "Contamos con peritos propios para valorar daños y reclamar a terceros.",
    ],
    includes: [
      "Trámites en los Registros Mercantiles Central y Provincial",
      "Constitución de sociedades",
      "Modificación de estatutos",
      "Disolución de sociedades",
      "Legalización de libros",
      "Cuentas anuales",
      "Libro de actas y registro de socios",
      "Contratos",
      "Peritos propios para valorar daños y reclamar a terceros",
    ],
  },
  {
    slug: "juridico",
    name: "Jurídico",
    title: "Asesoramiento jurídico",
    metaDescription:
      "Abogados en Vigo y Porriño: asesoramiento legal, contratos y asistencia a juntas. Contenciosos civiles, mercantiles, penales y concursales, con coste adicional.",
    summary:
      "Asesoramiento legal, contratos y asistencia a juntas. Contenciosos, con coste adicional.",
    description: [
      "Le asesoramos en las cuestiones legales de su empresa, formalizamos sus contratos y le asistimos en las juntas.",
      "Le representamos ante organismos, entidades y registros públicos, con el apoyo de peritos propios.",
    ],
    includes: [
      "Asesoramiento legal",
      "Formalización de contratos",
      "Asistencia a juntas",
      "Representación ante organismos, entidades y registros públicos",
      "Peritos propios",
    ],
    extraCost: [
      "Contenciosos civiles, mercantiles, penales o concursales",
      "Defensa ante contingencias laborales",
    ],
  },
  {
    slug: "financiero",
    name: "Financiero",
    title: "Asesoramiento financiero",
    metaDescription:
      "Asesoramiento financiero en Vigo y Porriño: estudios sobre inversión mobiliaria e inmobiliaria y consejo sobre el tipo de financiación.",
    summary:
      "Estudios sobre inversión mobiliaria e inmobiliaria y consejo sobre financiación.",
    description: [
      "Antes de invertir o de financiarse conviene estudiar las opciones. Analizamos la suya y le aconsejamos.",
      "Trabajamos tanto la inversión mobiliaria e inmobiliaria como la elección del tipo de financiación.",
    ],
    includes: [
      "Estudios y asesoramiento sobre inversión mobiliaria",
      "Estudios y asesoramiento sobre inversión inmobiliaria",
      "Estudio y consejo sobre el tipo de financiación",
    ],
  },
  {
    slug: "subvenciones",
    name: "Subvenciones",
    title: "Tramitación de subvenciones",
    metaDescription:
      "Tramitación de subvenciones en Vigo y Porriño: le asesoramos sobre cuáles solicitar y presentamos las solicitudes ante los organismos.",
    summary:
      "Qué subvenciones solicitar y tramitación de las solicitudes ante los organismos.",
    description: [
      "Le asesoramos sobre qué subvenciones solicitar y nos encargamos de tramitar las solicitudes ante los organismos correspondientes.",
    ],
    includes: [
      "Asesoramiento sobre qué subvenciones solicitar",
      "Tramitación de solicitudes ante los organismos",
    ],
  },
  {
    slug: "recursos-humanos",
    name: "Recursos humanos",
    title: "Recursos humanos y selección de personal",
    metaDescription:
      "Selección de personal en Vigo y Porriño. Gestión externa del departamento laboral de su empresa, con coste adicional.",
    summary:
      "Selección de personal. Gestión del departamento laboral de su empresa, con coste adicional.",
    description: [
      "Nos encargamos de la selección de personal para su empresa.",
    ],
    includes: ["Selección de personal"],
    extraCost: [
      "Gestión del departamento laboral de su empresa: tratamos y negociamos con el personal como lo haría un jefe de personal",
    ],
  },
];

export type Audience = Readonly<{
  id: "self-employed" | "company" | "individual";
  label: string;
  plural: string;
  services: readonly ServiceSlug[];
}>;

// Services highlighted by the "¿Qué necesitas?" selector.
export const audiences: readonly Audience[] = [
  {
    id: "self-employed",
    label: "Autónomo",
    plural: "autónomos",
    services: [
      "contabilidad",
      "fiscal",
      "laboral",
      "financiero",
      "subvenciones",
      "juridico",
    ],
  },
  {
    id: "company",
    label: "Empresa",
    plural: "empresas",
    services: services.map(({ slug }) => slug),
  },
  {
    id: "individual",
    label: "Particular",
    plural: "particulares",
    services: ["fiscal", "juridico", "financiero"],
  },
];

export function servicesFor(audience: Audience): readonly Service[] {
  return services.filter(({ slug }) => audience.services.includes(slug));
}

export function findService(slug: string): Service | undefined {
  return services.find((service) => service.slug === slug);
}

export function serviceUrl(service: Service): string {
  return `/servicios/${service.slug}`;
}
