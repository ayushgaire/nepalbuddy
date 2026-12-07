import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/context/AuthContext'

const STORAGE_KEY = 'nepalbuddy:wishlist'
const KIND = 'destination'

function readStored(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed.filter((s): s is string => typeof s === 'string') : []
  } catch {
    return []
  }
}

interface WishlistContextValue {
  saved: string[]
  isSaved: (slug: string) => boolean
  toggle: (slug: string) => void
  clear: () => void
}

const WishlistContext = createContext<WishlistContextValue | null>(null)

/**
 * Saved destinations work for guests (localStorage) and sync to the account
 * (saved_items) once signed in. On sign-in, any local picks are merged up to
 * the account so nothing is lost, and the account becomes the source of truth.
 */
export function WishlistProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  const [saved, setSaved] = useState<string[]>(readStored)
  const userId = user?.id ?? null
  const syncedFor = useRef<string | null>(null)

  // Guests persist to localStorage; signed-in users rely on the account.
  useEffect(() => {
    if (userId) return
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(saved))
    } catch {
      /* ignore */
    }
  }, [saved, userId])

  // On sign-in: merge local picks into the account, then load the account list.
  useEffect(() => {
    if (!supabase || !userId) {
      syncedFor.current = null
      return
    }
    if (syncedFor.current === userId) return
    syncedFor.current = userId
    let cancelled = false
    ;(async () => {
      const local = readStored()
      const { data } = await supabase!
        .from('saved_items')
        .select('slug')
        .eq('kind', KIND)
      const remote = (data ?? []).map((r: { slug: string }) => r.slug)
      const toInsert = local.filter((s) => !remote.includes(s))
      if (toInsert.length) {
        await supabase!
          .from('saved_items')
          .insert(toInsert.map((slug) => ({ user_id: userId, kind: KIND, slug })))
      }
      if (cancelled) return
      setSaved(Array.from(new Set([...remote, ...local])))
      try {
        localStorage.removeItem(STORAGE_KEY)
      } catch {
        /* ignore */
      }
    })()
    return () => {
      cancelled = true
    }
  }, [userId])

  // Keep other guest tabs in sync.
  useEffect(() => {
    if (userId) return
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) setSaved(readStored())
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [userId])

  const isSaved = (slug: string) => saved.includes(slug)

  const toggle = (slug: string) => {
    setSaved((prev) => {
      const has = prev.includes(slug)
      if (supabase && userId) {
        if (has) {
          void supabase.from('saved_items').delete().eq('kind', KIND).eq('slug', slug)
        } else {
          void supabase.from('saved_items').insert({ user_id: userId, kind: KIND, slug })
        }
      }
      return has ? prev.filter((s) => s !== slug) : [...prev, slug]
    })
  }

  const clear = () => {
    if (supabase && userId) void supabase.from('saved_items').delete().eq('kind', KIND)
    setSaved([])
  }

  return (
    <WishlistContext.Provider value={{ saved, isSaved, toggle, clear }}>{children}</WishlistContext.Provider>
  )
}

export function useWishlist() {
  const ctx = useContext(WishlistContext)
  if (!ctx) throw new Error('useWishlist must be used within WishlistProvider')
  return ctx
}
