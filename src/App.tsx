import { BookingListingsProvider } from '@/context/BookingListings'
import { lazy, Suspense } from 'react'
import { Routes, Route } from 'react-router-dom'
import { AuthProvider } from '@/context/AuthContext'
import { WishlistProvider } from '@/context/WishlistContext'
import Layout from '@/components/layout/Layout'

// HomePage stays in the main bundle — it's the most common entry and the LCP
// page, so we don't want a chunk round-trip before first paint. Everything else
// is split per route, which also pulls the heavy map pages (leaflet) out of the
// initial download.
import HomePage from '@/pages/HomePage'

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
const PermitsPage = lazy(() => import('@/pages/PermitsPage'))
const TravelGuidePage = lazy(() => import('@/pages/TravelGuidePage'))
const SearchPage = lazy(() => import('@/pages/SearchPage'))
const SavedPage = lazy(() => import('@/pages/SavedPage'))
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
// Dev-only: the Phase 1 hero concept comparison lab. Excluded from production builds.
const HeroLab = import.meta.env.DEV ? lazy(() => import('@/pages/dev/HeroLab')) : null

const ProviderBookingPage = lazy(() => import('@/pages/ProviderBookingPage'))

function RouteFallback() {
  return (
    <div className="grid min-h-[60vh] place-items-center text-sm text-ink-400" aria-busy="true">
      Loading…
    </div>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <WishlistProvider>
        <BookingListingsProvider>
          <Suspense fallback={<RouteFallback />}>
            <Routes>
              <Route element={<Layout />}>
                <Route path="/" element={<HomePage />} />
                <Route path="/journeys" element={<JourneysPage />} />
                <Route path="/journeys/:id" element={<JourneyPage />} />
                <Route path="/events" element={<EventsPage />} />
                <Route path="/getting-around" element={<GettingAroundPage />} />
                <Route path="/when-to-go" element={<WhenToGoPage />} />
                <Route path="/explore" element={<ExplorePage />} />
                <Route path="/destinations/:slug" element={<DestinationDetailPage />} />
                <Route path="/agencies" element={<AgenciesPage />} />
                <Route path="/hotels" element={<HotelsPage />} />
                <Route path="/activities" element={<ActivitiesPage />} />
                <Route path="/book/:kind/:slug" element={<ProviderBookingPage />} />
                <Route path="/permits" element={<PermitsPage />} />
                <Route path="/arrival" element={<TravelGuidePage mode="arrival" />} />
                <Route path="/prices" element={<TravelGuidePage mode="prices" />} />
                <Route path="/search" element={<SearchPage />} />
                <Route path="/saved" element={<SavedPage />} />
                <Route path="/plan" element={<PlanPage />} />
                <Route path="/readiness" element={<ReadinessPage />} />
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
              {HeroLab && <Route path="/dev/heroes" element={<HeroLab />} />}
              <Route path="/auth/login" element={<LoginPage />} />
              <Route path="/auth/register" element={<RegisterPage />} />
              <Route path="/auth/forgot" element={<ForgotPasswordPage />} />
              <Route path="/auth/reset" element={<ResetPasswordPage />} />
            </Routes>
          </Suspense>
        </BookingListingsProvider>
      </WishlistProvider>
    </AuthProvider>
  )
}
