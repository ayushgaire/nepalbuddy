import AskNepalHero from '@/components/home/AskNepalHero'
import RightNow from '@/components/home/RightNow'
import WhatToDoToday from '@/components/home/today/WhatToDoToday'
import AltitudeSlice from '@/components/home/AltitudeSlice'
import Toolkit from '@/components/home/Toolkit'
import Seo from '@/components/Seo'

/* Home is a travel desk, not a magazine: find a route in three taps, see
   Nepal right now, plan today, check how high you are going, then every
   other tool one tap away. Each topic lives on its own page; nothing here
   repeats a page the menu already opens. */
export default function HomePage() {
  return (
    <div className="bg-paper text-ink">
      <Seo path="/" />
      <AskNepalHero />
      <RightNow />
      <WhatToDoToday />
      <AltitudeSlice />
      <Toolkit />
    </div>
  )
}
