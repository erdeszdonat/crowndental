-- No backfill. A request alone never establishes an amount due.
alter table public.appointments
  add column cancellation_policy_version text,
  add column cancellation_accepted_at timestamptz,
  add column confirmed_duration_minutes integer,
  add column cancellation_fee_huf integer,
  add column cancellation_terms_confirmed_at timestamptz,
  add constraint cancellation_acceptance_pair check (
    (cancellation_policy_version is null and cancellation_accepted_at is null)
    or (cancellation_policy_version is not null and cancellation_policy_version = '2026-12-16-v1' and cancellation_accepted_at is not null)
  ),
  add constraint cancellation_terms_agreed check (
    (confirmed_duration_minutes is null and cancellation_fee_huf is null and cancellation_terms_confirmed_at is null)
    or (cancellation_accepted_at is not null and cancellation_terms_confirmed_at is not null
      and cancellation_terms_confirmed_at >= cancellation_accepted_at
      and confirmed_duration_minutes is not null and confirmed_duration_minutes between 1 and 1440
      and cancellation_fee_huf is not null and cancellation_fee_huf = ((confirmed_duration_minutes + 29) / 30) * 15000)
  ),
  add constraint cancellation_terms_before_confirmation check (
    cancellation_policy_version is null or confirmed_appointment_local is null or cancellation_terms_confirmed_at is not null
  );

comment on column public.appointments.cancellation_fee_huf is
  'Agreed conditional fee for a late cancellation or missed appointment. Not an invoice or payment.';
-- Retain staff-only row policies. Staff may record the final terms, not create the original patient opt-in.
grant update (confirmed_duration_minutes, cancellation_fee_huf, cancellation_terms_confirmed_at)
  on public.appointments to authenticated;

-- Preserve the existing queue, delivery lock and idempotent retry snapshots.
create or replace function public.claim_appointment_reminder() returns jsonb
language plpgsql security invoker set search_path=pg_catalog as $$
declare
  local_now timestamp := now() at time zone 'Europe/Budapest';
  day_start timestamptz := ((local_now::date+1)::timestamp at time zone 'Europe/Budapest');
  day_end timestamptz := ((local_now::date+2)::timestamp at time zone 'Europe/Budapest');
  appt public.appointments%rowtype;
  job public.appointment_reminders%rowtype;
  token uuid := gen_random_uuid();
begin
  -- Every 15 minutes, 09:00–20:59 local; never retry on the appointment day.
  if local_now::time < time '09:00' or local_now::time >= time '21:00' then return null; end if;
  select a.* into appt from public.appointments a
  left join public.appointment_reminders r on r.appointment_id=a.id and r.starts_at=a.confirmed_start_at and r.clinic_id=a.confirmed_clinic_id
  where a.confirmed_start_at >= day_start and a.confirmed_start_at < day_end
    and a.status in ('processed','special') and a.is_hidden is not true
    and a.confirmed_clinic_id in ('belvaros','primas-sziget')
    and a.email ~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'
    and (a.confirmation_sending_started_at is null or a.confirmation_sending_started_at < now()-interval '15 minutes')
    and (r.id is null or (r.sent_at is null and r.attempts<8 and r.next_attempt_at<=now() and (r.lease_until is null or r.lease_until<now())))
  order by a.confirmed_start_at,a.id limit 1 for update of a skip locked;
  if not found then return null; end if;
  insert into public.appointment_reminders(appointment_id,starts_at,clinic_id,snapshot)
  values(appt.id,appt.confirmed_start_at,appt.confirmed_clinic_id,jsonb_build_object(
    'name',appt.name,'email',trim(appt.email),'locale',appt.locale,'treatment',appt.treatment,
    'dateTime',appt.confirmed_appointment_local,'clinicId',appt.confirmed_clinic_id,
    'includeImagingNotice',appt.imaging_notice_enabled,
    'cancellation_policy_version',appt.cancellation_policy_version,
    'cancellation_accepted_at',appt.cancellation_accepted_at,
    'confirmed_duration_minutes',appt.confirmed_duration_minutes,
    'cancellation_fee_huf',appt.cancellation_fee_huf,
    'cancellation_terms_confirmed_at',appt.cancellation_terms_confirmed_at))
  on conflict(appointment_id,starts_at,clinic_id) do nothing;
  update public.appointment_reminders set attempts=attempts+1,lease_token=token,lease_until=now()+interval '15 minutes'
  where appointment_id=appt.id and starts_at=appt.confirmed_start_at and clinic_id=appt.confirmed_clinic_id
  returning * into job;
  -- Share the existing confirmation/status lock: cancellation cannot send a
  -- contradictory email while this reminder is being delivered.
  update public.appointments set confirmation_sending_token=token::text,confirmation_sending_started_at=now() where id=appt.id;
  return jsonb_build_object('id',job.id,'token',token,'snapshot',job.snapshot);
end $$;
revoke all on function public.claim_appointment_reminder() from public,anon,authenticated;
grant execute on function public.claim_appointment_reminder() to service_role;

notify pgrst, 'reload schema';
