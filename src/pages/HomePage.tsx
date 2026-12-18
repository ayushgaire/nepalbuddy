import { Link } from 'react-router-dom'
import { ArrowRight, Compass, FileText, PlaneLanding, Wallet } from 'lucide-react'
import AskNepalHero from '@/components/home/AskNepalHero'
import NepalRightNow from '@/components/home/NepalRightNow'
import NepalHappeningNow from '@/components/home/NepalHappeningNow'
import StarterTrips from '@/components/home/StarterTrips'
import Seo from '@/components/Seo'

const guides = [
  { title: 'First day in Nepal', to: '/arrival', icon: PlaneLanding },
  { title: 'What things cost', to: '/prices', icon: Wallet },
  { title: 'Permits & safety', to: '/permits', icon: FileText },
]

export default function HomePage() {
  return (
    <div className="bg-paper text-ink">
      <Seo path="/" />
      <AskNepalHero />
      <section id="starter-trips" aria-labelledby="starter-title" className="container-px scroll-mt-24 pb-10 pt-5 sm:pb-16">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <h2 id="starter-title" className="font-display text-3xl font-bold sm:text-4xl">Start with a trip</h2>
          <Link to="/explore?cat=Treks" className="inline-flex items-center gap-2 text-sm font-bold hover:text-brand-600">
            <Compass size={17} /> Find a trek
          </Link>
        </div>
        <StarterTrips />
      </section>
      <NepalRightNow />
      <div className="bg-surface pt-8 sm:pt-10">
        <NepalHappeningNow />
      </div>
      <section className="container-px space-y-5 pt-10 sm:pt-14" aria-labelledby="guides-title">
        <h2 id="guides-title" className="font-display text-3xl font-bold sm:text-4xl">Before you go</h2>
        <div className="grid gap-3 sm:grid-cols-3">
          {guides.map(({ title, to, icon: Icon }) => (
            <Link key={to} to={to} className="flex items-center gap-3 rounded-token-lg border border-line bg-surface p-4 font-bold hover:border-brand-500">
              <Icon size={20} className="shrink-0 text-brand-600" />
              <span className="flex-1">{title}</span>
              <ArrowRight size={16} className="shrink-0" />
            </Link>
          ))}
        </div>
        <div id="experiences" className="scroll-mt-24">
          <Link to="/activities" className="inline-flex items-center gap-2 py-2 text-sm font-bold hover:text-brand-600">
            Browse local activities <ArrowRight size={16} />
          </Link>
        </div>
      </section>
    </div>
  )
}
