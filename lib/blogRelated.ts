import type { BlogCard } from './blogCatalog';
import type { BlogLanguage } from './blogConfig';
import { findBlogTranslation } from './blogTranslations';
import { clinicStorySlugs } from './clinicStorySlugs';
import { hygieneGuides } from './hygiene';
import { laserGuideSlugs } from './laserGuides';
import { openingSlugs } from './openingSlugs';
import { patientGuideLinks as guides, relatedPatientGuides, upperDenturePriceGuideSlug } from './patientGuideLinks';

// Use the Hungarian slug as a shared topic key. Only the matching published
// translation can be shown, never a link to a guessed or untranslated route.
const readingLists = [
  [
    'fogaszati-hej-arak-teljes-koltseg',
    'direkt-vagy-porcelan-hej-melyiket-valasszam',
    'ragyogo-mosoly-egy-ora-alatt-igy-mukodik-a-valodi',
  ],
  [
    'lathatatlan-sin-vagy-rogzitett-fogszabalyozo-felnottkorban',
    'a-fogszabalyozas-menete-modszerek-es-arak-attekintese-crown-dental',
    'a-fogszabalyozas-folyamata-lepesek-idotartam-es-utankovetes-a-crown-dentalnal',
    'retencios-sin-fogszabalyozas-utan-viseles-es-illeszkedes',
    'rogzitett-fogszabalyozo-elso-het-etkezes-fogapolas',
    guides.itop.slug, guides.orthodontics.slug,
  ],
  [
    'soha-nincs-keso-a-tokeletes-mosolyhoz-fogszabalyoz',
    'fogszabalyozas-gyerekeknek-mikortol-erdemes-elkezdeni-a-kezelest',
    'a-fogszabalyozas-folyamata-lepesek-idotartam-es-utankovetes-a-crown-dentalnal',
  ],
  [
    'a-fogpotlas-implantacio-folyamata-es-lehetosegei-teljes-utmutato',
    'fogimplantatum-igen-vagy-nem',
    'fogaszati-hid-vagy-implantatum',
    'fogimplantatum-magyarorszagon-arak-elonyok-kulfoldi-pacienseknek',
    guides.imagingImplant.slug,
  ],
  [
    'cirkonium-korona-a-modern-fogpotlas-esztetikai-es-funkcionalis-csucsa',
    'cirkonium-porcelan-vagy-femkeramia-a-fogpotlas-anyagai-erthetoen',
    'mennyibe-kerul-egy-fogkorona-2026-ban-teljes-arutmutato',
    guides.chippedTooth.slug,
  ],
  [
    'melyik-a-legjobb-fogpotlasi-megoldas-atfogo-utmutato-a-crown-dentaltol',
    'fogpotlas-arak-es-lehetosegek-2026-ban-miert-eri-meg-a-crown-dental',
    'fogaszati-hid-vagy-implantatum',
  ],
  [
    'uj-mosoly-varakozas-nelkul-minden-a-modern-fogsoro',
    'mennyibe-kerul-mufogsor-magyarorszagon-2026-arkalauz',
    upperDenturePriceGuideSlug,
    'szajpadlas-nelkuli-fogsor-kenyelmesebb-megoldas-teljes-foghiany-eseten',
    guides.dentures.slug,
  ],
  [
    'fix-fogsor-4-implantatummal-teljes-attekintes-az-all-on-4-arakrol-es-lehetosegekrol',
    'a-felpattinthato-fogsor-modern-megoldas-a-hianyzo-fogak-potlasara',
    'melyik-a-legjobb-fogpotlasi-megoldas-atfogo-utmutato-a-crown-dentaltol',
  ],
  [
    'hagyomanyos-vagy-elektromos-fogkefe-a-tiszta-fogak',
    laserGuideSlugs.apdt.hu, hygieneGuides['premium-biofilm-terapia'],
    guides.hygiene.slug, guides.sensitiveCleaning.slug, hygieneGuides['air-polishing'], guides.itop.slug,
  ],
  [
    'fogaszati-ugyelet-esztergomban-2026', laserGuideSlugs.aftercare.hu,
    'faj-vagy-csak-kellemetlen', guides.filling.slug, guides.chippedTooth.slug,
  ],
  [guides.imagingComparison.slug, guides.imagingWisdom.slug, guides.imagingVisit.slug, guides.imagingEndo.slug, guides.imagingImplant.slug],
  [
    'hogyan-valasszunk-fogorvost-5-szempont-ami-segit-a',
    'fogorvos-esztergomban-teljes-utmutato-a-fajdalommentes-mosolyert-crown-dental',
    'fogorvos-esztergomban-miert-valasztjak-crown-dentalt-szlovak-paciensek',
    openingSlugs.hu,
  ],
  [clinicStorySlugs.hu, openingSlugs.hu, 'aranykoszoru', 'fogorvos-es-fogtechnikus-egy-csapatban'],
  [guides.voucher.slug, 'ragyogo-mosoly-egy-ora-alatt-igy-mukodik-a-valodi', guides.hygiene.slug],
];

type ReadingLink = Pick<BlogCard, 'slug' | 'title'>;
type Block = { markDefs?: Array<{ href?: string }> };

export function relatedBlogCards(
  cards: Pick<BlogCard, 'language' | 'slug' | 'title'>[],
  locale: BlogLanguage, slug: string, content: unknown[] = [],
): ReadingLink[] {
  const subject = findBlogTranslation(slug)?.group.hu ?? slug;
  const bySubject = new Map(cards.filter(card => card.language === locale)
    .map(card => [findBlogTranslation(card.slug)?.group.hu ?? card.slug, card]));
  const excluded = new Set([slug]);
  for (const block of content as Block[]) {
    for (const mark of block?.markDefs ?? []) {
      const match = mark.href?.match(/^(?:https?:\/\/(?:www\.)?crowndental\.hu)?\/(?:hu\/|sk\/|de\/|en\/)?blog\/([^/?#]+)/);
      if (match) excluded.add(match[1]);
    }
  }

  const choices = new Set<string>();
  const preferred = locale === 'hu' && relatedPatientGuides[slug];
  if (preferred) choices.add(preferred.slug);
  for (const list of readingLists) {
    if (!list.includes(subject)) continue;
    // Neighbours in the reading list take priority, skipping unavailable translations.
    const available = list.filter(key => bySubject.has(key));
    const index = available.indexOf(subject);
    if (index < 0) continue;
    for (let distance = 1; distance < available.length; distance++) {
      choices.add(available[(index + distance) % available.length]);
      choices.add(available[(index + available.length - distance) % available.length]);
    }
  }
  const result: ReadingLink[] = [];
  for (const key of choices) {
    const card = bySubject.get(key);
    if (!card || excluded.has(card.slug)) continue;
    result.push({ slug: card.slug, title: card.title });
    if (result.length === 2) break;
  }
  return result;
}

// A comparison should offer all options without preselecting a procedure.
const treatmentOptions: Record<string, string[]> = {
  'fogaszati-hej-arak-teljes-koltseg': ['direkt-hej', 'indirekt-hej'],
  'direkt-vagy-porcelan-hej-melyiket-valasszam': ['direkt-hej', 'indirekt-hej'],
  'fogaszati-hid-vagy-implantatum': ['koronak-hidak', 'implantatum'],
  'melyik-a-legjobb-fogpotlasi-megoldas-atfogo-utmutato-a-crown-dentaltol': ['koronak-hidak', 'implantatum', 'fogsor'],
  'fogpotlas-arak-es-lehetosegek-2026-ban-miert-eri-meg-a-crown-dental': ['koronak-hidak', 'implantatum', 'fogsor'],
  'hagyomanyos-vagy-elektromos-fogkefe-a-tiszta-fogak': ['itop'],
  [guides.hygiene.slug]: ['air-polishing', 'premium-biofilm-terapia', 'itop'],
};

export function blogTreatmentOptions(slug: string): string[] | undefined {
  return treatmentOptions[findBlogTranslation(slug)?.group.hu ?? slug];
}
