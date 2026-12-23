import { useState, type ImgHTMLAttributes } from 'react'
import { Mountain } from 'lucide-react'
import { cn } from '@/lib/utils'

interface SmartImageProps {
  src: string
  alt: string
  /** CSS gradient shown behind the image and as a fallback if it fails to load. */
  gradient?: string
  className?: string
  imgClassName?: string
  eager?: boolean
  /** How wide the image shows, for the browser's choice of file. */
  sizes?: string
}

/* Every local photo also comes in a 720 px copy under /images/sm/, so phones and
   small cards don't download the full 1600 px file. */
function responsive(src: string, eager?: boolean, sizes?: string) {
  const m = /^\/images\/([a-z0-9-]+)\.jpg$/.exec(src)
  if (!m) return {}
  return {
    srcSet: `/images/sm/${m[1]}.jpg 720w, ${src} 1600w`,
    sizes: sizes ?? (eager ? '100vw' : '(max-width: 640px) 60vw, 34vw'),
  }
}

export default function SmartImage(props: SmartImageProps) {
  return <PlaceImage key={props.src} {...props} />
}

function PlaceImage({ src, alt, gradient, className, imgClassName, eager, sizes }: SmartImageProps) {
  const [failed, setFailed] = useState(false)
  const showImage = src && !failed
  // Only impose `relative` when the caller hasn't set its own positioning.
  // Forcing `relative` here (clsx does not merge) overrode an `absolute`
  // hero/background and pushed the image off to one side.
  const positioned = /(^|\s)(absolute|fixed|sticky)(\s|$)/.test(className ?? '')

  return (
    <div
      className={cn(!positioned && 'relative', 'overflow-hidden bg-ink-200', className)}
      style={gradient ? { backgroundImage: gradient } : undefined}
    >
      {showImage ? (
        <img
          src={src}
          {...responsive(src, eager, sizes)}
          alt={alt}
          loading={eager ? 'eager' : 'lazy'}
          // React 18 doesn't recognise the camelCase `fetchPriority` prop (it's
          // React 19+), so it warns and drops it. Emit the plain lowercase
          // `fetchpriority` attribute, which React 18 passes through to the DOM.
          {...(eager ? ({ fetchpriority: 'high' } as ImgHTMLAttributes<HTMLImageElement>) : {})}
          decoding="async"
          onError={() => setFailed(true)}
          className={cn('h-full w-full object-cover', imgClassName)}
        />
      ) : (
        <span className="flex h-full flex-col items-center justify-center gap-1 bg-ink/75 px-2 text-center text-xs font-semibold text-white">
          <Mountain size={19} aria-hidden />
          {alt && <span className="line-clamp-2">{alt}</span>}
        </span>
      )}
    </div>
  )
}
