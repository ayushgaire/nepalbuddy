import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

/**
 * When the URL carries a #slug (e.g. a listing suggestion deep-links to
 * /hotels#the-dwarikas), scroll that card into view and flash a brief highlight.
 * Pass render deps so it re-runs once the target element exists in the DOM.
 */
export function useHashHighlight(deps: unknown[] = []) {
  const { hash } = useLocation()
  useEffect(() => {
    if (!hash) return
    const id = decodeURIComponent(hash.slice(1))
    const el = document.getElementById(id)
    if (!el) return
    const raf = requestAnimationFrame(() => {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' })
      el.classList.add('nb-hash-flash')
      window.setTimeout(() => el.classList.remove('nb-hash-flash'), 2000)
    })
    return () => cancelAnimationFrame(raf)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hash, ...deps])
}
