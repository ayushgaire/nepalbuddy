import { useState } from 'react'
import { cn } from '@/lib/utils'

interface SmartImageProps {
  src: string
  alt: string
  /** CSS gradient shown behind the image and as a fallback if it fails to load. */
  gradient?: string
  className?: string
  imgClassName?: string
  eager?: boolean
}

/**
 * An image that always has a pleasant backdrop: a themed gradient renders
 * immediately (and stays if the network photo fails), while the photo fades in
 * on top once loaded. Keeps the UI looking intentional offline.
 */
export default function SmartImage({ src, alt, gradient, className, imgClassName, eager }: SmartImageProps) {
  const [loaded, setLoaded] = useState(false)
  const [failed, setFailed] = useState(false)

  return (
    <div
      className={cn('relative overflow-hidden bg-ink-200', className)}
      style={gradient ? { backgroundImage: gradient } : undefined}
    >
      {!failed && (
        <img
          src={src}
          alt={alt}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
          className={cn(
            'h-full w-full object-cover transition-opacity duration-700',
            loaded ? 'opacity-100' : 'opacity-0',
            imgClassName,
          )}
        />
      )}
    </div>
  )
}
