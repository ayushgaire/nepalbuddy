import { useEffect, useRef } from 'react'

/**
 * Translates an element on scroll for a layered-depth parallax effect.
 * Drives the transform imperatively (no re-render per frame) and is a
 * complete no-op when the user prefers reduced motion.
 *
 * Give the target extra size (e.g. scale-110) and an overflow-hidden parent
 * so the moving layer never exposes an edge.
 */
export function useParallax<T extends HTMLElement = HTMLDivElement>(speed = 0.18) {
  const ref = useRef<T>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (typeof window === 'undefined') return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    let raf = 0
    const update = () => {
      raf = 0
      const rect = el.getBoundingClientRect()
      const vh = window.innerHeight || document.documentElement.clientHeight
      const center = rect.top + rect.height / 2
      const offset = (center - vh / 2) * speed
      el.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0)`
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }

    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [speed])

  return ref
}
