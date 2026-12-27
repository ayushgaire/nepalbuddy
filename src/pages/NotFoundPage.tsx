import Seo from '@/components/Seo'
import { Link } from 'react-router-dom'
import Picture from '@/components/Picture'

export default function NotFoundPage() {
  return (
    <div className="container-px flex min-h-[70vh] flex-col items-center justify-center pt-16 text-center">
      <Seo title="Page not found" noindex />
      <Picture src="/images/mascot.png" alt="" className="mb-5 h-36 w-36 object-contain" />
      <h1 className="summit-title">Page <em>not found</em></h1>
      <p className="mt-3 max-w-sm text-muted">This link may have moved or expired.</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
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
