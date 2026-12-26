type Photo = Readonly<{
  name: string;
  alt: string;
  width: number;
  height: number;
  widths: readonly number[];
}>;

// Copies made by `scripts/generate-images.mjs`. Each photo is used once in the website.
export const photos = {
  meetingRoom: {
    name: "meeting-room",
    alt: "Sala de reuniones vacía, con una mesa larga de madera, sillas azul oscuro y ventanales con vistas a una ciudad",
    width: 1344,
    height: 756,
    widths: [480, 768, 1080, 1344],
  },
  privateOffice: {
    name: "private-office",
    alt: "Despacho acristalado con una mesa de madera, dos sillas azul oscuro y vistas a una ciudad",
    width: 1344,
    height: 756,
    widths: [480, 768, 1080, 1344],
  },
} as const satisfies Record<string, Photo>;

export function photoUrl(photo: Photo, width: number): string {
  return `/images/${photo.name}-${width}.webp`;
}

export function photoSrcSet(photo: Photo): string {
  return photo.widths.map((width) => `${photoUrl(photo, width)} ${width}w`).join(", ");
}
