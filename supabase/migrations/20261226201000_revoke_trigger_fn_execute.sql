-- Trigger functions never need EXECUTE granted to API roles — they run as part
-- of the table trigger, not as RPCs. Postgres grants EXECUTE to PUBLIC by default,
-- so they show up in the security linter as anon/authenticated-callable. Revoke it.
revoke all on function public.protect_listing_moderation() from public;
revoke all on function public.protect_listing_moderation() from anon;
revoke all on function public.protect_listing_moderation() from authenticated;
revoke all on function public.stamp_listing_moderation() from public;
revoke all on function public.stamp_listing_moderation() from anon;
revoke all on function public.stamp_listing_moderation() from authenticated;

notify pgrst, 'reload schema';
