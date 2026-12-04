import { createClient, type SupabaseClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

/**
 * Supabase is optional in local dev. When the env vars are not set the app runs
 * in "guest" mode: auth and saved-trip sync are disabled and the wishlist falls
 * back to localStorage. Set VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY in
 * .env.local to enable the full backend.
 */
export const supabaseEnabled = Boolean(url && anonKey)

export const supabase: SupabaseClient | null = supabaseEnabled
  ? createClient(url!, anonKey!, {
      auth: { persistSession: true, autoRefreshToken: true },
    })
  : null
