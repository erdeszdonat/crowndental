import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { useLocale } from 'next-intl';
import { localePrefix, normalizeLocale } from '@/lib/seo';
import { laserGuideSlugs, laserGuides } from '@/lib/laserGuides';
import { laserNames } from '@/lib/laserPrices';

const copy = {
  hu: {
    irritation: ['Feltörte a száját a fogsor vagy a fogszabályozó?', 'Az igazítással megszüntethetjük a dörzsölést. A fájdalmas szájseb kezelésére lágylézer is szóba jöhet.', 'Mit vigyek az igazításra?'],
    aftercare: ['Lágylézer a műtét után', 'A kontrollon megbeszélheti orvosával a kiegészítő kezelés lehetőségét. Ha erősödik a fájdalom, hívja a rendelőt.', 'Mikor kell visszamenni foghúzás után?'],
    apdt: ['Mit jelent az aPDT a kezelési terven?', 'A fogágykezelés során a fogorvos egyes területeken kiegészítő fénykezelést is javasolhat. Az ár az érintett fogak számától és helyétől függ.', 'Mit érdemes megkérdezni a fogorvostól?'],
  },
  sk: {
    irritation: ['Tlačí vás protéza alebo strojček?', 'Úpravou pomôcky môžeme odstrániť príčinu dráždenia. Na bolestivé miesto na sliznici možno použiť aj laser.', 'Čo si priniesť na úpravu?'],
    aftercare: ['Laserová terapia po operácii', 'Pri kontrole sa môžete poradiť o doplnkovej liečbe. Ak sa bolesť zhoršuje, zavolajte do ambulancie.', 'Kedy ísť po extrakcii na kontrolu?'],
    apdt: ['Čo znamená aPDT v pláne liečby?', 'Pri liečbe parodontitídy môže zubár na vybraných miestach navrhnúť doplnkovú terapiu svetlom. Cena závisí od počtu a polohy zubov.', 'Na čo sa opýtať zubára?'],
  },
  en: {
    irritation: ['Are your braces or dentures rubbing?', 'An adjustment may stop the rubbing. Laser therapy may also help ease discomfort from a sore spot.', 'What should I bring to an adjustment?'],
    aftercare: ['Laser care after oral surgery', 'Ask your dentist at your follow-up whether laser treatment is appropriate. If the pain gets worse, call the practice.', 'When should I call after a tooth extraction?'],
    apdt: ['What does aPDT mean on my treatment plan?', 'Your dentist may discuss light therapy for selected areas alongside your gum treatment. The fee depends on the number and location of teeth involved.', 'Questions to ask your dentist'],
  },
  de: {
    irritation: ['Drückt die Prothese oder die Zahnspange?', 'Eine Anpassung kann die Reibung beheben. An der wunden Stelle kann eine Softlaserbehandlung die Beschwerden lindern.', 'Was bringe ich zur Anpassung mit?'],
    aftercare: ['Softlaser nach einer Operation', 'Beim Kontrolltermin können Sie eine zusätzliche Laserbehandlung besprechen. Bei zunehmenden Schmerzen rufen Sie bitte die Praxis an.', 'Wann zur Kontrolle nach einer Zahnentfernung?'],
    apdt: ['Was bedeutet aPDT im Behandlungsplan?', 'Bei einer Parodontitis kann der Zahnarzt an einzelnen Stellen eine ergänzende Lichttherapie vorschlagen. Der Preis hängt von Anzahl und Lage der Zähne ab.', 'Welche Fragen sollte ich stellen?'],
  },
} as const;

export default function LaserAftercareLink({ topic }: { topic: keyof typeof copy.hu }) {
  const locale = normalizeLocale(useLocale());
  const prefix = localePrefix(locale);
  const [title, body, guide] = copy[locale][topic];
  const treatment = laserNames[locale][topic === 'apdt' ? 'apdt' : 'lagylezer-terapia'];
  return <aside className="crown-container my-10">
    <div className="border-y border-[var(--crown-line)] py-7">
      <h2 className="text-2xl">{title}</h2>
      <p className="my-3 max-w-3xl leading-relaxed">{body}</p>
      <div className="flex flex-wrap gap-x-7 text-[var(--crown-evergreen)]">
        {[[laserGuides[topic].treatmentPath, treatment], ['/blog/' + laserGuideSlugs[topic][locale], guide]].map(([path, label]) => (
          <Link className="inline-flex min-h-11 items-center gap-2 font-semibold underline underline-offset-4" key={path} href={prefix + path} prefetch={false}>
            {label}<ArrowUpRight size={16} aria-hidden="true" className="shrink-0" />
          </Link>
        ))}
      </div>
    </div>
  </aside>;
}
