'use client';

import { createContext, useContext, type ReactNode } from 'react';
import Image from 'next/image';
import { sanityImageLoader } from '@/lib/sanityImage';

const ClinicImages = createContext<Record<string, string>>({});

export function ClinicImageProvider({ images, children }: { images: Record<string, string>; children: ReactNode }) {
  return <ClinicImages.Provider value={images}>{children}</ClinicImages.Provider>;
}

export function useTreatmentImage(slug: string) {
  const images = useContext(ClinicImages);
  return images[slug];
}

export function ClinicImage({ src, sizes, className, alt = '' }: { src: string; sizes: string; className: string; alt?: string }) {
  return (
    <Image
      src={src}
      fill
      alt={alt}
      sizes={sizes}
      loader={src.startsWith('https://cdn.sanity.io/') ? sanityImageLoader : undefined}
      className={className}
    />
  );
}
