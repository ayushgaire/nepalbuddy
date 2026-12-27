import { Link } from 'react-router-dom'
import { ArrowUpRight, Circle, Route } from 'lucide-react'
import { journeys } from '@/lib/journeys'
import { destinations } from '@/data/destinations'
import { interests } from './collection'

export default function About({ plan }: { plan: (theme?: string) => void }) {
  return (
    <section className="np-about">
      <div className="np-intro">
        <span className="np-tag">About NepalBuddy</span>
        <h2>
          Start with a sunrise in the mountains, a boat on Phewa Lake or a walk through a temple square. We’ll
          help you plan the days in between.
        </h2>
      </div>
      <div className="np-panels">
        <article>
          <Route size={32} />
          <p>
            Set your own pace. Pick a route, add the places you want to see and move stops around until the
            trip feels like yours.
          </p>
          <button onClick={() => plan()}>
            Build a custom trip <ArrowUpRight size={18} />
          </button>
        </article>
        <Link to="/journeys/annapurna-base-camp-trek">
          <img loading="lazy" src="/summit/trekker.webp" alt="Trekker facing the Himalayas" />
          <span>
            Made for you <ArrowUpRight size={18} />
          </span>
        </Link>
        <article>
          <strong>{journeys.length}</strong>
          <h3>Ready-made itineraries</h3>
          <p>Pick an interest to find your next trip.</p>
          {Object.entries(interests).map(([id, name]) => {
            const count = journeys.filter((j) => j.theme === id).length
            return (
              <button key={id} onClick={() => plan(id)}>
                {name}
                <span aria-hidden="true">
                  {Array.from({ length: Math.ceil((10 * count) / journeys.length) }, (_, i) => (
                    <Circle key={i} fill="currentColor" size={10} />
                  ))}
                </span>
                {count}
              </button>
            )
          })}
        </article>
      </div>
      <div className="np-stats">
        {[
          [destinations.length, 'Destinations'],
          [destinations.filter((d) => d.category === 'Treks').length, 'Treks'],
          [journeys.length, 'Curated journeys'],
          ['4 Seasons', 'To explore Nepal'],
        ].map(([value, label]) => (
          <p key={label}>
            <strong>{value}</strong>
            {label}
          </p>
        ))}
      </div>
    </section>
  )
}
