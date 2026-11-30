import { notFound } from 'next/navigation';
import { hollywoodContent } from '@/components/HollywoodContent';
import VeneerPage from '@/components/VeneerPage';
import { veneerMetadata } from '@/components/VeneerSeo';
import { normalizeVeneerLocale } from '@/lib/veneerI18n';

export const revalidate = 3600;
type Props = { params: Promise<{ locale: string }> };

function pageLocale(locale: string) {
  if (!['hu', 'en', 'de', 'sk'].includes(locale)) notFound();
  return normalizeVeneerLocale(locale);
}

export async function generateMetadata({ params }: Props) {
  const locale = pageLocale((await params).locale);
  const copy = hollywoodContent[locale];
  return veneerMetadata(copy.description, '/hollywood-mosoly', locale);
}

export default async function HollywoodMosolyPage({ params }: Props) {
  return <VeneerPage locale={pageLocale((await params).locale)} />;
}
