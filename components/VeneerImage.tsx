import { smileImagePath, type SmileImage } from '@/lib/smileEditorial';

export default function VeneerImage({ image, alt, hero = false }: {
  image: SmileImage; alt: string; hero?: boolean;
}) {
  return (
    <picture>
      <source media="(max-width: 640px)" srcSet={smileImagePath(image, true)} />
      {/* Art-directed mobile crops and compressed desktop WebPs are served directly from the CDN. */}
      <img src={smileImagePath(image)} alt={alt} width={1200} height={1000}
        loading={hero ? 'eager' : 'lazy'} fetchPriority={hero ? 'high' : undefined} decoding="async" />
    </picture>
  );
}
