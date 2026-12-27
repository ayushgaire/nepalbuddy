import { Heart } from 'lucide-react'
import { useWishlist } from '@/context/WishlistContext'
import { cn } from '@/lib/utils'

export default function WishlistButton({
  slug,
  className,
  size = 18,
}: {
  slug: string
  className?: string
  size?: number
}) {
  const { isSaved, toggle } = useWishlist()
  const saved = isSaved(slug)

  return (
    <button
      type="button"
      aria-pressed={saved}
      aria-label={saved ? 'Remove from wishlist' : 'Add to wishlist'}
      title={saved ? 'Saved' : 'Add to wishlist'}
      onClick={(e) => {
        e.preventDefault()
        e.stopPropagation()
        toggle(slug)
      }}
      className={cn(
        'grid place-items-center rounded-full bg-white/90 text-ink-700 shadow-sm backdrop-blur transition-colors hover:bg-white',
        saved && 'text-brand-500',
        className,
      )}
    >
      <Heart size={size} className={cn('transition', saved && 'fill-brand-500')} />
    </button>
  )
}
