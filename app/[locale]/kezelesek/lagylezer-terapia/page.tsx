import LaserService, { laserMetadata } from '@/components/LaserService';

const slug = 'lagylezer-terapia';
type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
  return laserMetadata((await params).locale, slug);
}

export default async function Page({ params }: Props) {
  return <LaserService language={(await params).locale} slug={slug} />;
}
