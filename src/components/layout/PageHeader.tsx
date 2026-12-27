import type { ReactNode } from 'react'
import Picture from '@/components/Picture'

type PageHeaderProps = {
  eyebrow: ReactNode
  title: ReactNode
  subtitle?: ReactNode
  image?: string
  position?: string
}

/** Photo introductions for discovery pages, compact white headings for tools and policies. */
export function PageHeader({ eyebrow, title, subtitle, image, position }: PageHeaderProps) {
  return (
    <header className="summit-heading" data-photo={!!image}>
      {image && <Picture src={image} alt="" loading="eager" style={{ objectPosition: position }} />}
      <div className="container-px">
        <p className="summit-label">{eyebrow}</p>
        <h1>{title}</h1>
        {subtitle && <p className="summit-summary">{subtitle}</p>}
      </div>
    </header>
  )
}
