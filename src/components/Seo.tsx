import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

/**
 * Per-route <head> management for an SPA (no SSR). Sets the document title,
 * description, canonical and social tags imperatively on navigation. Drop one
 * <Seo /> into a page; it renders nothing. Values fall back to the site
 * defaults that index.html ships with.
 */

const SITE = 'https://nepalbuddy.com'
const DEFAULT_TITLE = 'NepalBuddy: Your Nepal trip, guided from landing to leaving'
const DEFAULT_DESC =
  'Treks, hikes, safaris, temples, hotels, permits and route intel for Nepal — in one place.'
const DEFAULT_IMAGE = `${SITE}/images/everest.jpg`

interface SeoProps {
  /** Page title; " · NepalBuddy" is appended. Omit for the site default. */
  title?: string
  description?: string
  /** Absolute URL or site-relative path to a preview image. */
  image?: string
  /** Canonical path override; defaults to the current pathname. */
  path?: string
  /** og:type — use 'article' for content pages like destinations. Default 'website'. */
  type?: 'website' | 'article'
  /** Alt text describing the social preview image. */
  imageAlt?: string
  /** JSON-LD structured data for this route (object or array), swapped on navigation. */
  jsonLd?: Record<string, unknown> | Record<string, unknown>[]
  /** Keep this route out of search results (private / thin utility pages). */
  noindex?: boolean
}

function upsertMeta(attr: 'name' | 'property', key: string, content: string) {
  const selector = `meta[${attr}="${key}"]`
  let el = document.head.querySelector<HTMLMetaElement>(selector)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, key)
    document.head.appendChild(el)
  }
  el.setAttribute('content', content)
}

function upsertLink(rel: string, href: string) {
  let el = document.head.querySelector<HTMLLinkElement>(`link[rel="${rel}"]`)
  if (!el) {
    el = document.createElement('link')
    el.setAttribute('rel', rel)
    document.head.appendChild(el)
  }
  el.setAttribute('href', href)
}

export default function Seo({ title, description, image, path, type = 'website', imageAlt, jsonLd, noindex }: SeoProps) {
  const location = useLocation()
  const fullTitle = title ? `${title} · NepalBuddy` : DEFAULT_TITLE
  const desc = description ?? DEFAULT_DESC
  const url = `${SITE}${path ?? location.pathname}`
  const img = image ? (image.startsWith('http') ? image : `${SITE}${image}`) : DEFAULT_IMAGE
  const ld = jsonLd ? JSON.stringify(jsonLd) : null

  useEffect(() => {
    document.title = fullTitle
    upsertMeta('name', 'description', desc)
    upsertLink('canonical', url)
    upsertMeta('property', 'og:type', type)
    upsertMeta('property', 'og:title', fullTitle)
    upsertMeta('property', 'og:description', desc)
    upsertMeta('property', 'og:url', url)
    upsertMeta('property', 'og:image', img)
    upsertMeta('name', 'twitter:title', fullTitle)
    upsertMeta('name', 'twitter:description', desc)
    upsertMeta('name', 'twitter:image', img)
    if (imageAlt) {
      upsertMeta('property', 'og:image:alt', imageAlt)
      upsertMeta('name', 'twitter:image:alt', imageAlt)
    }

    // Per-route JSON-LD, kept separate from the static site-wide block in index.html.
    const existing = document.head.querySelector<HTMLScriptElement>('script[data-route-jsonld]')
    if (ld) {
      const el = existing ?? document.createElement('script')
      el.setAttribute('type', 'application/ld+json')
      el.setAttribute('data-route-jsonld', '')
      el.textContent = ld
      if (!existing) document.head.appendChild(el)
    } else if (existing) {
      existing.remove()
    }

    const robots = document.head.querySelector('meta[name="robots"]')
    if (noindex) {
      upsertMeta('name', 'robots', 'noindex, nofollow')
    } else if (robots) {
      robots.remove()
    }
  }, [fullTitle, desc, url, img, type, imageAlt, ld, noindex])

  return null
}
