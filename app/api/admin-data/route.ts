import { authorizeStaff, publicStaffIdentity, requireStaffOrigin } from '@/lib/staffAuth';
import { noStoreJson } from '@/lib/serverSecurity';

const APPOINTMENT_ADMIN_FIELDS = [
  'id',
  'name',
  'email',
  'phone',
  'city',
  'treatment',
  'nfc_card_id',
  'requested_hygienist_id',
  'requested_clinic_id',
  'hygiene_treatment_id',
  'status',
  'created_at',
  'confirmed_appointment_local',
  'confirmed_clinic_id',
  'confirmed_start_at',
  'confirmation_email_sent_at',
  'cancellation_policy_version',
  'cancellation_accepted_at',
  'confirmed_duration_minutes',
  'cancellation_fee_huf',
  'cancellation_terms_confirmed_at',
  'callback_window',
  'callback_due_at',
  'prosthetic_estimate',
  'review_opt_in_at',
  'review_cancelled_at',
  'visit_completed_at',
  'review_sent_at',
  'imaging_notice_enabled',
  'reminder_email_sent_at',
  'special_note',
  'special_note_updated_at',
].join(',');

const CAREER_ADMIN_FIELDS = [
  'id',
  'location',
  'position',
  'experience',
  'education_institution',
  'highest_education',
  'name',
  'email',
  'phone',
  'message',
  'status',
  'created_at',
].join(',');

const QUOTE_ADMIN_FIELDS = [
  'id',
  'name',
  'email',
  'phone',
  'original_total',
  'new_total',
  'savings',
  'crown_total_min',
  'crown_total_max',
  'savings_min',
  'savings_max',
  'requires_manual_review',
  'locale',
  'items',
  'status',
  'created_at',
].join(',');

export async function POST(req: Request) {
  const originError = requireStaffOrigin(req);
  if (originError) return originError;
  const access = await authorizeStaff(req, 'assistant');
  if (access.error) return access.error;

  try {
    const supabase = access.context.db;
    const user = publicStaffIdentity(access.context);
    if (access.context.role === 'assistant') {
      const { data, error } = await supabase.from('appointments').select(APPOINTMENT_ADMIN_FIELDS)
        .is('is_hidden', false).order('created_at', { ascending: false });
      if (error) return noStoreJson({ error: 'A pácienslista nem tölthető be.' }, { status: 503 });
      return noStoreJson({ success: true, user, appointments: data || [] });
    }

    // 3. Adatok lekérése, DE csak azokat, amik nincsenek elrejtve (is_hidden = false vagy null)
    const [appointmentsRes, careerRes, quotesRes, marketingSubscribersRes] = await Promise.all([
      supabase.from('appointments').select(APPOINTMENT_ADMIN_FIELDS).is('is_hidden', false).order('created_at', { ascending: false }),
      supabase.from('career_applications').select(CAREER_ADMIN_FIELDS).is('is_hidden', false).order('created_at', { ascending: false }),
      supabase.from('quote_leads').select(QUOTE_ADMIN_FIELDS).is('is_hidden', false).order('created_at', { ascending: false }),
      supabase
        .from('marketing_subscribers')
        .select('id, email, name, nickname, phone, clinic, source, locale, consent_status, consented_at, created_at, updated_at')
        .eq('consent_status', 'subscribed')
        .order('created_at', { ascending: false })
    ]);

    // 4. Sanity cikkek lekérése
    const sanityProjectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || 'h68mmabs';
    const sanityQuery = encodeURIComponent(`*[_type == "post"] | order(publishedAt desc) { _id, title, "slug": slug.current, publishedAt, excerpt, "language": coalesce(language, "hu"), "category": coalesce(category, "professional") }`);
    const sanityUrl = `https://${sanityProjectId}.api.sanity.io/v2024-03-08/data/query/production?query=${sanityQuery}`;
    const sanityFetch = await fetch(sanityUrl);
    const sanityJson = await sanityFetch.json();

    const databaseErrors = [appointmentsRes.error, careerRes.error, quotesRes.error, marketingSubscribersRes.error].filter(Boolean);
    if (databaseErrors.length) {
      console.error('Admin adatlekérési hiba:', databaseErrors);
      return noStoreJson({ error: 'Az admin adatok egy része nem tölthető be.' }, { status: 503 });
    }

    return noStoreJson({
      success: true,
      user,
      appointments: appointmentsRes.data || [],
      applications: careerRes.data || [],
      quotes: quotesRes.data || [],
      marketingSubscribers: marketingSubscribersRes.data || [],
      posts: sanityJson.result || []
    });

  } catch (error: unknown) {
    console.error("Biztonságos API Hiba:", error);
    return noStoreJson({ error: 'Szerverhiba történt az adatok betöltésekor.' }, { status: 500 });
  }
}
