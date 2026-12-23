import AskNepalHero from '@/components/home/AskNepalHero'
import RightNow from '@/components/home/RightNow'
import PlanSteps from '@/components/home/PlanSteps'
import MountainView from '@/components/home/MountainView'
import Seo from '@/components/Seo'

/* Home is a travel desk, not a magazine: find a route in three taps, see
   Nepal right now, then the whole trip in four steps (journey, getting there,
   stays, getting ready), and where the mountains should show at sunrise. Each topic lives on its own
   page; nothing here repeats a page the menu already opens. */
export default function HomePage() {
  return (
    <div className="bg-paper text-ink">
      <Seo path="/" />
      <AskNepalHero />
      <RightNow />
      <PlanSteps />
      <MountainView />
    </div>
  )
}
