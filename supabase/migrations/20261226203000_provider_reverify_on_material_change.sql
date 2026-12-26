-- Finding D: re-verification on material provider changes.
--
-- Today the provider-protection trigger pins a non-admin's status to its prior
-- value, so a VERIFIED business could silently change its name, type, or license
-- details and stay verified — the public would see credentials an admin never
-- reviewed. This extends the non-admin UPDATE branch: a material change to a
-- verified provider drops it back to 'pending' and clears the verification stamp,
-- so an admin must re-verify. While pending, the provider's published listings
-- are automatically hidden from the public (listings_public_read requires a
-- verified provider) until re-approval.
--
-- Material fields = identity/credentials: name, type, license_no,
-- license_authority. Contact-only edits (phone, email, whatsapp, website,
-- maps_url) do NOT force re-verification. Every other protection is unchanged:
-- owners still cannot self-verify, cannot touch payment fields / notes / owner_id,
-- and the admin branch and 10-per-account limit are preserved exactly.
--
-- Non-destructive: replaces one function body. Reversible (see ROLLBACK note).
create or replace function public.protect_provider_verification()
returns trigger
language plpgsql
security definer
set search_path to ''
as $function$
declare
  admin boolean := public.is_admin();
begin
  if tg_op = 'INSERT' then
    if not admin then
      if not exists (
        select 1 from public.profiles pr
        where pr.id = auth.uid() and pr.account_type = 'business'
      ) then
        raise exception 'only business accounts can create a provider listing'
          using errcode = 'check_violation';
      end if;
      new.owner_id          := auth.uid();
      new.status            := 'pending';
      new.verified_at       := null;
      new.verified_by       := null;
      new.stripe_account_id := null;
      new.charges_enabled   := false;
      new.payouts_enabled   := false;
      new.notes             := null;
      if (select count(*) from public.providers p where p.owner_id = auth.uid()) >= 10 then
        raise exception 'listing limit reached (max 10 per account)' using errcode = 'check_violation';
      end if;
    end if;
    return new;
  end if;

  -- UPDATE
  if not admin then
    new.owner_id          := old.owner_id;
    -- A material change to a verified provider re-enters the review queue; any
    -- other non-admin edit keeps the existing status (owners cannot self-verify).
    if old.status = 'verified' and (
         new.name              is distinct from old.name
      or new.type              is distinct from old.type
      or new.license_no        is distinct from old.license_no
      or new.license_authority is distinct from old.license_authority
    ) then
      new.status      := 'pending';
      new.verified_at := null;
      new.verified_by := null;
    else
      new.status      := old.status;
      new.verified_at := old.verified_at;
      new.verified_by := old.verified_by;
    end if;
    new.stripe_account_id := old.stripe_account_id;
    new.charges_enabled   := old.charges_enabled;
    new.payouts_enabled   := old.payouts_enabled;
    new.notes             := old.notes;
  elsif new.status = 'verified' and old.status is distinct from 'verified' then
    new.verified_at := coalesce(new.verified_at, now()::date);
    new.verified_by := coalesce(new.verified_by, auth.uid());
  end if;
  new.updated_at := now();
  return new;
end;
$function$;

-- ROLLBACK (manual): restore the prior body — in the non-admin UPDATE branch,
-- unconditionally pin new.status/verified_at/verified_by to their OLD values
-- (remove the material-change check).
