import { useEffect, useRef, useState, type ReactNode } from 'react'
import { cn } from '@/lib/utils'

/**
 * Fades + lifts its children into view the first time they enter the viewport.
 *
 * Fail-safe by design: the hidden state is only ever a transient enhancement.
 * If IntersectionObserver is unsupported, the element is already in/above the
 * fold, or the observer never fires (e.g. a backgrounded tab throttles
 * callbacks), the content is shown anyway. Content is never left hidden.
 * Respects prefers-reduced-motion via the .reveal CSS (no-op there).
 */
export default function Reveal({
  children,
  className,
  delay = 0,
  as: Tag = 'div',
}: {
  children: ReactNode
  className?: string
  /** stagger in ms */
  delay?: number
  as?: 'div' | 'section' | 'li' | 'article'
}) {
  const ref = useRef<HTMLElement | null>(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    // No observer support → just show it.
    if (typeof IntersectionObserver === 'undefined') {
      setVisible(true)
      return
    }

    // Already in or above the viewport on mount → reveal immediately.
    if (el.getBoundingClientRect().top < window.innerHeight * 0.95) {
      setVisible(true)
      return
    }

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setVisible(true)
            io.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.12, rootMargin: '0px 0px -8% 0px' },
    )
    io.observe(el)

    // Safety net: never let content stay hidden if callbacks don't arrive.
    const fallback = window.setTimeout(() => setVisible(true), 2500)

    return () => {
      io.disconnect()
      window.clearTimeout(fallback)
    }
  }, [])

  return (
    <Tag
      ref={ref as never}
      className={cn('reveal', visible && 'is-visible', className)}
      style={delay ? { transitionDelay: `${delay}ms` } : undefined}
    >
      {children}
    </Tag>
  )
}
