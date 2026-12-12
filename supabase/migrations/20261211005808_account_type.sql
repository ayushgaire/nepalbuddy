-- 0009: NepalBuddy account type: traveler vs business.
-- Self-declared profile attribute chosen at sign-up. Kept SEPARATE from `role`
-- (user/admin), the authorization boundary. account_type must never by itself
-- grant privileged access — business-only capability is gated on admin
-- verification, not account_type alone.
alter table public.profiles
  add column if not exists account_type text not null default 'traveler'
    check (account_type in ('traveler', 'business'));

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

revoke all on function public.handle_new_user() from public, anon, authenticated;;
