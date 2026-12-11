-- 0011_business_ownership.sql
--
-- Role capabilities: travelers browse/save/plan/inquire; BUSINESS users own a
-- provider listing (agency/hotel/activity) that stays PENDING until an admin
-- verifies it, and can see inquiries addressed to their listing; ADMINS verify
-- or reject listings and manage everything.
--
-- Security model (see also 0009's note on account_type):
--   • account_type (traveler/business) NEVER grants privilege by itself — it is
--     self-declared at sign-up and only shapes the UI. A listing becomes public
--     ONLY when an admin sets status='verified'.
--   • Ownership and verification are enforced by RLS + the
--     protect_provider_verification trigger, never trusted from the client.
--   • Non-destructive and idempotent (safe to re-run).

-- 1) Ownership column (nullable: the static public catalogue has no DB owner).
alter table public.providers
  add column if not exists owner_id uuid references auth.users(id) on delete set null;

create index if not exists providers_owner_id_idx on public.providers(owner_id);

-- 2) Trigger: force ownership + pending status for non-admins; stamp the verifier
--    for admins; block tampering with verification fields; bump updated_at.
--    Mirrors the protect_profile_role() pattern (SECURITY DEFINER, empty search_path).
create or replace function public.protect_provider_verification()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  admin boolean := public.is_admin();
begin
  if tg_op = 'INSERT' then
    if not admin then
      new.owner_id    := auth.uid();
      new.status      := 'pending';
      new.verified_at := null;
      new.verified_by := null;
      -- light anti-abuse cap on listings per account
      if (select count(*) from public.providers p where p.owner_id = auth.uid()) >= 10 then
        raise exception 'listing limit reached (max 10 per account)' using errcode = 'check_violation';
      end if;
    end if;
    return new;
  end if;

  -- UPDATE
  if not admin then
    new.owner_id    := old.owner_id;
    new.status      := old.status;
    new.verified_at := old.verified_at;
    new.verified_by := old.verified_by;
  elsif new.status = 'verified' and old.status is distinct from 'verified' then
    new.verified_at := coalesce(new.verified_at, now()::date);
    new.verified_by := coalesce(new.verified_by, auth.uid());
  end if;
  new.updated_at := now();
  return new;
end;
$$;

revoke all on function public.protect_provider_verification() from public, anon, authenticated;

drop trigger if exists protect_provider_verification on public.providers;
create trigger protect_provider_verification
  before insert or update on public.providers
  for each row execute function public.protect_provider_verification();

-- 3) RLS: owners manage their own listing (any status); public still sees only
--    verified (existing providers_public_verified); admins keep full control
--    (existing providers_admin_read / providers_admin_write).
drop policy if exists providers_owner_read on public.providers;
create policy providers_owner_read on public.providers
  for select to authenticated
  using (owner_id = (select auth.uid()));

drop policy if exists providers_owner_insert on public.providers;
create policy providers_owner_insert on public.providers
  for insert to authenticated
  with check (owner_id = (select auth.uid()));

drop policy if exists providers_owner_update on public.providers;
create policy providers_owner_update on public.providers
  for update to authenticated
  using (owner_id = (select auth.uid()))
  with check (owner_id = (select auth.uid()));

drop policy if exists providers_owner_delete on public.providers;
create policy providers_owner_delete on public.providers
  for delete to authenticated
  using (owner_id = (select auth.uid()) and status <> 'verified');

-- 4) Inquiries: a listing owner can read and update (status only — see grant
--    below) inquiries addressed to their listing.
drop policy if exists inquiries_select_provider_owner on public.inquiries;
create policy inquiries_select_provider_owner on public.inquiries
  for select to authenticated
  using (exists (
    select 1 from public.providers p
    where p.id = inquiries.provider_id and p.owner_id = (select auth.uid())
  ));

drop policy if exists inquiries_update_provider_owner on public.inquiries;
create policy inquiries_update_provider_owner on public.inquiries
  for update to authenticated
  using (exists (
    select 1 from public.providers p
    where p.id = inquiries.provider_id and p.owner_id = (select auth.uid())
  ))
  with check (exists (
    select 1 from public.providers p
    where p.id = inquiries.provider_id and p.owner_id = (select auth.uid())
  ));

-- 5) Grant-layer defense-in-depth for the tables this feature opens to owners.
revoke all on public.providers from authenticated;
grant select, insert, update, delete on public.providers to authenticated;

revoke all on public.inquiries from authenticated;
grant select on public.inquiries to authenticated;
grant update (status) on public.inquiries to authenticated;
