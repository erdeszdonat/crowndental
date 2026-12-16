-- v1 used an unchecked box. v2 uses the final, explicitly labelled request button.
-- The tariff and the requirement to agree a duration and fee with reception are unchanged.
alter table public.appointments
  drop constraint cancellation_acceptance_pair,
  add constraint cancellation_acceptance_pair check (
    (cancellation_policy_version is null and cancellation_accepted_at is null)
    or (cancellation_policy_version is not null
      and cancellation_policy_version in ('2026-12-16-v1','2026-12-16-v2')
      and cancellation_accepted_at is not null)
  );
comment on column public.appointments.cancellation_policy_version is
  '2026-12-16-v1: checkbox, 2026-12-16-v2: explicit appointment request button. Null indicates no online acceptance.';
