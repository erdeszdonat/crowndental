import Link from 'next/link';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { BookingForm } from '@/app/[locale]/idopont/BookingClient';
import { CLINIC_LOCATIONS } from '@/lib/clinicLocations';
import { smileEditorial, type SmileImage } from '@/lib/smileEditorial';
import { getVeneerLabels, normalizeVeneerLocale, veneerPath } from '@/lib/veneerI18n';
import { getVeneerOffer, VENEERS } from '@/lib/veneers.mjs';
import { hollywoodContent } from './HollywoodContent';
import SmileCalculator from './SmileCalculator';
import DirectVeneerStudy from './direct-veneer/DirectVeneerStudy';
import { getVeneerContent, getVeneerUi, type VeneerSlug } from './VeneerContent';
import VeneerImage from './VeneerImage';
import { VeneerUnitPrice } from './VeneerOffer';
import VeneerSeo from './VeneerSeo';
import styles from './smile.module.css';

export default function VeneerPage({ slug, locale = 'hu' }: { slug?: VeneerSlug; locale?: string }) {
  const language = normalizeVeneerLocale(locale);
  const text = smileEditorial[language];
  const copy = hollywoodContent[language];
  const ui = getVeneerUi(language);
  const labels = getVeneerLabels(language);
  const detail = slug ? getVeneerContent(slug, language) : null;
  const path = slug ? VENEERS[slug].path : '/hollywood-mosoly';
  const local = (route: string) => veneerPath(language, route);
  const now = new Date().toISOString();
  const direct = getVeneerOffer('direkt-hej', now);
  const indirect = getVeneerOffer('indirekt-hej', now);
  const faqs = detail?.faqs || copy.faqs;
  const heroImage: SmileImage = !slug ? 'portrait' : slug === 'direkt-hej' ? 'natural' : 'ceramic';
  const heading = !slug ? text.hollywood : slug === 'direkt-hej' ? text.direct : text.indirect;
  const lead = !slug ? text.hollywoodLead : slug === 'direkt-hej' ? text.directLead : text.indirectLead;
  const isDirect = slug === 'direkt-hej';
  const processImage = isDirect ? 'shade' : 'atelier';
  const material = slug === 'direkt-hej' ? copy.directTitle : copy.indirectTitle;
  const steps = detail?.steps || copy.steps.map(step => ({ title: step.title, body: step.text }));

  return <>
    <VeneerSeo name={detail?.h1 || copy.heading} path={path} faqs={faqs} slug={slug} locale={language} now={now} />
    <main className={styles.page}>
      <section className={styles.hero} aria-labelledby="smile-title" data-cta-location="landing_hero">
        <div className={styles.heroCopy}>
          <p className={styles.kicker}>{slug ? material : 'Hollywood Smile'} <span aria-hidden="true"> / </span> {language === 'sk' ? 'Ostrihom' : 'Esztergom'}</p>
          <h1 id="smile-title">{heading}</h1>
          <p className={styles.lead}>{lead}</p>
          <div className={styles.heroPrices}>
            {(['direkt-hej', 'indirekt-hej'] as const).filter(key => !slug || slug === key).map(key =>
              <div className={styles.unit} key={key}><p>{key === 'direkt-hej' ? labels.directShortName : labels.indirectShortName}</p>
                <VeneerUnitPrice slug={key} initialOffer={key === 'direkt-hej' ? direct : indirect} locale={language} /></div>)}
          </div>
          <div className={styles.actions}>
            <a className={styles.button} href="#konzultacio" data-booking-cta="true">{ui.book}<ArrowUpRight size={17} aria-hidden="true" /></a>
            <a className={styles.textLink} href="#arak">{text.calcLink}<ArrowRight size={15} aria-hidden="true" /></a>
          </div>
          <p className={styles.trust}>{text.trust}</p>
        </div>
        <div className={styles.heroPhoto}><VeneerImage image={heroImage} alt={text.image[heroImage]} hero /></div>
      </section>

      {!slug && <section className={styles.section} aria-labelledby="styles-title"><div className={styles.inner}>
        <h2 className={styles.sectionTitle} id="styles-title">{text.styles}</h2>
        <p className={styles.intro}>{text.inspiration}</p>
        <div className={styles.gallery}>{([
          ['natural', text.natural, text.naturalDetail], ['bright', text.bright, text.brightDetail],
        ] as const).map(([image, title, description]) => <figure key={image}>
          <div className={styles.galleryPhoto}><VeneerImage image={image} alt={text.image[image]} /></div>
          <figcaption><h3>{title}</h3><p>{description}</p></figcaption>
        </figure>)}</div>
      </div></section>}

      <SmileCalculator bookLabel={ui.book} locale={language} initialType={slug || 'direkt-hej'} direct={direct} indirect={indirect} />
      {!slug && <DirectVeneerStudy locale={language} mode="manual" />}

      <section className={styles.section} id="ajanlatok" aria-labelledby="offers-title"><div className={styles.inner}>
        <h2 className={styles.sectionTitle} id="offers-title">{detail?.introTitle || copy.offerTitle}</h2>
        <p className={styles.intro}>{detail?.intro || copy.offerIntro}</p>
        {!slug ? <div className={styles.comparison}>{([
          ['direkt-hej', 'shade', copy.directTitle, copy.directText], ['indirekt-hej', 'ceramic', copy.indirectTitle, copy.indirectText],
        ] as const).map(([type, image, title, description]) => <article key={type}>
          <div className={styles.optionPhoto}><VeneerImage image={image} alt={text.image[image]} /></div>
          <h3>{title}</h3><p>{description}</p>
          <Link className={styles.textLink} href={local(VENEERS[type].path)} aria-label={`${copy.details} – ${title}`}>{copy.details}<ArrowUpRight size={16} aria-hidden="true" /></Link>
        </article>)}</div> : <div className={styles.detailLayout}>
          <div className={styles.detailPhoto}><VeneerImage image="bright" alt={text.image.bright} /></div>
          <div className={styles.considerations}>
          {detail?.considerations.map(item => <div key={item.title}><h3>{item.title}</h3><p>{item.body}</p></div>)}
          </div>
        </div>}
      </div></section>

      <section className={styles.lab} aria-labelledby="lab-title">
        <div className={styles.labPhoto}><VeneerImage image={processImage} alt={text.image[processImage]} /></div>
        <div className={styles.labCopy}><h2 id="lab-title" className={styles.sectionTitle}>{isDirect ? text.shadeTitle : text.lab}</h2>
          <p>{isDirect ? text.shadeBody : text.labBody}</p>
          <div className={styles.labLinks}>{!isDirect && <Link className={styles.textLink} href={local('/kezelesek/fogtechnikai-megoldasok')}>{text.labLink}<ArrowUpRight size={16} aria-hidden="true" /></Link>}
          <Link className={styles.textLink} href={local('/kollegaink#dentist')}>{text.team}<ArrowUpRight size={16} aria-hidden="true" /></Link></div>
        </div>
      </section>

      <section className={styles.section} aria-labelledby="process-title"><div className={styles.inner}>
        <h2 className={styles.sectionTitle} id="process-title">{detail ? ui.processTitle : copy.processTitle}</h2>
        <ol className={styles.steps}>{steps.map(step => <li key={step.title}><h3>{step.title}</h3><p>{step.body}</p></li>)}</ol>
        <div className={styles.labLinks}>
          <span>{text.reviews}</span>
          {CLINIC_LOCATIONS.map(clinic => (
            <a key={clinic.id} href={clinic.mapUrl} className={styles.textLink} target="_blank" rel="noopener noreferrer"
              aria-label={`${clinic.name} · ${text.reviews}`}>
              {clinic.name}<ArrowUpRight size={16} aria-hidden="true" />
            </a>
          ))}
        </div>
      </div></section>

      <section className={styles.booking} aria-labelledby="booking-title" data-cta-location="landing_form"><div className={styles.bookingGrid}>
        <div><p className={styles.kicker}>{slug ? material : 'Hollywood Smile'}</p>
          <h2 className={styles.sectionTitle} id="booking-title">{copy.bookingTitle}</h2>
          <p className={styles.intro}>{copy.reassurance}</p>
          <Link href={local('/kapcsolat')} className={styles.textLink}>{copy.directions}<ArrowUpRight size={16} aria-hidden="true" /></Link>
        </div>
        <div className={styles.form} id="konzultacio" tabIndex={-1}><BookingForm directOffer={direct} initialTreatmentSlug={slug || 'hollywood-mosoly'} /></div>
      </div></section>

      <section className={styles.section} aria-labelledby="faq-title"><div className={styles.inner}>
        <h2 className={styles.sectionTitle} id="faq-title">{slug ? ui.faqTitle : copy.faqTitle}</h2>
        <div className={styles.faq}>{faqs.map(item => <details key={item.question}><summary>{item.question}</summary><p>{item.answer}</p></details>)}
          <details><summary>{text.prep}</summary><p>{ui.healthNote}</p>
            <a className={styles.textLink} href="https://www.mouthhealthy.org/all-topics-a-z/veneers">{ui.healthSource}<ArrowUpRight size={16} aria-hidden="true" /></a>
          </details>
        </div>
        <div className={styles.related}>
          {slug && detail && <><Link className={styles.textLink} href={local('/hollywood-mosoly')}>{ui.comparison}<ArrowRight size={16} aria-hidden="true" /></Link>
            <Link className={styles.textLink} href={local(VENEERS[detail.otherSlug].path)}>{slug === 'direkt-hej' ? copy.indirectTitle : copy.directTitle}<ArrowRight size={16} aria-hidden="true" /></Link></>}
          <Link className={styles.textLink} href={local('/kezelesek#hejak')}>{ui.treatments}<ArrowRight size={16} aria-hidden="true" /></Link>
        </div>
      </div></section>
    </main>
  </>;
}
