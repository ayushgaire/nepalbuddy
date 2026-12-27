import { useRef, useState, type TouchEvent } from 'react'
import Picture from '@/components/Picture'
import { Link } from 'react-router-dom'
import { ArrowLeft, ArrowRight, MapPin } from 'lucide-react'
import { featured, interests } from './collection'

function useCarousel(count: number) {
  const [index, setIndex] = useState(0)
  const start = useRef<{ x: number; y: number }>()
  function move(delta: number) {
    setIndex((value) => (value + delta + count) % count)
  }
  const events = {
    onTouchStart(e: TouchEvent) {
      const t = e.touches[0]
      start.current = { x: t.clientX, y: t.clientY }
    },
    onTouchEnd(e: TouchEvent) {
      if (!start.current) return
      const t = e.changedTouches[0]
      const dx = t.clientX - start.current.x
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(t.clientY - start.current.y)) move(dx > 0 ? -1 : 1)
      start.current = undefined
    },
  }
  return { index, move, events }
}

function Arrow({ direction, move }: { direction: -1 | 1; move: (d: number) => void }) {
  return (
    <button
      className="np-round"
      aria-label={direction === 1 ? 'Next tour' : 'Previous tour'}
      onClick={() => move(direction)}
    >
      {direction === 1 ? <ArrowRight /> : <ArrowLeft />}
    </button>
  )
}

export function Tours({ gallery }: { gallery: boolean }) {
  const { index, move, events } = useCarousel(featured.length)
  const [theme, setTheme] = useState('')
  const choices = featured.filter((j) => !theme || j.theme === theme)
  return (
    <section id="tours" className="np-tours" aria-label="Popular tours">
      <span className="np-tag">Your journey</span>
      <h2>
        Discover{' '}
        <em>
          Our Most <br />
          Popular
        </em>{' '}
        Tours
      </h2>
      {!gallery ? (
        <>
          <div className="np-deck" {...events} aria-roledescription="carousel">
            <p className="sr-only" aria-live="polite">
              {featured[index].title}, {index + 1} of {featured.length}
            </p>
            {featured.map((tour, i) => {
              const n = featured.length
              const position = ((i - index + n + Math.floor(n / 2)) % n) - Math.floor(n / 2)
              const front = position === 0
              return (
                <article
                  key={tour.trip.id}
                  className="np-card"
                  data-slot={position}
                  aria-hidden={Math.abs(position) > 2}
                >
                  <Picture draggable="false" loading="lazy" src={tour.image} alt="" />
                  <div className="np-glass">
                    <div>
                      <h3>{tour.title}</h3>
                      <small>{tour.days} days</small>
                    </div>
                    <p>{tour.description}</p>
                    <span>{interests[tour.theme]}</span>
                    <span>{tour.trip.region.split(' (')[0]}</span>
                    <Link
                      to={'/journeys/' + tour.trip.id}
                      aria-label={'Explore ' + tour.title}
                      tabIndex={front ? 0 : -1}
                    >
                      Explore
                    </Link>
                  </div>
                  {!front && (
                    <button aria-label={'Show ' + tour.title} tabIndex={-1} onClick={() => move(position)} />
                  )}
                </article>
              )
            })}
          </div>
          <div className="np-controls">
            <Arrow direction={-1} move={move} />
            <Link to="/journeys">View More Tours</Link>
            <Arrow direction={1} move={move} />
          </div>
        </>
      ) : (
        <div className="np-gallery">
          <div className="np-tabs">
            {Object.entries({ '': 'All tours', ...interests }).map(([v, name]) => (
              <button key={v} onClick={() => setTheme(v)} aria-pressed={v === theme}>
                {name}
              </button>
            ))}
          </div>
          <div className="np-grid">
            {choices.map((tour) => (
              <Link to={'/journeys/' + tour.trip.id} key={tour.trip.id}>
                <div>
                  <img src={tour.image} loading="lazy" alt="" />
                </div>
                <small>
                  {interests[tour.theme]} · {tour.days} days
                </small>
                <h3>
                  {tour.title} <ArrowRight />
                </h3>
              </Link>
            ))}
          </div>
          <Link to="/journeys" className="np-pill">
            See all journeys <ArrowRight size={18} />
          </Link>
        </div>
      )}
    </section>
  )
}

const slides = [
  {
    tour: featured.find((j) => j.trip.id === 'pokhara-slow')!,
    top: 'Slow days in',
    place: 'Pokhara',
    region: 'Phewa Lake, Gandaki',
  },
  {
    tour: featured.find((j) => j.trip.id === 'annapurna-base-camp-trek')!,
    top: 'On foot in',
    place: 'Annapurna',
    region: 'Annapurna Sanctuary, Gandaki',
  },
  {
    tour: featured.find((j) => j.trip.id === 'kathmandu-weekend')!,
    top: 'Sacred sites of',
    place: 'Kathmandu',
    region: 'Swayambhu, Bagmati',
  },
]

export function Postcards() {
  const { index, move, events } = useCarousel(slides.length)
  const { tour, top, place, region } = slides[index]
  return (
    <div className="np-feature" {...events}>
      <img className="np-bg" src={tour.image} key={tour.image} alt="" />
      <div className="np-story" aria-live="polite">
        <span>
          <MapPin size={16} /> {region}
        </span>
        <h1>
          {top}
          <br />
          <em>{place}.</em>
        </h1>
        <p>{tour.description}</p>
        <Link className="np-pill" to={'/journeys/' + tour.trip.id}>
          Explore this {tour.days}-day trip <ArrowRight size={19} />
        </Link>
      </div>
      <div className="np-controls">
        <span>
          0{index + 1} &nbsp; / &nbsp; 0{slides.length}
        </span>
        <Arrow direction={-1} move={move} />
        <Arrow direction={1} move={move} />
      </div>
    </div>
  )
}
