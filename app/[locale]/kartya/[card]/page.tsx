import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowDown, MapPin, Phone, Route, Sparkles, Star } from "lucide-react";
import {
  getNfcCard,
  getCardBookingClinic,
  getHygienist,
  HYGIENISTS,
  NFC_CARDS,
  cardTreatments,
} from "@/lib/nfcCards";
import Link from "next/link";
import { hygieneFee } from "@/lib/hygiene";
import { itopCopy, itopPractitioner, isItopVisit, itopFees } from "@/lib/itop";
import { nfcCopy } from "@/lib/nfcCopy";
import { nfcActionCopy, nfcClinicLinks, nfcPersonalBook } from "@/lib/nfcCardActions";
import { getPublicTeam } from "@/lib/teamServer";
import { localizedTeamText } from "@/lib/team";
import { buildLocalizedMetadata, localePrefix, normalizeLocale } from "@/lib/seo";
import ClinicPhoneLinks from "@/components/ClinicPhoneLinks";
import NfcBookingForm from "./NfcBookingForm";
import NfcPortrait from "./NfcPortrait";
import NfcShareButton from "./NfcShareButton";

export const revalidate = 300;
type Props = { params: Promise<{ locale: string; card: string }> };
export function generateStaticParams() {
  return NFC_CARDS.map((card) => ({ card: card.id }));
}
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale: raw, card: id } = await params;
  const card = getNfcCard(id);
  if (!card) notFound();
  const locale = normalizeLocale(raw);
  const copy = nfcCopy[locale];
  return {
    ...buildLocalizedMetadata({
      locale,
      path: `kartya/${card.id}`,
      title: `${card.name} · ${copy.book} | Crown Dental`,
      description: copy.intro,
    }),
    robots: { index: false, follow: true },
  };
}
const key = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z]/g, "");
export default async function CardPage({ params }: Props) {
  const { locale: raw, card: id } = await params;
  const card = getNfcCard(id);
  if (!card) notFound();
  const locale = normalizeLocale(raw),
    copy = nfcCopy[locale],
    person = getHygienist(card.hygienistId),
    clinic = getCardBookingClinic(card);
  const team = await getPublicTeam().catch(() => []);
  const people = HYGIENISTS.filter((p) => person ? p.id === person.id : p.clinicId === card.clinicId).map(
    (p) => ({
      ...p,
      profile: team.find(
        (m) => m.role === "dental_hygienist" && key(m.name) === key(p.name),
      ),
    }),
  );
  const profile = people.find((p) => p.id === person?.id)?.profile;
  const actions = nfcActionCopy[locale];
  const links = clinic ? nfcClinicLinks(clinic.id) : null;
  const cardName = person?.name || card.name;
  const cardUrl = `https://www.crowndental.hu${localePrefix(locale)}/kartya/${card.id}`;
  const secondary = "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[#deca9d]/35 px-3 py-2.5 text-center text-sm font-semibold text-[#f3e5c7] transition-colors hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#edd7a8]";
  return (
    <main className="bg-[#f8f6f1] pt-24 text-slate-900">
      <section
        className="relative overflow-hidden border-b border-[#a58b5c] bg-[#19201c] text-white"
        data-cta-location="nfc_card"
      >
        <div
          className="pointer-events-none absolute -right-36 -top-40 h-96 w-96 rounded-full bg-[#a68a58]/15 blur-3xl"
          aria-hidden="true"
        />
        <div className="relative mx-auto grid max-w-6xl gap-8 px-5 py-9 sm:px-8 md:grid-cols-[minmax(0,1.15fr)_minmax(0,.85fr)] md:items-center md:py-16">
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-[.18em] text-[#e0cba0]">
              Crown Dental · {person ? copy.role : actions.clinicRole}
            </p>
            <h1 className="mt-3 font-serif text-4xl font-medium leading-tight tracking-tight sm:text-5xl">
              {cardName}
            </h1>
            {clinic && (
              <p className="mt-3 flex items-start gap-2 text-sm text-[#e8e2d7]">
                <MapPin className="h-4 w-4 shrink-0 text-[#dcc391]" aria-hidden="true" />
                {clinic.address}
              </p>
            )}
            <div className="mt-6 flex flex-col gap-3 sm:items-start">
              <a href="#konzultacio" data-booking-cta
                className="inline-flex min-h-12 items-center justify-center gap-3 rounded-xl bg-[#e6cfa1] px-5 py-3 text-center font-bold text-[#20251f] transition-colors hover:bg-[#f4dfb6] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#edd7a8]">
                {person ? nfcPersonalBook(locale, person.id) : copy.book}
                <ArrowDown className="h-5 w-5 shrink-0" aria-hidden="true" />
              </a>
              <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
                {clinic && links && <>
                  <a href={`tel:${clinic.phone}`} className={secondary}><Phone className="h-4 w-4 shrink-0" aria-hidden="true" />{actions.call}</a>
                  <a href={links.directions} className={secondary} target="_blank" rel="noopener noreferrer"><Route className="h-4 w-4 shrink-0" aria-hidden="true" />{actions.directions}</a>
                  <a href={links.review} className={`${secondary} col-span-2`} target="_blank" rel="noopener noreferrer"><Star className="h-4 w-4 shrink-0" aria-hidden="true" />{actions.review}</a>
                </>}
                {person && <NfcShareButton href={cardUrl} title={cardName} label={actions.share}
                  copied={actions.copied} shareLink={actions.shareLink} className={`${secondary} col-span-2`} />}
              </div>
            </div>
            <p className="mt-5 max-w-lg text-sm leading-relaxed text-[#e0dcd2] sm:text-base">
              {person?.id === itopPractitioner ? itopCopy[locale].profile : copy.intro}
            </p>
            {person?.id === itopPractitioner && <Link className="mt-4 inline-block text-[#f0d7a4] underline underline-offset-4" href={localePrefix(locale) + '/kezelesek/itop'}>{itopCopy[locale].title}</Link>}
          </div>
          {person ? (
            <div className="mx-auto w-full max-w-[224px] overflow-hidden rounded-3xl border border-[#deca9d]/35 md:max-w-[320px]">
              <NfcPortrait src={profile?.photoUrl} name={person.name} sizes="(min-width: 768px) 320px, 224px" primary />
            </div>
          ) : (
            <div className={`mx-auto grid w-full gap-3 ${people.length === 1 ? "max-w-[200px] grid-cols-1" : "max-w-[390px] grid-cols-2"}`}>
              {people.map((p) => (
                <div
                  key={p.id}
                  className="overflow-hidden rounded-2xl border border-[#deca9d]/35 bg-[#242c26]"
                >
                  <NfcPortrait src={p.profile?.photoUrl} name={p.name} sizes="(max-width: 440px) 44vw, 200px" />
                  <p className="p-4 text-sm font-semibold">{p.name}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-12 lg:grid-cols-[.9fr_1.1fr] lg:gap-16 lg:py-16">
        <div>
          <p className="text-sm font-semibold text-sky-700">
            {person ? copy.role : actions.clinicRole} · {card.name}
          </p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight">
            {copy.clinicTitle}
          </h2>
          <ul className="mt-6 space-y-3">
            {cardTreatments(card).map(([id, t]) => (
              <li
                key={id}
                className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4"
              >
                <Sparkles
                  className="h-5 w-5 shrink-0 text-sky-600"
                  aria-hidden="true"
                />
                {t[locale]}{isItopVisit(id) && " · " + hygieneFee(locale, itopFees[id])}
              </li>
            ))}
          </ul>
          <p className="mt-4 text-sm leading-relaxed text-slate-500">
            {copy.serviceNote}
          </p>
          {profile && localizedTeamText(profile.bio, locale) && (
            <details className="mt-8 rounded-xl border border-slate-200 bg-white p-5">
              <summary className="cursor-pointer font-semibold">
                {copy.about}
              </summary>
              <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-slate-600">
                {localizedTeamText(profile.bio, locale)}
              </p>
            </details>
          )}
          <div className="mt-8 rounded-2xl bg-sky-50 p-5">
            <p className="mb-3 font-semibold">{copy.contact}</p>
            {clinic ? <a href={`tel:${clinic.phone}`} className="inline-flex min-h-11 items-center gap-2 font-semibold underline underline-offset-4">
              <Phone className="h-4 w-4" aria-hidden="true" />{clinic.phoneLabel}
            </a> : <ClinicPhoneLinks />}
          </div>
        </div>
        <NfcBookingForm card={card} locale={locale} />
      </div>
    </main>
  );
}
