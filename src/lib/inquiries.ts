import { supabase } from '@/lib/supabase'

export type InquirySubjectKind = 'destination' | 'hotel' | 'activity' | 'tour' | 'general'

export interface InquiryInput {
  name: string
  email: string
  consent: boolean
  subjectKind?: InquirySubjectKind
  subjectSlug?: string | null
  subjectLabel?: string | null
  providerId?: string | null
  phone?: string | null
  travelDate?: string | null
  partySize?: number | null
  message?: string | null
}

// Map the RPC's raised exceptions to friendly, honest copy.
const MESSAGES: Record<string, string> = {
  consent_required: 'Please tick the consent box so we can pass your request on.',
  name_required: 'Please enter your name.',
  name_too_long: 'Please shorten your name.',
  email_invalid: 'Please enter a valid email address.',
  phone_too_long: 'Please enter a shorter phone number.',
  subject_too_long: 'That subject line is too long.',
  message_too_long: 'Please shorten your message (4000 characters max).',
  party_size_invalid: 'Number of travellers must be between 1 and 50.',
  rate_limited: 'Too many requests just now — please try again in a few minutes.',
}

export async function submitInquiry(input: InquiryInput): Promise<{ reference?: string; error?: string }> {
  if (!supabase) return { error: 'Booking requests need the backend configured.' }
  const { data, error } = await supabase.rpc('submit_inquiry', {
    p_name: input.name,
    p_email: input.email,
    p_consent: input.consent,
    p_subject_kind: input.subjectKind ?? 'general',
    p_subject_slug: input.subjectSlug ?? null,
    p_subject_label: input.subjectLabel ?? null,
    p_provider_id: input.providerId ?? null,
    p_phone: input.phone ?? null,
    p_travel_date: input.travelDate ?? null,
    p_party_size: input.partySize ?? null,
    p_message: input.message ?? null,
  })
  if (error) {
    const key = (error.message ?? '').trim()
    return { error: MESSAGES[key] ?? 'Something went wrong — please try again.' }
  }
  const row = Array.isArray(data) ? data[0] : data
  return { reference: row?.reference as string | undefined }
}
