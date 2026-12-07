-- Anonymous-friendly inquiry submission. SECURITY DEFINER so a guest can insert
-- and receive their reference number back (guests have no SELECT policy on
-- inquiries). Enforces consent + basic server-side validation + a light
-- same-email rate limit. #variable_conflict use_column resolves the RETURNING
-- names against the table columns.
create or replace function public.submit_inquiry(
  p_name          text,
  p_email         text,
  p_consent       boolean,
  p_subject_kind  text default 'general',
  p_subject_slug  text default null,
  p_subject_label text default null,
  p_provider_id   uuid default null,
  p_phone         text default null,
  p_travel_date   date default null,
  p_party_size    int  default null,
  p_message       text default null
) returns table (reference text, id uuid, created_at timestamptz)
language plpgsql
security definer
set search_path = ''
as $$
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
  if p_email is null or p_email !~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$' then
    raise exception 'email_invalid';
  end if;
  if p_party_size is not null and (p_party_size < 1 or p_party_size > 50) then
    raise exception 'party_size_invalid';
  end if;

  select count(*) into v_recent
    from public.inquiries
    where email = lower(p_email) and created_at > now() - interval '10 minutes';
  if v_recent >= 5 then
    raise exception 'rate_limited';
  end if;

  return query
  insert into public.inquiries (user_id, provider_id, subject_kind, subject_slug, subject_label,
                                name, email, phone, travel_date, party_size, message, consent)
  values (auth.uid(), p_provider_id, coalesce(p_subject_kind, 'general'), p_subject_slug, p_subject_label,
          btrim(p_name), lower(p_email), nullif(btrim(coalesce(p_phone, '')), ''),
          p_travel_date, p_party_size, nullif(btrim(coalesce(p_message, '')), ''), true)
  returning inquiries.reference, inquiries.id, inquiries.created_at;
end;
$$;

revoke all on function public.submit_inquiry(text,text,boolean,text,text,text,uuid,text,date,integer,text) from public, anon, authenticated;
grant execute on function public.submit_inquiry(text,text,boolean,text,text,text,uuid,text,date,integer,text) to anon, authenticated;
