-- Run inside the private clinic database before EACH approved broadcast.
-- Match to existing subscribed Crown Dental contacts in Resend by email.
select distinct lower(trim(s.email)) as email
from public.marketing_subscribers as s
where s.consent_status = 'subscribed'
  and s.consented_at is not null
  and s.unsubscribed_at is null
  and s.audience_synced_at is not null
  and s.locale = 'hu'
  and s.source in ('booking_form', 'booking_success_page', 'hidfutas-2026')
  and not exists (
    select 1
    from public.appointments as a
    where lower(trim(a.email)) = lower(trim(s.email))
      and (
        a.created_at >= '2026-11-01T00:00:00+01:00'
        or coalesce(a.status, 'new') in ('new', 'no_answer')
      )
  )
order by email;
