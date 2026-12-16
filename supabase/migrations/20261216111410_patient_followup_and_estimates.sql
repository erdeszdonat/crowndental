-- Optional fields. Existing appointments receive no opt-in, reminder or outgoing mail.
alter table public.appointments
  add column callback_window text check (callback_window in ('am','pm','late')),
  add column callback_due_at timestamptz,
  add column prosthetic_estimate jsonb check (jsonb_typeof(prosthetic_estimate) = 'object'
    and prosthetic_estimate ?& array['selection','summaryHu']
    and jsonb_typeof(prosthetic_estimate->'summaryHu') = 'string'
    and jsonb_typeof(prosthetic_estimate->'selection') = 'object'
    and octet_length(prosthetic_estimate::text) < 4096),
  add column review_opt_in_at timestamptz,
  add column review_cancelled_at timestamptz,
  add column visit_completed_at timestamptz,
  add column review_sent_at timestamptz,
  add constraint review_requires_visit_and_consent check (review_sent_at is null or
    (review_opt_in_at is not null and review_cancelled_at is null and visit_completed_at is not null));

-- Local wall-clock hours, including daylight-saving changes. This is a staff task only.
create function private.schedule_patient_callback() returns trigger
language plpgsql security invoker set search_path = '' as $$
declare
  earliest timestamp := (now() + interval '2 hours') at time zone 'Europe/Budapest';
  window_start time := case new.callback_window when 'pm' then time '12:00'
    when 'late' then time '17:00' else time '09:00' end;
  window_end time := case new.callback_window when 'am' then time '12:00'
    when 'pm' then time '17:00' else time '18:00' end;
begin
  if new.status is distinct from 'no_answer' or new.is_hidden then
    new.callback_due_at := null;
  elsif old.status is distinct from 'no_answer' or new.callback_due_at is distinct from old.callback_due_at then
    new.callback_due_at := (case
      when earliest::time >= window_end then (earliest::date + 1) + window_start
      when earliest::time < window_start then earliest::date + window_start
      else earliest end) at time zone 'Europe/Budapest';
  end if;
  return new;
end $$;
revoke all on function private.schedule_patient_callback() from public, anon, authenticated;
create trigger appointment_callback_due before update of status, callback_due_at, is_hidden on public.appointments
  for each row execute function private.schedule_patient_callback();

-- Count only sessions labelled by the two clinic profiles. A campaign never assigns a treatment site.
create function public.clinic_discovery_report(p_from date, p_to date)
returns table (clinic text, sessions bigint, calls bigint, requests bigint, confirmed bigint)
language sql stable security invoker set search_path = '' set statement_timeout = '10s' as $$
  with bounds as (
    select p_from::timestamp at time zone 'Europe/Budapest' as lo,
      (p_to + 1)::timestamp at time zone 'Europe/Budapest' as hi
    where p_to - p_from between 0 and 3660
  ), tagged as materialized (
    select s.id, case when replace(s.campaign,'_','-') ~ '^gbp-belvaros(-|$)'
      then 'belvaros' else 'primas-sziget' end as profile
    from public.site_analytics_sessions s, bounds b
    where s.source='google' and s.medium='organic'
      and replace(s.campaign,'_','-') ~ '^gbp-(belvaros|primas-sziget)(-|$)'
      and s.created_at >= b.lo and s.created_at < b.hi
  ), e as (
    select s.profile, count(*) as calls from tagged s
      join public.site_analytics_events t on t.session_id=s.id, bounds b
      where t.event='phone_click' and t.created_at < b.hi group by s.profile
  ), a as (
    select s.profile, count(*) as requests, count(*) filter(where t.status='processed') as confirmed
    from tagged s join public.appointments t on t.analytics_session_id=s.id, bounds b
    where t.is_hidden is not true and t.created_at < b.hi group by s.profile
  )
  select c.profile, (select count(*) from tagged s where s.profile=c.profile),
    coalesce(e.calls,0), coalesce(a.requests,0), coalesce(a.confirmed,0)
  from (values ('belvaros'), ('primas-sziget')) c(profile)
    left join e using(profile) left join a using(profile) order by c.profile;
$$;
revoke all on function public.clinic_discovery_report(date,date) from public, anon, authenticated;
grant execute on function public.clinic_discovery_report(date,date) to service_role;
