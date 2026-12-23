import Seo from '@/components/Seo'
import { Link } from 'react-router-dom'
import { Compass } from 'lucide-react'

export default function NotFoundPage() {
  return (
    <div className="container-px flex min-h-[70vh] flex-col items-center justify-center pt-16 text-center">
      <Seo title="Page not found" noindex />
      <span className="grid h-16 w-16 place-items-center rounded-full bg-brand-500/10 text-brand-500">
        <Compass size={30} />
      </span>
      <h1 className="font-display mt-6 text-5xl font-bold text-ink-900">404</h1>
      <p className="mt-2 max-w-sm text-ink-500">
        This trail doesn't appear on our map. Let's get you back to somewhere scenic.
      </p>
      <div className="mt-6 flex gap-3">
        <Link to="/" className="btn-primary">
          Back home
        </Link>
        <Link to="/explore" className="btn-outline">
          Explore Nepal
        </Link>
      </div>
    </div>
  )
}
