-- NepalBuddy account type: traveler vs business.
--
-- This is a SELF-DECLARED profile attribute chosen at sign-up — it personalises
-- the experience (travellers browse & book; businesses are agencies/hotels that
-- list). It is deliberately kept SEPARATE from `role` (user/admin), which is the
-- authorization boundary. account_type must NEVER by itself grant privileged
-- access (e.g. creating listings): because it originates from user-editable
-- signup metadata, any business-only capability must be gated on a verified
-- flag or an admin action, not on account_type alone.

alter table public.profiles
  add column if not exists account_type text not null default 'traveler'
    check (account_type in ('traveler', 'business'));

-- Recreate the signup handler so a new auth user's chosen account type (passed
-- in signUp options.data.account_type) lands on their profile row. Unknown or
-- missing values fall back to 'traveler'. CREATE OR REPLACE preserves the
-- EXECUTE revokes applied in 0003; re-apply them here to stay explicit.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, full_name, account_type)
  values (
    new.id,
    nullif(new.raw_user_meta_data->>'name', ''),
    case lower(coalesce(new.raw_user_meta_data->>'account_type', ''))
      when 'business' then 'business'
      else 'traveler'
    end
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

revoke all on function public.handle_new_user() from public, anon, authenticated;
