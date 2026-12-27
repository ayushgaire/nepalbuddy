import type { ImgHTMLAttributes, ReactNode } from 'react'
import { useLocation } from 'react-router-dom'
import Picture from '@/components/Picture'
import { sectionFor } from '@/lib/siteMap'
import { sceneFor } from './scenes'
import SectionBar from './SectionBar'

type PageHeaderProps = {
  title: ReactNode
  subtitle?: ReactNode
  nepali?: string
}

export function PageHeader({ title, subtitle, nepali }: PageHeaderProps) {
  const { pathname } = useLocation()
  const scene = sceneFor(pathname)
  const section = sectionFor(pathname)
  return (
    <>
      <header className="summit-heading" data-photo={!!scene}>
        {scene && (
          <Picture
            src={scene.image}
            alt=""
            loading="eager"
            {...({ fetchpriority: 'high' } as ImgHTMLAttributes<HTMLImageElement>)}
            style={{ objectPosition: scene.position }}
          />
        )}
        <div className="container-px">
          {nepali && <p lang="ne" className="mb-2 font-deva text-lg">{nepali}</p>}
          <h1>{title}</h1>
          {subtitle && <p className="summit-summary">{subtitle}</p>}
        </div>
      </header>
      {scene && section && <SectionBar section={section} belowPhoto />}
    </>
  )
}
