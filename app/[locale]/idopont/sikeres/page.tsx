import { socialImage } from '@/lib/socialImage';
import { normalizeLocale, SITE_URL } from '@/lib/seo';
import type { Metadata } from 'next';
import BookingSuccessClient from './BookingSuccessClient';

type Props = {
  params: Promise<{ locale: string }>;
};

const metadataByLocale: Record<string, { title: string; description: string; canonical: string }> = {
  hu: {
    title: 'Időpontkérés beérkezett | Crown Dental',
    description: 'Köszönjük az időpontkérést. Kollégánk hamarosan felveszi Önnel a kapcsolatot a visszaigazoláshoz.',
    canonical: 'https://www.crowndental.hu/idopont/sikeres',
  },
  en: {
    title: 'Appointment request received | Crown Dental',
    description: 'Thank you for your appointment request. Our colleague will contact you shortly to confirm the details.',
    canonical: 'https://www.crowndental.hu/en/idopont/sikeres',
  },
  sk: {
    title: 'Žiadosť o termín prijatá | Crown Dental',
    description: 'Ďakujeme za vašu žiadosť o termín. Náš kolega vás čoskoro kontaktuje kvôli potvrdeniu.',
    canonical: 'https://www.crowndental.hu/sk/idopont/sikeres',
  },
  de: {
    title: 'Terminanfrage erhalten | Crown Dental',
    description: 'Vielen Dank für Ihre Terminanfrage. Unser Team meldet sich in Kürze bei Ihnen, um die Einzelheiten zu bestätigen.',
    canonical: 'https://www.crowndental.hu/de/idopont/sikeres',
  },
};

export async function generateMetadata(props: Props): Promise<Metadata> {
  const params = await props.params;
  const metadata = metadataByLocale[params.locale] ?? metadataByLocale.hu;

  const share = socialImage(normalizeLocale(params.locale), { url: `${SITE_URL}/og-image.jpg`, width: 1200, height: 630, alt: 'Crown Dental Esztergom' });
  return {
    twitter: { card: 'summary_large_image', images: [share] },
    title: { absolute: metadata.title },
    description: metadata.description,
    robots: { index: false, follow: false },
    alternates: {
      canonical: metadata.canonical,
    },
    openGraph: {
      title: metadata.title,
      description: metadata.description,
      url: metadata.canonical,
      siteName: 'Crown Dental',
      type: 'website',
      images: [share],
    },
  };
}

export default function BookingSuccessPage() {
  return <BookingSuccessClient />;
}
