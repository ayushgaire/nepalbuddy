import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, CalendarDays, ChevronDown, Compass, X } from 'lucide-react'
import { LENGTH_LABEL } from '@/lib/journeys'
import { catalogue, cover, interests } from './collection'

export function Finder({
  initialInterest = '',
  onClose,
}: {
  initialInterest?: string
  onClose?: () => void
}) {
  const [interest, setInterest] = useState(initialInterest)
  const [duration, setDuration] = useState('')
  const [limit, setLimit] = useState(6)
  const matches = catalogue.filter(
    (j) => (!interest || j.theme === interest) && (!duration || j.length === duration),
  )
  const inDialog = Boolean(onClose)
  const jumpToTrips = () => document.getElementById('tours')?.scrollIntoView()
  const filters = (
    <div className="np-filters">
      <label>
        <Compass size={20} />
        <select
          aria-label="Interest"
          value={interest}
          onChange={(e) => {
            setInterest(e.target.value)
            setLimit(6)
          }}
        >
          <option value="">All interests</option>
          {Object.entries(interests).map(([v, text]) => (
            <option key={v} value={v}>
              {text}
            </option>
          ))}
        </select>
        <ChevronDown size={16} />
      </label>
      <label>
        <CalendarDays size={20} />
        <select
          aria-label="Duration"
          value={duration}
          onChange={(e) => {
            setDuration(e.target.value)
            setLimit(6)
          }}
        >
          <option value="">Any duration</option>
          {Object.entries(LENGTH_LABEL).map(([v, text]) => (
            <option key={v} value={v}>
              {text}
            </option>
          ))}
        </select>
        <ChevronDown size={16} />
      </label>
    </div>
  )
  return (
    <>
      {inDialog ? (
        <>
          <button className="np-round np-close" onClick={onClose} aria-label="Close trip finder">
            <X />
          </button>
          <h2 id="finder-title">
            Build <em>my trip</em>
          </h2>
          <p>Choose a route to make it your own in the trip planner.</p>
          {filters}
        </>
      ) : (
        <div className="np-split">
          <div>
            <h1>
              Where will
              <br />
              Nepal <em>take you?</em>
            </h1>
            <p>Choose what you love and how long you have. Find a route you can tailor day by day.</p>
            {filters}
            <button className="np-pill" onClick={jumpToTrips}>
              {matches.length
                ? 'Show ' + matches.length + (matches.length === 1 ? ' trip' : ' trips')
                : 'See options'}{' '}
              <ArrowRight size={19} />
            </button>
          </div>
          <Link className="np-portrait" to="/journeys/annapurna-base-camp-trek">
            <img src="/summit/trekker.webp" alt="Trekker looking out at snow-capped peaks" />
            <span>
              Annapurna Base Camp <ArrowRight />
            </span>
          </Link>
        </div>
      )}
      <section className="np-results" id={inDialog ? undefined : 'tours'}>
        <h2 aria-live="polite">
          {matches.length} {matches.length === 1 ? 'trip' : 'trips'} <em>for you</em>
        </h2>
        {!matches.length && (
          <p>
            Try a different length or interest.{' '}
            <button
              className="underline"
              onClick={() => {
                setInterest('')
                setDuration('')
              }}
            >
              Clear filters
            </button>
          </p>
        )}
        <div className="np-matches">
          {matches.slice(0, limit).map((j) => (
            <Link key={j.trip.id} to={inDialog ? '/plan?starter=' + j.trip.id : '/journeys/' + j.trip.id}>
              <img loading="lazy" src={cover(j)} alt="" />
              <div>
                <small>
                  {interests[j.theme]} · {j.days} days
                </small>
                <h3>{j.trip.title}</h3>
              </div>
              <ArrowRight size={20} />
            </Link>
          ))}
        </div>
        {matches.length > limit && (
          <button className="np-more" onClick={() => setLimit(limit + 6)}>
            See more trips <ChevronDown size={16} />
          </button>
        )}
      </section>
      {inDialog && (
        <Link className="np-blank" to="/plan?starter=custom">
          Start with a blank plan <ArrowRight size={16} />
        </Link>
      )}
    </>
  )
}
