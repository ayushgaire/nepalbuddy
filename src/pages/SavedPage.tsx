import Seo from '@/components/Seo'
import { Link } from 'react-router-dom'
import { Heart, Route, Trash2 } from 'lucide-react'
import { useWishlist } from '@/context/WishlistContext'
import { getDestination } from '@/data/destinations'
import DestinationCard from '@/components/DestinationCard'
import EmptyState from '@/components/EmptyState'
import Reveal from '@/components/Reveal'

export default function SavedPage() {
  const { saved, clear } = useWishlist()
  const items = saved.map(getDestination).filter(Boolean)

  return (
    <div className="pt-16">
      <Seo title="Saved places" noindex />
      <div className="border-b border-ink-900/[0.07] bg-white">
        <div className="container-px flex flex-wrap items-end justify-between gap-4 py-10">
          <div>
            <p className="eyebrow mb-2">Your shortlist</p>
            <h1 className="font-display text-3xl font-bold text-ink-900 sm:text-4xl">Saved destinations</h1>
            <p className="mt-2 text-ink-500">{items.length} saved — tap the heart on any destination to add it.</p>
          </div>
          {items.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {/* Saved places feed the planner: "My trip" offers to add them. */}
              <Link to="/plan" className="btn-primary text-sm">
                <Route size={15} /> Plan a trip with these
              </Link>
              <button onClick={clear} className="btn-outline text-sm">
                <Trash2 size={15} /> Clear all
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="container-px py-10">
        {items.length === 0 ? (
          <EmptyState
            icon={Heart}
            title="No saved destinations yet"
            description="Browse the trails, temples and parks of Nepal and tap the heart to build your shortlist."
            ctaTo="/explore"
            ctaLabel="Start exploring"
          />
        ) : (
          <Reveal className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {items.map((d) => (
              <DestinationCard key={d!.slug} dest={d!} />
            ))}
          </Reveal>
        )}
      </div>
    </div>
  )
}
