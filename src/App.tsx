import { Routes, Route } from 'react-router-dom'
import { AuthProvider } from '@/context/AuthContext'
import { WishlistProvider } from '@/context/WishlistContext'
import Layout from '@/components/layout/Layout'
import LoadingSplash from '@/components/LoadingSplash'

import HomePage from '@/pages/HomePage'
import ExplorePage from '@/pages/ExplorePage'
import DestinationDetailPage from '@/pages/DestinationDetailPage'
import AgenciesPage from '@/pages/AgenciesPage'
import HotelsPage from '@/pages/HotelsPage'
import ActivitiesPage from '@/pages/ActivitiesPage'
import PermitsPage from '@/pages/PermitsPage'
import SearchPage from '@/pages/SearchPage'
import SavedPage from '@/pages/SavedPage'
import PlanPage from '@/pages/PlanPage'
import TripsPage from '@/pages/TripsPage'
import TripBuilderPage from '@/pages/TripBuilderPage'
import SharedTripPage from '@/pages/SharedTripPage'
import AccountPage from '@/pages/AccountPage'
import AdminPage from '@/pages/admin/AdminPage'
import PrivacyPage from '@/pages/PrivacyPage'
import LoginPage from '@/pages/auth/LoginPage'
import RegisterPage from '@/pages/auth/RegisterPage'
import ForgotPasswordPage from '@/pages/auth/ForgotPasswordPage'
import ResetPasswordPage from '@/pages/auth/ResetPasswordPage'
import NotFoundPage from '@/pages/NotFoundPage'
import ConceptsPage from '@/pages/ConceptsPage'
import ConditionsPage from '@/pages/ConditionsPage'

export default function App() {
  return (
    <AuthProvider>
      <WishlistProvider>
        <LoadingSplash />
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/explore" element={<ExplorePage />} />
            <Route path="/destinations/:slug" element={<DestinationDetailPage />} />
            <Route path="/agencies" element={<AgenciesPage />} />
            <Route path="/hotels" element={<HotelsPage />} />
            <Route path="/activities" element={<ActivitiesPage />} />
            <Route path="/permits" element={<PermitsPage />} />
            <Route path="/search" element={<SearchPage />} />
            <Route path="/saved" element={<SavedPage />} />
            <Route path="/plan" element={<PlanPage />} />
            <Route path="/trips" element={<TripsPage />} />
            <Route path="/trips/:id" element={<TripBuilderPage />} />
            <Route path="/trip/:token" element={<SharedTripPage />} />
            <Route path="/account" element={<AccountPage />} />
            <Route path="/admin" element={<AdminPage />} />
            <Route path="/conditions" element={<ConditionsPage />} />
            <Route path="/privacy" element={<PrivacyPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
          <Route path="/auth/login" element={<LoginPage />} />
          <Route path="/auth/register" element={<RegisterPage />} />
          <Route path="/auth/forgot" element={<ForgotPasswordPage />} />
          <Route path="/auth/reset" element={<ResetPasswordPage />} />
          <Route path="/concepts" element={<ConceptsPage />} />
        </Routes>
      </WishlistProvider>
    </AuthProvider>
  )
}
