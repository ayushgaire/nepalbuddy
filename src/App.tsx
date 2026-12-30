import { BookingListingsProvider } from '@/context/BookingListings'
import { lazy, Suspense } from 'react'
import { Routes, Route, Navigate, useLocation, useParams, useSearchParams } from 'react-router-dom'
import { AuthProvider } from '@/context/AuthContext'
import { WishlistProvider } from '@/context/WishlistContext'
import Layout from '@/components/layout/Layout'
import { ErrorBoundary } from '@/components/ErrorBoundary'

// HomePage stays in the main bundle — it's the most common entry and the LCP
// page, so we don't want a chunk round-trip before first paint. Everything else
// is split per route, which also pulls the heavy map pages (leaflet) out of the
// initial download.
import HomePage from '@/pages/HomePage'

const HomePreview = import.meta.env.DEV ? lazy(() => import('@/pages/previews/HomePreview')) : null
const ExplorePage = lazy(() => import('@/pages/ExplorePage'))
const JourneysPage = lazy(() => import('@/pages/JourneysPage'))
const JourneyPage = lazy(() => import('@/pages/JourneyPage'))
const EventsPage = lazy(() => import('@/pages/EventsPage'))
const GettingAroundPage = lazy(() => import('@/pages/GettingAroundPage'))
const WhenToGoPage = lazy(() => import('@/pages/WhenToGoPage'))
const DestinationDetailPage = lazy(() => import('@/pages/DestinationDetailPage'))
const AgenciesPage = lazy(() => import('@/pages/AgenciesPage'))
const HotelsPage = lazy(() => import('@/pages/HotelsPage'))
const ActivitiesPage = lazy(() => import('@/pages/ActivitiesPage'))
const ExperiencesPage = lazy(() => import('@/pages/ExperiencesPage'))
const ExperienceDetailPage = lazy(() => import('@/pages/ExperienceDetailPage'))
const PermitsPage = lazy(() => import('@/pages/PermitsPage'))
const TravelGuidePage = lazy(() => import('@/pages/TravelGuidePage'))
const PlanPage = lazy(() => import('@/pages/PlanPage'))
const ReadinessPage = lazy(() => import('@/pages/ReadinessPage'))
const TripsPage = lazy(() => import('@/pages/TripsPage'))
const TripBuilderPage = lazy(() => import('@/pages/TripBuilderPage'))
const SharedTripPage = lazy(() => import('@/pages/SharedTripPage'))
const AccountPage = lazy(() => import('@/pages/AccountPage'))
const AdminPage = lazy(() => import('@/pages/admin/AdminPage'))
const BusinessPage = lazy(() => import('@/pages/business/BusinessPage'))
const PrivacyPage = lazy(() => import('@/pages/PrivacyPage'))
const AboutPage = lazy(() => import('@/pages/AboutPage'))
const TermsPage = lazy(() => import('@/pages/TermsPage'))
const AccessibilityPage = lazy(() => import('@/pages/AccessibilityPage'))
const DataSourcesPage = lazy(() => import('@/pages/DataSourcesPage'))
const LoginPage = lazy(() => import('@/pages/auth/LoginPage'))
const RegisterPage = lazy(() => import('@/pages/auth/RegisterPage'))
const ForgotPasswordPage = lazy(() => import('@/pages/auth/ForgotPasswordPage'))
const ResetPasswordPage = lazy(() => import('@/pages/auth/ResetPasswordPage'))
const NotFoundPage = lazy(() => import('@/pages/NotFoundPage'))
const ConditionsPage = lazy(() => import('@/pages/ConditionsPage'))
const CulturePage = lazy(() => import('@/pages/CulturePage'))
const TravelSmartPage = lazy(() => import('@/pages/TravelSmartPage'))
const TrekPlannerPage = lazy(() => import('@/pages/TrekPlannerPage'))
const ProviderBookingPage = lazy(() => import('@/pages/ProviderBookingPage'))

/* The old /search page is now Ask Nepal on the home page: one search box. */
function SearchRedirect() {
  const [params] = useSearchParams()
  const q = params.get('q')?.trim()
  return <Navigate to={`/?ask=${encodeURIComponent(q || '1')}`} replace />
}

/* /places/pokhara is the same page as /destinations/pokhara. */
function PlaceRedirect() {
  const { slug = '' } = useParams()
  const { search, hash } = useLocation()
  return <Navigate to={`/destinations/${encodeURIComponent(slug)}${search}${hash}`} replace />
}

function RouteFallback() {
  return (
    <div className="grid min-h-[60vh] place-items-center text-sm text-ink-400" aria-busy="true">
      Loading…
    </div>
  )
}

/** Shown when a page fails to load (e.g. a dropped connection mid-navigation). */
function RouteError(reset: () => void) {
  return (
    <div className="container-px grid min-h-[60vh] place-items-center text-center">
      <div className="max-w-sm">
        <h1 className="h-luxe text-2xl text-ink-900">This page didn’t load</h1>
        <p className="mt-2 text-sm text-muted">
          The connection may have dropped. Check your network and try again.
        </p>
        <div className="mt-5 flex justify-center gap-2">
          <button
            type="button"
            onClick={reset}
            className="inline-flex min-h-10 items-center rounded-full bg-brand-500 px-5 text-sm font-semibold text-white transition hover:bg-brand-700"
          >
            Try again
          </button>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="inline-flex min-h-10 items-center rounded-full border border-line px-5 text-sm font-semibold text-ink-900 transition hover:bg-canvas"
          >
            Reload
          </button>
        </div>
      </div>
    </div>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <WishlistProvider>
        <BookingListingsProvider>
          <ErrorBoundary fallback={RouteError}>
          <Suspense fallback={<RouteFallback />}>
            <Routes>
              {HomePreview && <Route path="/preview/:design" element={<HomePreview />} />}
              <Route element={<Layout />}>
                <Route path="/" element={<HomePage />} />
                <Route path="/journeys" element={<JourneysPage />} />
                <Route path="/journeys/:id" element={<JourneyPage />} />
                <Route path="/events" element={<EventsPage />} />
                <Route path="/getting-around" element={<GettingAroundPage />} />
                <Route path="/when-to-go" element={<WhenToGoPage />} />
                <Route path="/explore" element={<ExplorePage />} />
                <Route path="/destinations/:slug" element={<DestinationDetailPage />} />
                <Route path="/places/:slug" element={<PlaceRedirect />} />
                <Route path="/agencies" element={<AgenciesPage />} />
                <Route path="/hotels" element={<HotelsPage />} />
                <Route path="/activities" element={<ActivitiesPage />} />
                <Route path="/experiences" element={<ExperiencesPage />} />
                <Route path="/experiences/:id" element={<ExperienceDetailPage />} />
                <Route path="/book/:kind/:slug" element={<ProviderBookingPage />} />
                <Route path="/permits" element={<PermitsPage />} />
                <Route path="/arrival" element={<TravelGuidePage mode="arrival" />} />
                <Route path="/prices" element={<TravelGuidePage mode="prices" />} />
                <Route path="/search" element={<SearchRedirect />} />
                <Route path="/saved" element={<Navigate to="/plan#saved" replace />} />
                {/* Guessable singular section paths (the primary-nav labels) don't
                    live here — they map to the pages below. Redirect so a typed or
                    shared /destinations, /tours, /stays, /flights never 404s. The
                    production 301s also live in vercel.json; these keep dev and
                    preview in step. */}
                <Route path="/destinations" element={<Navigate to="/explore" replace />} />
                <Route path="/tours" element={<Navigate to="/journeys" replace />} />
                <Route path="/stays" element={<Navigate to="/hotels" replace />} />
                <Route path="/flights" element={<Navigate to="/getting-around" replace />} />
                <Route path="/plan" element={<PlanPage />} />
                <Route path="/readiness" element={<ReadinessPage />} />
                <Route path="/trek-planner" element={<TrekPlannerPage />} />
                <Route path="/trips" element={<TripsPage />} />
                <Route path="/trips/:id" element={<TripBuilderPage />} />
                <Route path="/trip/:token" element={<SharedTripPage />} />
                <Route path="/account" element={<AccountPage />} />
                <Route path="/business" element={<BusinessPage />} />
                <Route path="/admin" element={<AdminPage />} />
                <Route path="/conditions" element={<ConditionsPage />} />
                <Route path="/culture" element={<CulturePage />} />
                <Route path="/travel-smart" element={<TravelSmartPage />} />
                <Route path="/privacy" element={<PrivacyPage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/terms" element={<TermsPage />} />
                <Route path="/accessibility" element={<AccessibilityPage />} />
                <Route path="/data-sources" element={<DataSourcesPage />} />
                <Route path="*" element={<NotFoundPage />} />
              </Route>
              <Route element={<Layout auth />}>
                <Route path="/auth/login" element={<LoginPage />} />
                <Route path="/auth/register" element={<RegisterPage />} />
                <Route path="/auth/forgot" element={<ForgotPasswordPage />} />
                <Route path="/auth/reset" element={<ResetPasswordPage />} />
              </Route>
            </Routes>
          </Suspense>
          </ErrorBoundary>
        </BookingListingsProvider>
      </WishlistProvider>
    </AuthProvider>
  )
}
