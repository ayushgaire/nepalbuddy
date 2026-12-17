import { useEffect } from 'react'

/**
 * Gently auto-advances a horizontal scroller left → right, one card at a time,
 * looping back to the start at the end. Pauses while the pointer or a touch is
 * on it, and does nothing at all when the viewer prefers reduced motion. The
 * scroller stays fully manual-scrollable; this only nudges it when idle.
 *
 * Measures the step from the first child marked `data-slide`, so cards keep a
 * natural, snap-aligned advance regardless of their width.
 */
export function useAutoScroll(
  ref: React.RefObject<HTMLElement | null>,
  { stepMs = 4000, enabled = true }: { stepMs?: number; enabled?: boolean } = {},
): void {
  useEffect(() => {
    const el = ref.current
    if (!el || !enabled) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    let paused = false
    const pause = () => { paused = true }
    const resume = () => { paused = false }
    el.addEventListener('mouseenter', pause)
    el.addEventListener('mouseleave', resume)
    el.addEventListener('touchstart', pause, { passive: true })
    el.addEventListener('touchend', resume, { passive: true })
    el.addEventListener('focusin', pause)
    el.addEventListener('focusout', resume)

    const id = setInterval(() => {
      if (paused) return
      const card = (el.querySelector('[data-slide]') ?? el.firstElementChild) as HTMLElement | null
      const step = card ? card.getBoundingClientRect().width + 16 : el.clientWidth * 0.8
      const atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 8
      el.scrollTo({ left: atEnd ? 0 : el.scrollLeft + step, behavior: 'smooth' })
    }, stepMs)

    return () => {
      clearInterval(id)
      el.removeEventListener('mouseenter', pause)
      el.removeEventListener('mouseleave', resume)
      el.removeEventListener('touchstart', pause)
      el.removeEventListener('touchend', resume)
      el.removeEventListener('focusin', pause)
      el.removeEventListener('focusout', resume)
    }
  }, [ref, stepMs, enabled])
}
