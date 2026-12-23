"use client";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { bookingLabels } from "@/lib/bookingLabels";
import { bookingContactErrors, bookingContactFields, invalidBookingContacts, type BookingContactField } from "@/lib/bookingContact";
import { bookingTreatmentIds } from "@/lib/bookingTreatmentIds";
import { isDiagnosticTreatmentId } from "@/lib/diagnosticBooking";
import { isLaserTreatmentId, laserBookingOptions } from "@/lib/laserBooking";
import { getSiteCopy } from "@/lib/siteCopy";
import { readCancellationAcceptance, useCancellationSubmit } from "@/components/CancellationPolicyAcceptance";
import {
  getHygienist,
  hygieneTreatmentId,
  specialistForTreatment,
  HYGIENISTS,
  HYGIENE_TREATMENTS,
  cardTreatments,
  type NfcCard,
} from "@/lib/nfcCards";
import { hygieneFee } from "@/lib/hygiene";
import { isItopVisit, itopCopy, itopFees } from "@/lib/itop";
import { nfcCopy } from "@/lib/nfcCopy";
import { bookingAnalyticsContext } from "@/lib/firstPartyAnalytics";
import { ANALYTICS_READY_EVENT, trackSiteEvent, rememberBookingSource } from "@/lib/siteAnalytics";

type Locale = keyof typeof nfcCopy;
const subscribeToHydration = () => () => {};
const clinicTreatments = [...bookingTreatmentIds, "fogekszer", "konzultacio"] as const;
type Group = keyof typeof nfcCopy.hu.groups;
function treatmentGroup(id: string): Group {
  if (isLaserTreatmentId(id)) return "laser";
  if (hygieneTreatmentId(id)) return "hygiene";
  if (isDiagnosticTreatmentId(id)) return "diagnostics";
  if (["implantatum", "koronak-hidak", "fogsor", "fogtechnikai-megoldasok"].includes(id)) return "restorative";
  if (["fogszabalyozas", "fogszabalyozo-kezeles", "direkt-hej", "indirekt-hej", "hollywood-mosoly", "esztetikai-fogaszat"].includes(id)) return "aesthetic";
  return "general";
}
const groups: Group[] = ["general", "restorative", "aesthetic", "hygiene", "diagnostics", "laser"];
const groupedTreatments = groups.map(group => ({
  group, ids: clinicTreatments.filter(id => id !== "egyeb" && treatmentGroup(id) === group),
}));

export default function NfcBookingForm({
  card,
  locale,
}: {
  card: NfcCard;
  locale: Locale;
}) {
  const copy = nfcCopy[locale];
  const cancellation = useCancellationSubmit(locale);
  // Prevent a native GET with contact details before consent validation is available.
  const interactive = useSyncExternalStore(subscribeToHydration, () => true, () => false);
  const t = useTranslations("booking");
  const [treatment, setTreatment] = useState("");
  const [person, setPerson] = useState("");
  const [laserArea, setLaserArea] = useState("");
  const specialist = specialistForTreatment(treatment);
  const fixedPerson = card.hygienistId ?? specialist;
  const canChoosePerson = !fixedPerson && !!hygieneTreatmentId(treatment);
  const practitioner = getHygienist(fixedPerson ?? (canChoosePerson ? person : null));
  const labels: Record<string, string> = card.hygienistId
    ? Object.fromEntries(cardTreatments(card).map(([id, names]) => [id, names[locale]]))
    : {
        ...bookingLabels(locale, t.raw("treatments")),
        fogekszer: HYGIENE_TREATMENTS.fogekszer[locale],
        konzultacio: HYGIENE_TREATMENTS.konzultacio[locale],
      };
  const laser = isLaserTreatmentId(treatment) ? treatment : null;
  const laserOptions = laser ? laserBookingOptions(locale, laser) : [];
  const laserVisit = laser === "afta" ? laserOptions[0] : laserOptions.find(row => row.id === laserArea);
  const treatmentLabel = labels[treatment] ?? "";
  const option = (id: string) => (
    <option key={id} value={id}>
      {labels[id]}{isItopVisit(id) && " · " + hygieneFee(locale, itopFees[id])}
    </option>
  );
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<{ emailSent: boolean } | null>(null);
  const [error, setError] = useState("");
  const [invalidFields, setInvalidFields] = useState<BookingContactField[]>([]);
  const lock = useRef(false),
    key = useRef(""),
    started = useRef(false),
    viewed = useRef(false);
  const successRef = useRef<HTMLDivElement>(null);
  const treatmentRef = useRef<HTMLSelectElement>(null);
  const start = useCallback(() => {
    if (!started.current)
      started.current = trackSiteEvent("booking_start", locale, {
        placement: "nfc_card",
      });
  }, [locale]);
  const chooseTreatment = useCallback((id: string) => {
    if (lock.current) return;
    start();
    key.current = "";
    setError("");
    setTreatment(id);
    setLaserArea("");
    setPerson("");
  }, [start]);
  // Card shortcuts are ordinary fragment links without any patient information in their URLs.
  useEffect(() => {
    if (done) return;
    function selectFromCard(event: MouseEvent) {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || lock.current) return;
      const link = event.target instanceof Element ? event.target.closest<HTMLElement>('[data-nfc-treatment]') : null;
      const id = link?.dataset.nfcTreatment;
      const select = treatmentRef.current;
      if (!id || !select || !Array.from(select.options).some(option => option.value === id)) return;
      if (select.value !== id) chooseTreatment(id);
      select.focus({ preventScroll: true });
    }
    document.addEventListener("click", selectFromCard);
    return () => document.removeEventListener("click", selectFromCard);
  }, [chooseTreatment, done]);
  useEffect(() => {
    const view = () => {
      if (!viewed.current)
        viewed.current = trackSiteEvent("booking_form_view", locale, {
          placement: "nfc_card",
        });
    };
    view();
    window.addEventListener(ANALYTICS_READY_EVENT, view);
    window.addEventListener("crown-measurement-consent", view);
    return () => {
      window.removeEventListener(ANALYTICS_READY_EVENT, view);
      window.removeEventListener("crown-measurement-consent", view);
    };
  }, [locale]);
  useEffect(() => {
    if (done) successRef.current?.focus();
  }, [done]);
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (lock.current || done || !treatmentLabel) return;
    const cancellationPolicyVersion = readCancellationAcceptance(event);
    if (!cancellationPolicyVersion) return;
    const form = new FormData(event.currentTarget);
    const contact = {
      name: String(form.get("name") ?? ""),
      phone: String(form.get("phone") ?? ""),
      email: String(form.get("email") ?? ""),
    };
    const invalid = invalidBookingContacts(contact, false);
    setInvalidFields(invalid);
    setError("");
    if (invalid.length) {
      const field = event.currentTarget.elements.namedItem(invalid[0]);
      if (field instanceof HTMLInputElement) field.focus();
      return;
    }
    lock.current = true;
    setBusy(true);
    if (!key.current) key.current = `nfc-${crypto.randomUUID()}`;
    rememberBookingSource(window.location.pathname);
    trackSiteEvent("booking_submit", locale, { placement: "nfc_card" });
    try {
      const response = await fetch("/api/book-appointment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...contact,
          city: "Esztergom",
          locale,
          nfcCardId: card.id,
          requestedHygienistId: practitioner?.id ?? null,
          ...(card.hygienistId ? { hygieneTreatmentId: treatment } : { treatmentId: treatment }),
          laserArea: laserVisit?.id,
          otherNote: treatment === "egyeb" ? form.get("otherNote") : undefined,
          privacyAcknowledged: form.get("privacy") === "on",
          cancellationPolicyVersion,
          treatment: treatmentLabel,
          idempotencyKey: key.current,
          analytics: bookingAnalyticsContext(),
        }),
      });
      const payload = await response.json();
      if (!response.ok || !payload.success) throw Error("submission_failed");
      setDone({ emailSent: payload.emailSent === true });
      trackSiteEvent("booking_success", locale, { placement: "nfc_card" });
    } catch {
      setError(copy.error);
      trackSiteEvent("booking_error", locale, {
        placement: "nfc_card",
        error: "service",
      });
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  return (
    <section
      id="konzultacio"
      className="min-w-0 scroll-mt-28 self-start rounded-[1.65rem] border border-[#e5ded0] bg-white p-5 text-[#173e35] shadow-[0_16px_50px_-24px_rgba(23,62,53,0.22)] [overflow-wrap:anywhere] sm:p-8"
      aria-labelledby="nfc-form-title"
    >
      {done ? (
        <div
          tabIndex={-1}
          ref={successRef}
          className="py-6 outline-none"
          role="status"
        >
          <CheckCircle2 className="mb-5 h-12 w-12 text-[#87602e]" aria-hidden="true" />
          <h2 id="nfc-form-title" className="text-2xl font-bold">
            {copy.success}
          </h2>
          <p className="mt-4 leading-relaxed text-slate-600">
            {copy.successText}
          </p>
          <p className="mt-4 font-semibold">
            {treatmentLabel}{laserVisit && laser !== "afta" && " · " + laserVisit.name}
            {practitioner && <span className="mt-1 block">{practitioner.name}</span>}
          </p>
          {!done.emailSent && (
            <p className="mt-4 rounded-xl bg-amber-50 p-4 text-sm text-amber-800">
              {copy.receiptFailed}
            </p>
          )}
        </div>
      ) : (
        <>
          <h2 id="nfc-form-title" className="font-serif text-[1.8rem] leading-tight tracking-tight sm:text-[2rem]">
            {copy.formTitle}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#506359]">
            {card.hygienistId ? copy.personalLocationNote : copy.formIntro}
          </p>
          <form
            onSubmit={submit}
            aria-busy={busy}
            onFocusCapture={start}
            onChange={() => {
              if (!lock.current) key.current = "";
            }}
            className="mt-6 space-y-5"
          >
            <fieldset disabled={!interactive || busy} className="min-w-0 space-y-4 disabled:opacity-70">
              <div>
                <label htmlFor="nfc-treatment" className="crown-field-label">{copy.treatment} *</label>
                <select
                  id="nfc-treatment"
                  ref={treatmentRef}
                  required
                  value={treatment}
                  onChange={event => chooseTreatment(event.currentTarget.value)}
                  className="crown-input min-w-0 max-w-full truncate"
                >
                  <option value="">{copy.choose}</option>
                  {card.hygienistId ? Object.keys(labels).map(option) : <>
                    {groupedTreatments.map(({ group, ids }) => (
                      <optgroup key={group} label={copy.groups[group]}>{ids.map(option)}</optgroup>
                    ))}
                    {option("egyeb")}
                  </>}
                </select>
              </div>
              {treatment === "egyeb" && (
                <div>
                  <label htmlFor="nfc-other" className="crown-field-label">{getSiteCopy(locale).optional}</label>
                  <textarea id="nfc-other" name="otherNote" className="crown-input" rows={3}
                    maxLength={Math.max(0, 280 - treatmentLabel.length - 2)} />
                </div>
              )}
              {laser && laser !== "afta" && (
                <div>
                  <label htmlFor="nfc-laser-area" className="crown-field-label">{t(`laser.${laser}`)}</label>
                  <select id="nfc-laser-area" className="crown-input min-w-0 max-w-full truncate"
                    value={laserArea} onChange={event => {
                      const area = event.currentTarget.value;
                      if (area === "afta") chooseTreatment("afta");
                      else setLaserArea(area);
                    }}>
                    <option value="">{t("laser.undecided")}</option>
                    {laser === "lagylezer" && <option value="afta">{labels.afta}</option>}
                    {laserOptions.map(row => <option key={row.id} value={row.id}>{row.name}</option>)}
                  </select>
                </div>
              )}
              {laserVisit && <p className="text-sm font-semibold" aria-live="polite">{laserVisit.formattedFee}</p>}
              {fixedPerson && (
                <div className="rounded-xl border-l-2 border-[#b39860] bg-[#f7f4ec] px-4 py-3 text-sm" aria-live="polite">
                  <p>{specialist ? copy.specialist : copy.selected}</p>
                  <p className="mt-1 font-bold">{practitioner?.name}</p>
                  {isItopVisit(treatment) && <p className="mt-2 leading-relaxed">
                    {treatment === "itop" ? itopCopy[locale].first : itopCopy[locale].control}
                  </p>}
                </div>
              )}
              {canChoosePerson && (
                <div>
                  <label htmlFor="nfc-person" className="crown-field-label">{copy.person}</label>
                  <select id="nfc-person" value={person} onChange={event => setPerson(event.currentTarget.value)}
                    className="crown-input min-w-0 max-w-full truncate">
                    <option value="">{copy.any}</option>
                    {HYGIENISTS.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                  </select>
                </div>
              )}
              {bookingContactFields.map(({ name, type, autoComplete, maxLength }) => (
                <div key={name}>
                  <label htmlFor={`nfc-${name}`} className="crown-field-label">{copy[name]} *</label>
                  <input id={`nfc-${name}`} name={name} type={type} autoComplete={autoComplete}
                    maxLength={maxLength} required className="crown-input aria-[invalid=true]:border-red-700"
                    aria-invalid={invalidFields.includes(name) || undefined}
                    aria-describedby={invalidFields.includes(name) ? `nfc-${name}-error` : undefined}
                    onChange={() => {
                      if (invalidFields.includes(name)) setInvalidFields(fields => fields.filter(field => field !== name));
                    }} />
                  {invalidFields.includes(name) && (
                    <p role="alert" id={`nfc-${name}-error`} className="mt-2 text-sm text-red-800">
                      {bookingContactErrors[locale][name]}
                    </p>
                  )}
                </div>
              ))}
              <label className="flex items-start gap-3 text-sm leading-relaxed text-slate-600">
                <input
                  name="privacy"
                  type="checkbox"
                  required
                  className="mt-0.5 h-5 w-5 shrink-0 accent-[#173e35]"
                />
                <span>
                  {copy.privacy}{" "}
                  <a
                    href={`${locale === "hu" ? "" : `/${locale}`}/adatkezeles`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium text-[#76502c] underline underline-offset-4"
                  >
                    {copy.privacyLink}
                  </a>
                </span>
              </label>
              {error && (
                <p role="alert" className="text-sm text-red-700">
                  {error}
                </p>
              )}
              {cancellation.notice}
              <button
                type="submit"
                {...cancellation.buttonProps}
                className="flex min-h-14 w-full items-center justify-center gap-2 rounded-xl bg-[#173e35] px-4 py-4 font-semibold text-white transition-colors hover:bg-[#245247] disabled:cursor-wait"
              >
                {busy ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" />
                    {copy.busy}
                  </>
                ) : (
                  cancellation.label
                )}
              </button>
            </fieldset>
          </form>
        </>
      )}
    </section>
  );
}
