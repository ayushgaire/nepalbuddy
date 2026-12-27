import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { supabase, supabaseEnabled } from '@/lib/supabase'

interface AuthUser {
  id: string
  email: string
}

export type AccountType = 'traveler' | 'business'

export interface Profile {
  id: string
  full_name: string | null
  avatar_url: string | null
  role: 'user' | 'admin'
  account_type: AccountType
}

interface Result {
  error?: string
}

interface AuthContextValue {
  user: AuthUser | null
  profile: Profile | null
  loading: boolean
  enabled: boolean
  isAdmin: boolean
  isBusiness: boolean
  signIn: (email: string, password: string) => Promise<Result>
  signUp: (name: string, email: string, password: string, accountType: AccountType, booking?: string) => Promise<Result & { signedIn?: boolean }>
  signOut: () => Promise<void>
  resetPassword: (email: string) => Promise<Result>
  updatePassword: (password: string) => Promise<Result>
  updateProfile: (patch: { full_name?: string }) => Promise<Result>
  deleteAccount: () => Promise<Result>
  refreshProfile: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(true)

  async function loadProfile(userId: string) {
    if (!supabase) return
    const { data, error } = await supabase
      .from('profiles')
      .select('id, full_name, avatar_url, role, account_type')
      .eq('id', userId)
      .maybeSingle()
    if (!error) {
      if (data) setProfile(data as Profile)
      return
    }
    // The account_type column may not exist yet (migration 0009 not applied).
    // Fall back to the stable columns so sign-in never breaks; default the
    // account type to 'traveler' until the migration lands.
    const { data: base } = await supabase
      .from('profiles')
      .select('id, full_name, avatar_url, role')
      .eq('id', userId)
      .maybeSingle()
    if (base) setProfile({ ...(base as Omit<Profile, 'account_type'>), account_type: 'traveler' })
  }

  useEffect(() => {
    if (!supabase) {
      setLoading(false)
      return
    }
    supabase.auth.getSession().then(({ data }) => {
      const s = data.session
      if (s?.user) {
        setUser({ id: s.user.id, email: s.user.email ?? '' })
        void loadProfile(s.user.id)
      }
      setLoading(false)
    })
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => {
      if (session?.user) {
        setUser({ id: session.user.id, email: session.user.email ?? '' })
        void loadProfile(session.user.id)
      } else {
        setUser(null)
        setProfile(null)
      }
    })
    return () => sub.subscription.unsubscribe()
  }, [])

  async function signIn(email: string, password: string) {
    if (!supabase) return { error: 'Sign-in needs Supabase to be configured (see .env.local).' }
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    return { error: error?.message }
  }

  async function signUp(name: string, email: string, password: string, accountType: AccountType, booking = '') {
    if (!supabase) return { error: 'Sign-up needs Supabase to be configured (see .env.local).' }
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        // account_type is read by the handle_new_user DB trigger to set the
        // profile's account type. It is self-declared and never an authz claim.
        data: { name, account_type: accountType },
        emailRedirectTo: `${window.location.origin}${booking || '/auth/login'}`,
      },
    })
    return { error: error?.message, signedIn: !!data.session }
  }

  async function signOut() {
    if (supabase) await supabase.auth.signOut()
    setUser(null)
    setProfile(null)
  }

  async function resetPassword(email: string) {
    if (!supabase) return { error: 'Password reset needs Supabase to be configured.' }
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth/reset`,
    })
    return { error: error?.message }
  }

  async function updatePassword(password: string) {
    if (!supabase) return { error: 'Not available in guest mode.' }
    const { error } = await supabase.auth.updateUser({ password })
    return { error: error?.message }
  }

  async function updateProfile(patch: { full_name?: string }) {
    if (!supabase || !user) return { error: 'Not signed in.' }
    const { error } = await supabase.from('profiles').update(patch).eq('id', user.id)
    if (!error) await loadProfile(user.id)
    return { error: error?.message }
  }

  async function deleteAccount() {
    if (!supabase || !user) return { error: 'Not signed in.' }
    const { error } = await supabase.functions.invoke('delete-account', { method: 'POST' })
    if (error) return { error: error.message }
    await signOut()
    return {}
  }

  async function refreshProfile() {
    if (user) await loadProfile(user.id)
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        loading,
        enabled: supabaseEnabled,
        isAdmin: profile?.role === 'admin',
        isBusiness: profile?.account_type === 'business',
        signIn,
        signUp,
        signOut,
        resetPassword,
        updatePassword,
        updateProfile,
        deleteAccount,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
