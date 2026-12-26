-- Finding H: submit_inquiry abuse / rate-limit hardening.
--
-- The RPC is callable by anon (it is the public contact/booking-request entry
-- point). Today it rejects >=5 submissions from the same email in 10 minutes,
-- but email is an attacker-controlled field on an unauthenticated call, so that
-- limit is trivially bypassed by rotating the address, and there are NO length
-- caps on any text field — a single call could store a multi-megabyte message.
--
-- This migration keeps every existing check and adds:
--   1. Length caps on all free-text inputs (name, email, phone, subject, message)
--      so a submission cannot bloat the table or a notification payload.
--   2. A per-user_id rate limit for signed-in callers (user_id = auth.uid() is
--      NOT spoofable, unlike the email field).
--   3. A per-provider_id burst cap so one business inbox cannot be buried by a
--      flood of inquiries that each use a fresh email.
--   4. Indexes backing the three rate-limit counts.
--
-- NOTE (honest limitation): a truly anonymous flood that rotates both email and
-- network origin cannot be fully stopped at the database layer — the DB sees the
-- connection pooler's IP, not the client's. Edge rate-limiting (Vercel WAF /
-- middleware) is the correct control for that and is recommended separately; it
-- is infrastructure config, not a DB migration, so it is not applied here.
--
-- Non-destructive: replaces one function body and adds IF-NOT-EXISTS indexes.
-- Reversible (see ROLLBACK note).

create index if not exists inquiries_email_created_idx    on public.inquiries (email, created_at);
create index if not exists inquiries_provider_created_idx on public.inquiries (provider_id, created_at);
create index if not exists inquiries_user_created_idx     on public.inquiries (user_id, created_at);

create or replace function public.submit_inquiry(
  p_name text,
  p_email text,
  p_consent boolean,
  p_subject_kind text default 'general'::text,
  p_subject_slug text default null::text,
  p_subject_label text default null::text,
  p_provider_id uuid default null::uuid,
  p_phone text default null::text,
  p_travel_date date default null::date,
  p_party_size integer default null::integer,
  p_message text default null::text
)
returns table(reference text, id uuid, created_at timestamp with time zone)
language plpgsql
security definer
set search_path to ''
as $function$
#variable_conflict use_column
declare
  v_recent int;
begin
  if coalesce(p_consent, false) is not true then
    raise exception 'consent_required';
  end if;
  if p_name is null or btrim(p_name) = '' then
    raise exception 'name_required';
  end if;
  if p_email is null
     or length(p_email) > 320
     or p_email !~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$' then
    raise exception 'email_invalid';
  end if;
  if p_party_size is not null and (p_party_size < 1 or p_party_size > 50) then
    raise exception 'party_size_invalid';
  end if;

  -- length caps (defend against payload bloat / oversized stored content)
  if length(btrim(p_name)) > 200 then
    raise exception 'name_too_long';
  end if;
  if p_phone is not null and length(p_phone) > 50 then
    raise exception 'phone_too_long';
  end if;
  if (p_subject_slug is not null and length(p_subject_slug) > 300)
     or (p_subject_label is not null and length(p_subject_label) > 300) then
    raise exception 'subject_too_long';
  end if;
  if p_message is not null and length(p_message) > 4000 then
    raise exception 'message_too_long';
  end if;

  -- rate limit: same email (kept from before; weak on its own but still useful)
  select count(*) into v_recent
    from public.inquiries
    where email = lower(p_email) and created_at > now() - interval '10 minutes';
  if v_recent >= 5 then
    raise exception 'rate_limited';
  end if;

  -- rate limit: same signed-in user (user_id is not spoofable)
  if auth.uid() is not null then
    select count(*) into v_recent
      from public.inquiries
      where user_id = auth.uid() and created_at > now() - interval '10 minutes';
    if v_recent >= 5 then
      raise exception 'rate_limited';
    end if;
  end if;

  -- flood cap: inquiries aimed at one provider (protects a business inbox from a
  -- burst that rotates the sender email)
  if p_provider_id is not null then
    select count(*) into v_recent
      from public.inquiries
      where provider_id = p_provider_id and created_at > now() - interval '10 minutes';
    if v_recent >= 30 then
      raise exception 'rate_limited';
    end if;
  end if;

  return query
  insert into public.inquiries (user_id, provider_id, subject_kind, subject_slug, subject_label,
                                name, email, phone, travel_date, party_size, message, consent)
  values (auth.uid(), p_provider_id, coalesce(p_subject_kind, 'general'), p_subject_slug, p_subject_label,
          btrim(p_name), lower(p_email), nullif(btrim(coalesce(p_phone, '')), ''),
          p_travel_date, p_party_size, nullif(btrim(coalesce(p_message, '')), ''), true)
  returning inquiries.reference, inquiries.id, inquiries.created_at;
end;
$function$;

-- ROLLBACK (manual): restore the prior function body (remove the length caps and
-- the user_id / provider_id rate-limit blocks, keeping the email-only limit). The
-- indexes are harmless and may be left in place, or dropped with:
--   drop index if exists public.inquiries_email_created_idx;
--   drop index if exists public.inquiries_provider_created_idx;
--   drop index if exists public.inquiries_user_created_idx;
