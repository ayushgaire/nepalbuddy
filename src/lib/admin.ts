import { supabase } from '@/lib/supabase'

export const INQUIRY_STATUSES = ['new', 'acknowledged', 'sent', 'responded', 'closed'] as const
export type InquiryStatus = (typeof INQUIRY_STATUSES)[number]

export const PROVIDER_TYPES = ['agency', 'hotel', 'activity', 'tour', 'transport'] as const
export type ProviderType = (typeof PROVIDER_TYPES)[number]

export const PROVIDER_STATUSES = ['pending', 'verified', 'rejected'] as const
export type ProviderStatus = (typeof PROVIDER_STATUSES)[number]

export interface AdminInquiry {
  id: string
  reference: string
  subject_kind: string | null
  subject_label: string | null
  name: string
  email: string
  phone: string | null
  travel_date: string | null
  party_size: number | null
  message: string | null
  status: InquiryStatus
  created_at: string
}

export interface Provider {
  id: string
  name: string
  type: ProviderType
  website: string | null
  phone: string | null
  email: string | null
  whatsapp: string | null
  maps_url: string | null
  license_no: string | null
  license_authority: string | null
  source_url: string | null
  verified_at: string | null
  status: ProviderStatus
  notes: string | null
}

export type ProviderDraft = Omit<Provider, 'id' | 'verified_at'>

export async function listInquiries(): Promise<AdminInquiry[]> {
  if (!supabase) return []
  const { data, error } = await supabase
    .from('inquiries')
    .select('id, reference, subject_kind, subject_label, name, email, phone, travel_date, party_size, message, status, created_at')
    .order('created_at', { ascending: false })
  if (error) throw error
  return (data ?? []) as AdminInquiry[]
}

export async function setInquiryStatus(id: string, status: InquiryStatus) {
  if (!supabase) return { error: 'No backend' }
  const { error } = await supabase.from('inquiries').update({ status }).eq('id', id)
  return { error: error?.message }
}

export async function listProviders(): Promise<Provider[]> {
  if (!supabase) return []
  // Full-column read via the providers_admin_owner view (migration 20261227030000):
  // the authenticated base-table grant is display-only, and the view returns all
  // rows to an admin (is_admin()) while keeping PII/payment columns off the public
  // grant. Writes below still target the base `providers` table under admin RLS.
  const { data, error } = await supabase
    .from('providers_admin_owner')
    .select('*')
    .order('created_at', { ascending: false })
  if (error) throw error
  return (data ?? []) as Provider[]
}

export async function saveProvider(draft: ProviderDraft, id?: string) {
  if (!supabase) return { error: 'No backend' }
  const payload = {
    ...draft,
    website: draft.website || null,
    phone: draft.phone || null,
    email: draft.email || null,
    whatsapp: draft.whatsapp || null,
    maps_url: draft.maps_url || null,
    license_no: draft.license_no || null,
    license_authority: draft.license_authority || null,
    source_url: draft.source_url || null,
    notes: draft.notes || null,
  }
  const { error } = id
    ? await supabase.from('providers').update(payload).eq('id', id)
    : await supabase.from('providers').insert(payload)
  return { error: error?.message }
}

// Set status; stamp verified_at + verified_by when marking verified.
export async function setProviderStatus(id: string, status: ProviderStatus, verifierId: string) {
  if (!supabase) return { error: 'No backend' }
  const patch =
    status === 'verified'
      ? { status, verified_at: new Date().toISOString().slice(0, 10), verified_by: verifierId }
      : { status }
  const { error } = await supabase.from('providers').update(patch).eq('id', id)
  return { error: error?.message }
}

export async function deleteProvider(id: string) {
  if (!supabase) return { error: 'No backend' }
  const { error } = await supabase.from('providers').delete().eq('id', id)
  return { error: error?.message }
}

/* ── Listing moderation ─────────────────────────────────────────────────────── */

export const LISTING_MODERATION_STATUSES = [
  'draft',
  'submitted',
  'changes_requested',
  'published',
  'rejected',
  'archived',
] as const
export type ListingModerationStatus = (typeof LISTING_MODERATION_STATUSES)[number]

/** Statuses an admin decision sets via the atomic `moderate_listing` RPC. */
export type ModerationDecision = 'published' | 'rejected' | 'changes_requested' | 'archived'

export interface AdminListing {
  id: string
  provider_id: string
  type: string
  slug: string
  title: string
  summary: string | null
  location: string | null
  currency: string
  base_price_cents: number
  pricing_unit: string
  status: ListingModerationStatus
  created_at: string
  updated_at: string
  provider: { name: string; status: ProviderStatus } | null
  moderation: { review_note: string | null; reviewed_at: string | null } | null
}

// PostgREST embeds a to-one relation as an object, but its generated types widen
// to an array; accept either shape and collapse to a single row.
type Embedded<T> = T | T[] | null
function firstOf<T>(value: Embedded<T>): T | null {
  if (Array.isArray(value)) return value[0] ?? null
  return value ?? null
}

interface RawAdminListing extends Omit<AdminListing, 'provider' | 'moderation'> {
  provider: Embedded<{ name: string; status: ProviderStatus }>
  moderation: Embedded<{ review_note: string | null; reviewed_at: string | null }>
}

export async function listListingsForModeration(): Promise<AdminListing[]> {
  if (!supabase) return []
  const { data, error } = await supabase
    .from('listings')
    .select(
      'id, provider_id, type, slug, title, summary, location, currency, base_price_cents, pricing_unit, status, created_at, updated_at, provider:providers(name, status), moderation:listing_moderation(review_note, reviewed_at)',
    )
    .order('created_at', { ascending: false })
  if (error) throw error
  return ((data ?? []) as unknown as RawAdminListing[]).map((row) => ({
    ...row,
    provider: firstOf(row.provider),
    moderation: firstOf(row.moderation),
  }))
}

/** Apply a moderation decision. The status change and the review note are written
    in ONE transaction by the `moderate_listing` RPC (admin-gated server-side). */
export async function moderateListing(
  listingId: string,
  status: ModerationDecision,
  note?: string,
): Promise<{ error?: string }> {
  if (!supabase) return { error: 'No backend' }
  const { error } = await supabase.rpc('moderate_listing', {
    p_listing_id: listingId,
    p_status: status,
    p_note: note?.trim() ? note.trim() : null,
  })
  return { error: error?.message }
}
