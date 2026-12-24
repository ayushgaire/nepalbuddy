import { Component, type ErrorInfo, type ReactNode } from 'react'

/**
 * A render error boundary that is aware of code-split chunk failures.
 *
 * Why this exists: every route — and the home page's deferred finder/map — is
 * loaded as a lazy chunk. When a chunk fails to download (a flaky connection, or
 * a stale tab whose HTML points at a hash a new deploy has replaced) React.lazy
 * rejects and throws past <Suspense>. Without a boundary that throw blanks the
 * whole page. This catches it, reloads once for the stale-deploy case, and
 * otherwise shows a graceful, actionable fallback instead of a white screen.
 */

const RELOAD_AT_KEY = 'nb:chunk-reload-at'
// Don't reload again within this window — if a reload didn't fix the chunk, show
// the fallback UI instead of looping. A genuinely later failure (a new deploy
// minutes on) is outside the window, so a fresh reload is still allowed.
const RELOAD_COOLDOWN_MS = 10_000

/** Chunk / dynamic-import load failures, across browsers. */
function isChunkLoadError(error: unknown): boolean {
  const text = error instanceof Error ? `${error.name} ${error.message}` : String(error)
  return /ChunkLoadError|Failed to fetch dynamically imported module|error loading dynamically imported module|Importing a module script failed|dynamically imported module/i.test(
    text,
  )
}

interface ErrorBoundaryProps {
  children: ReactNode
  /** Rendered when an error is caught (and we are not auto-reloading). */
  fallback: (reset: () => void) => ReactNode
  /** Reload once when a code chunk fails to load (stale deploy). Default true. */
  reloadOnChunkError?: boolean
}

interface ErrorBoundaryState {
  error: Error | null
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { error: null }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error }
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    if ((this.props.reloadOnChunkError ?? true) && isChunkLoadError(error)) {
      try {
        const last = Number(window.sessionStorage.getItem(RELOAD_AT_KEY) || 0)
        if (Date.now() - last > RELOAD_COOLDOWN_MS) {
          window.sessionStorage.setItem(RELOAD_AT_KEY, String(Date.now()))
          window.location.reload()
          return
        }
      } catch {
        // sessionStorage can throw (private mode): fall through to the fallback UI.
      }
    }
    if (import.meta.env.DEV) {
      // eslint-disable-next-line no-console
      console.error('ErrorBoundary caught', error, info.componentStack)
    }
  }

  reset = (): void => {
    this.setState({ error: null })
  }

  render(): ReactNode {
    if (this.state.error) return this.props.fallback(this.reset)
    return this.props.children
  }
}
