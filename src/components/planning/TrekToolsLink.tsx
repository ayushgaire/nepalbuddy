import { Link } from 'react-router-dom'
import { Route } from 'lucide-react'
import { getTrekPlan, trekPlannerPath } from '@/data/trekPlanning'
import { card, textLink } from '@/components/destination/ui'

const TOOLS = [
  { section: 'permits', label: 'Add up permit fees' },
  { section: 'altitude', label: 'Check altitude pacing' },
  { section: 'budget', label: 'Work out cash' },
] as const

type Section = (typeof TOOLS)[number]['section']

interface TrekToolsLinkProps {
  slug: string
  label?: string
  /** Limit the links to the ones that belong next to the surrounding section. */
  only?: readonly Section[]
  className?: string
}

/** The way from a trek's pages into the planner. Renders nothing elsewhere. */
export default function TrekToolsLink({ slug, label, only, className = '' }: TrekToolsLinkProps) {
  if (!getTrekPlan(slug)) return null
  return (
    <div className={`${card} flex flex-wrap items-center gap-x-6 gap-y-1 p-4 ${className}`}>
      <p className="flex items-center gap-2 font-semibold text-hub-ink">
        <Route size={18} className="shrink-0 text-brand-500" aria-hidden /> {label ? `Plan ${label}` : 'Plan this trek'}
      </p>
      {TOOLS.filter((tool) => !only || only.includes(tool.section)).map((tool) => (
        <Link key={tool.section} to={trekPlannerPath(slug, tool.section)} className={textLink}>
          {tool.label}
        </Link>
      ))}
    </div>
  )
}
