import { Link } from 'react-router-dom'
import { ArrowUp, ArrowUpRight } from 'lucide-react'
import { LogoMark } from '@/components/Logo'
import hills from './foothills.webp'
import './horizon.css'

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

export default function HorizonFooter() {
  return (
    <footer className="horizon-footer">
      <div className="container-px">
        <div className="horizon-nav">
          <div className="horizon-brand">
            <Link to="/?look=horizon" className="site-logo" aria-label="NepalBuddy home">
              <LogoMark size={37} /> NepalBuddy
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
      <div className="horizon-landscape" aria-hidden="true">
        <img className="horizon-hills" loading="lazy" src={hills} width="1800" height="720" alt="" />
        <div className="horizon-ridge">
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
      <span aria-hidden="true" id="footer" className="absolute bottom-0" />
    </footer>
  )
}
