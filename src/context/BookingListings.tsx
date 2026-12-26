import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { useLocation } from 'react-router-dom'
import { supabase } from '@/lib/supabase'

export type BookingKind = 'hotel' | 'activity' | 'event' | 'agency'

export interface BookingListing {
  kind: BookingKind
  slug: string
  title: string
  provider_name: string
  event_start: string | null
  official_url: string | null
  accepts_requests: boolean
}

const BookingContext = createContext<{ listings: BookingListing[]; loading: boolean }>({ listings: [], loading: true })

export function BookingListingsProvider({ children }: { children: ReactNode }) {
  const [listings, setListings] = useState<BookingListing[]>([])
  const [loading, setLoading] = useState(Boolean(supabase))
  const { pathname } = useLocation()

  useEffect(() => {
    if (!supabase || !/^(\/$|\/(hotels|activities|agencies)$|\/(book|destinations)\/)/.test(pathname)) return
    let active = true
    setLoading(true)
    void Promise.resolve(supabase.rpc('list_booking_listings')).then(
      ({ data, error }) => {
        if (!active) return
        setListings(error ? [] : (data ?? []) as BookingListing[])
        setLoading(false)
      },
      () => {
        if (!active) return
        setListings([])
        setLoading(false)
      },
    )
    return () => { active = false }
  }, [pathname])

  return <BookingContext.Provider value={{ listings, loading }}>{children}</BookingContext.Provider>
}

export function useBookingListings() {
  return useContext(BookingContext)
}

export function formatEventSession(start: string) {
  return new Intl.DateTimeFormat('en', {
    dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Kathmandu',
  }).format(new Date(start)) + ' Nepal time'
}
