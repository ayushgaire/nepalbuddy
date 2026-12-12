-- 0011: Business ownership of provider listings + role capabilities.
-- Travelers browse/save/plan/inquire. Business users own a provider listing
-- (agency/hotel/activity) that stays PENDING until an admin verifies it, and see
-- inquiries addressed to their listing. Admins verify/reject and manage all.
-- Security: account_type never grants privilege by itself — a listing is public
-- only once an admin sets status='verified'. Ownership + verification are
-- enforced by RLS and a trigger, never trusted from the client.

-- 1) Ownership (nullable: the static public catalog has no DB owner).
alter table public.providers
  add column if not exists owner_id uuid references auth.users(id) on delete set null;

create index if not exists providers_owner_id_idx on public.providers(owner_id);

-- 2) Trigger: force ownership + pending status for non-admins; stamp the verifier
--    for admins; block tampering with verification fields; bump updated_at.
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
--    verified (existing providers_public_verified); admins keep full control.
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

-- 4) Inquiries: a listing owner can read and update (status only) inquiries
--    addressed to their listing.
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
grant update (status) on public.inquiries to authenticated;;
