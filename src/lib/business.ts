import { supabase } from '@/lib/supabase'
import type { Provider, ProviderType } from '@/lib/admin'

export type { Provider, ProviderType }

/* Business-owner data layer.
   A business account owns provider listings. The DB (migration 0011) enforces
   the rules — a listing is always created `pending` and owned by the creator,
   the owner can edit it but never self-verify, and an owner sees only their own
   listings and the inquiries addressed to them. These functions assume RLS is
   in force, so they never need to re-check ownership in SQL. */

export interface ListingDraft {
  name: string
  type: ProviderType
  website: string
  phone: string
  email: string
  whatsapp: string
  maps_url: string
  license_no: string
  license_authority: string
}

export const EMPTY_LISTING: ListingDraft = {
  name: '',
  type: 'agency',
  website: '',
  phone: '',
  email: '',
  whatsapp: '',
  maps_url: '',
  license_no: '',
  license_authority: '',
}

export function toListingDraft(p: Provider): ListingDraft {
  return {
    name: p.name,
    type: p.type,
    website: p.website ?? '',
    phone: p.phone ?? '',
    email: p.email ?? '',
    whatsapp: p.whatsapp ?? '',
    maps_url: p.maps_url ?? '',
    license_no: p.license_no ?? '',
    license_authority: p.license_authority ?? '',
  }
}

function payload(d: ListingDraft) {
  return {
    name: d.name.trim(),
    type: d.type,
    website: d.website.trim() || null,
    phone: d.phone.trim() || null,
    email: d.email.trim() || null,
    whatsapp: d.whatsapp.trim() || null,
    maps_url: d.maps_url.trim() || null,
    license_no: d.license_no.trim() || null,
    license_authority: d.license_authority.trim() || null,
  }
}

export interface BusinessListing extends Provider {
  booking_requests_enabled?: boolean
}

export async function setBookingRequestsEnabled(id: string, enabled: boolean) {
  if (!supabase) return { error: 'No backend' }
  const { error } = await supabase.from('providers').update({ booking_requests_enabled: enabled }).eq('id', id)
  return { error: error?.message }
}

export async function listMyListings(ownerId: string): Promise<BusinessListing[]> {
  if (!supabase) return []
  // Read via the providers_admin_owner view: the base-table SELECT grant for the
  // authenticated role is display-only (migration 20261227030000), so the owner's
  // own full-column rows (incl. phone/email/whatsapp for editing) come from the
  // view, which exposes them only to the owner/admin.
  const { data, error } = await supabase
    .from('providers_admin_owner')
    .select('*')
    .eq('owner_id', ownerId)
    .order('created_at', { ascending: false })
  if (error) throw error
  return (data ?? []) as BusinessListing[]
}

export async function createMyListing(ownerId: string, d: ListingDraft) {
  if (!supabase) return { error: 'No backend' }
  // owner_id + pending status are also forced by the DB trigger; set owner_id
  // here so the INSERT satisfies the RLS WITH CHECK up front.
  const { error } = await supabase.from('providers').insert({ ...payload(d), owner_id: ownerId })
  return { error: error?.message }
}

export async function updateMyListing(id: string, d: ListingDraft) {
  if (!supabase) return { error: 'No backend' }
  const { error } = await supabase.from('providers').update(payload(d)).eq('id', id)
  return { error: error?.message }
}

export async function deleteMyListing(id: string) {
  if (!supabase) return { error: 'No backend' }
  const { error } = await supabase.from('providers').delete().eq('id', id)
  return { error: error?.message }
}

export interface ListingInquiry {
  id: string
  reference: string
  provider_id: string | null
  subject_label: string | null
  name: string
  email: string
  phone: string | null
  travel_date: string | null
  party_size: number | null
  message: string | null
  status: string
  created_at: string
}

export async function listListingInquiries(listingIds: string[]): Promise<ListingInquiry[]> {
  if (!supabase || listingIds.length === 0) return []
  const { data, error } = await supabase
    .from('inquiries')
    .select(
      'id, reference, provider_id, subject_label, name, email, phone, travel_date, party_size, message, status, created_at',
    )
    .in('provider_id', listingIds)
    .order('created_at', { ascending: false })
  if (error) throw error
  return (data ?? []) as ListingInquiry[]
}

// Owners may update only the status column (enforced by the column-level grant
// in migration 0011); any other field is rejected at the privilege layer.
export async function setListingInquiryStatus(id: string, status: string) {
  if (!supabase) return { error: 'No backend' }
  const { error } = await supabase.from('inquiries').update({ status }).eq('id', id)
  return { error: error?.message }
}
