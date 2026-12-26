import { photos, photoSrcSet, photoUrl } from "@/lib/photos";

type PhotoProps = Readonly<{
  photo: keyof typeof photos;
  sizes: string;
  className?: string | undefined;
  // Only for the photo that is visible when the page loads.
  isPriority?: boolean;
}>;

// The copies are already optimised, so the image optimiser of Next.js is not needed.
export function Photo({ photo, sizes, className, isPriority = false }: PhotoProps) {
  const { alt, width, height } = photos[photo];
  return (
    <img
      className={className}
      alt={alt}
      width={width}
      height={height}
      sizes={sizes}
      loading={isPriority ? "eager" : "lazy"}
      fetchPriority={isPriority ? "high" : "auto"}
      decoding="async"
      srcSet={photoSrcSet(photos[photo])}
      src={photoUrl(photos[photo], width)}
    />
  );
}
