export const company = {
  name: "Euro Asesores",
  legalName: "Euro Asesores del Atlántico, S.L.P.",
  taxId: "B36935708",
  email: "info@euroasesores.net",
} as const;

type Office = Readonly<{ name: string; address: string; phone: string }>;

export const offices: readonly Office[] = [
  {
    name: "Vigo",
    address: "C/ Urzaiz 209, 3.º dcha., 36205 Vigo",
    phone: "+34 986 253 325",
  },
  {
    name: "Porriño",
    address: "Avda. de Galicia 33-35, 36400 Porriño (Pontevedra)",
    phone: "+34 986 912 424",
  },
];

export const services: readonly string[] = [
  "Contabilidad",
  "Fiscal",
  "Laboral",
  "Mercantil",
  "Jurídico",
  "Financiero",
  "Subvenciones",
  "Recursos humanos",
];
