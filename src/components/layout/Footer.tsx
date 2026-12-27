import { Link } from 'react-router-dom'
import { ArrowUp, ArrowUpRight, MapPin } from 'lucide-react'
import { LogoMark } from '@/components/Logo'
import hills from './kanyam-1800.avif'
import hillsSmall from './kanyam-900.avif'
import './footer.css'

const groups = [
  [
    'Discover',
    ['Places', '/explore'],
    ['Journeys', '/journeys'],
    ['Stays', '/hotels'],
    ['Experiences', '/experiences'],
  ],
  [
    'Plan',
    ['My trip', '/plan'],
    ['When to go', '/when-to-go'],
    ['Flights & buses', '/getting-around'],
    ['Trek planner', '/trek-planner'],
  ],
  [
    'On the ground',
    ['Arrival guide', '/arrival'],
    ['Local prices', '/prices'],
    ['Permits & safety', '/permits'],
    ['Emergency numbers', '/permits#emergency'],
  ],
  [
    'NepalBuddy',
    ['About & contact', '/about'],
    ['Privacy', '/privacy'],
    ['Terms', '/terms'],
    ['Data sources', '/data-sources'],
  ],
] as const

export default function Footer() {
  return (
    <footer className="horizon-footer no-print print:hidden">
      <div className="container-px">
        <div className="horizon-nav">
          <div className="horizon-brand">
            <Link to="/" className="site-logo" aria-label="NepalBuddy home">
              <LogoMark size={32} /> NepalBuddy
            </Link>
            <p>An independent guide to Nepal. No commissions or paid rankings.</p>
            <Link to="/auth/register?type=business">
              List your business <ArrowUpRight size={16} aria-hidden />
            </Link>
          </div>
          {groups.map(([name, ...links]) => (
            <nav key={name} aria-label={name}>
              <h2>{name}</h2>
              {links.map(([label, to]) => (
                <Link key={to} to={to}>
                  {label}
                </Link>
              ))}
            </nav>
          ))}
          <button
            aria-label="Back to top"
            title="Back to top"
            onClick={() =>
              window.scrollTo({
                top: 0,
                behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
                  ? 'instant'
                  : 'smooth',
              })
            }
          >
            <ArrowUp size={19} aria-hidden />
          </button>
        </div>
        <div className="horizon-notes">
          <span>© {new Date().getFullYear()} NepalBuddy</span>
          <span>Check tickets, permits and fees before you travel.</span>
          <Link to="/accessibility">Accessibility</Link>
        </div>
      </div>
      <figure className="horizon-landscape">
        <div className="horizon-photo">
          <img
            className="horizon-hills"
            loading="lazy"
            decoding="async"
            src={hills}
            srcSet={`${hillsSmall} 900w, ${hills} 1800w`}
            sizes="100vw"
            width="1800"
            height="1196"
            alt="A footpath winding between tea bushes on the hills of Kanyam"
          />
          <div className="horizon-ridge" aria-hidden="true">
            <span>nepalbuddy</span>
          </div>
          <picture>
            <source type="image/avif" srcSet="/images/mascot.avif" />
            <img
              className="horizon-buddy"
              loading="lazy"
              src="/images/mascot.png"
              width="184"
              height="429"
              alt=""
            />
          </picture>
        </div>
        <figcaption className="horizon-caption">
          <Link to="/destinations/kanyam" className="horizon-location">
            <MapPin size={17} aria-hidden /> Kanyam, Ilam <ArrowUpRight size={17} aria-hidden />
          </Link>
          <div className="horizon-credit">
            <a
              href="https://commons.wikimedia.org/wiki/File:Free_landscape.jpg"
              title="Free landscape by Hari gurung77, resized and cropped"
            >
              Hari gurung77
            </a>
            <span aria-hidden="true">·</span>
            <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>
          </div>
        </figcaption>
      </figure>
      <span aria-hidden="true" id="footer" className="absolute bottom-0" />
    </footer>
  )
}
