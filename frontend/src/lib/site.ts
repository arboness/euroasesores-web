export const company = {
  name: "Euro Asesores",
  legalName: "Euro Asesores del Atlántico, S.L.P.",
  taxId: "B36935708",
  email: "info@euroasesores.net",
  url: "https://www.euroasesores.net",
  foundingDate: "2004-04-01",
} as const;

export type Office = Readonly<{
  id: string;
  name: string;
  role: string;
  street: string;
  postalCode: string;
  locality: string;
  phone: string;
}>;

export const headOffice: Office = {
  id: "porrino",
  name: "Porriño",
  role: "Sede central",
  street: "Avda. de Galicia 33-35",
  postalCode: "36400",
  locality: "Porriño",
  phone: "+34 986 912 424",
};

export const offices: readonly Office[] = [
  headOffice,
  {
    id: "vigo",
    name: "Vigo",
    role: "Delegación",
    street: "C/ Urzaiz 209, 3.º dcha.",
    postalCode: "36205",
    locality: "Vigo",
    phone: "+34 986 253 325",
  },
];

export function fullAddress(office: Office): string {
  return `${office.street}, ${office.postalCode} ${office.locality} (Pontevedra)`;
}

export function phoneHref(phone: string): string {
  return `tel:${phone.replaceAll(" ", "")}`;
}

export function mapHref(office: Office): string {
  const query = encodeURIComponent(
    `${office.street}, ${office.postalCode} ${office.locality}`,
  );
  return `https://www.google.com/maps/search/?api=1&query=${query}`;
}

// `segment` is the folder inside `src/app`, used to mark the active page.
export const navigation = [
  { href: "/servicios", label: "Servicios", segment: "services" },
  { href: "/empresa", label: "La empresa", segment: "company" },
  { href: "/contacto", label: "Contacto", segment: "contact" },
] as const;

type Milestone = Readonly<{ year: string; text: string }>;

export const milestones: readonly Milestone[] = [
  {
    year: "1987",
    text: "Arranca la experiencia de nuestro equipo en el asesoramiento a empresas.",
  },
  {
    year: "2004",
    text: "Fundamos Euro Asesores e inauguramos oficinas en el polígono A Granxa, en Porriño.",
  },
  {
    year: "2007",
    text: "Nos trasladamos a unas oficinas en propiedad en la Avda. de Galicia, en Porriño.",
  },
  {
    year: "2014",
    text: "La oficina de Vigo se traslada a su dirección actual, en Urzaiz 209.",
  },
];

type Partner = Readonly<{ name: string; role: string; bio: string; focus?: string }>;

export const partners: readonly Partner[] = [
  {
    name: "José Manuel Solleiro Rodríguez",
    role: "Economista y abogado",
    bio: "Licenciado en Derecho y en Ciencias Económicas y Empresariales. Asesora a empresas desde 1989 y ejerce como abogado civil, penal, mercantil y concursal.",
    focus:
      "Reestructuración empresarial, fiscalidad internacional, inmobiliarias, juntas de compensación, sociedades holding, herencias y sucesiones.",
  },
  {
    name: "Jesús García Vázquez",
    role: "Economista colegiado",
    bio: "Licenciado en Ciencias Económicas y Empresariales. Se dedica al asesoramiento fiscal, contable y financiero desde 1987.",
    focus:
      "Tributación de sociedades, no residentes, sociedades holding y agencias de viajes.",
  },
  {
    name: "Fernando Lago Ribo",
    role: "Graduado social colegiado",
    bio: "Se dedica al asesoramiento laboral desde 1990.",
  },
];

export const specialities: readonly string[] = [
  "Sociedades en general",
  "Sociedades holding",
  "No residentes",
  "Empresas portuguesas establecidas en España",
  "Impuesto sobre sucesiones",
  "Juntas de compensación",
  "Agencias de viajes",
  "Multinivel (network marketing)",
  "Derecho civil, mercantil, penal, laboral y concursal",
];

type ClientGroup = Readonly<{ name: string; detail?: string }>;

export const clientGroups: readonly ClientGroup[] = [
  { name: "Grandes empresas" },
  { name: "Grupos de sociedades" },
  {
    name: "Sociedades holding",
    detail: "A efectos de las exenciones en sucesiones y en patrimonio",
  },
  { name: "Entidades urbanísticas", detail: "Y urbanizadoras de polígonos" },
  { name: "Entidades no residentes" },
  { name: "Pymes, autónomos y personas físicas" },
];
