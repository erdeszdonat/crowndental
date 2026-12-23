-- Apply after the updated forms are live. Earlier requests with a stored site
-- remain valid for reception updates, as in appointments_nfc_request_check.
set local lock_timeout = '2s';
set local statement_timeout = '12s';
alter table public.appointments
  add constraint appointments_biofilm_specialist_check check (
    requested_clinic_id is not null
    or hygiene_treatment_id is null
    or hygiene_treatment_id not in ('air-polishing', 'premium-biofilm-terapia')
    or requested_hygienist_id is not distinct from 'berber-waller-oxana'
  );
