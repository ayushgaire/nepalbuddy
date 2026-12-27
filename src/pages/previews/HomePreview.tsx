import { useEffect, useRef, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { ArrowRight, ArrowUpRight, ChevronUp, Layers, Menu, X } from 'lucide-react'
import Logo from '@/components/Logo'
import Seo from '@/components/Seo'
import { journeys } from '@/lib/journeys'
import { useAuth } from '@/context/AuthContext'
import { designs } from '@/components/summit/collection'
import { Postcards, Tours } from '@/components/summit/Tours'
import { Finder } from '@/components/summit/Finder'
import HomeHero from '@/components/home/HomeHero'
import About from '@/components/summit/About'
import TripFinder from '@/components/summit/TripFinder'
import '@/components/summit/summit.css'

function Header({ dark }: { dark: boolean }) {
  const [open, setOpen] = useState(false)
  const { user } = useAuth()
  return (
    <header
      className="np-header"
      onKeyDown={(e) => {
        if (e.key === 'Escape') setOpen(false)
      }}
    >
      <a href="#home" aria-label="NepalBuddy home">
        <Logo dark={!dark} size={34} />
      </a>
      <nav
        aria-label="Main navigation"
        id="preview-navigation"
        data-open={open}
        onClick={() => setOpen(false)}
      >
        <a href="#home">Home</a>
        <Link to="/explore">Destinations</Link>
        <a href="#tours">
          Tours <small>{journeys.length}</small>
        </a>
        <Link to="/experiences">Experiences</Link>
        <Link to="/about">About</Link>
      </nav>
      <Link to={user ? '/account' : '/auth/login'} className="np-login">
        <ArrowRight size={30} />
        {user ? 'Account' : 'Log in'}
      </Link>
      <button
        className="np-menu"
        aria-label={open ? 'Close menu' : 'Open menu'}
        aria-controls="preview-navigation"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        {open ? <X /> : <Menu />}
      </button>
    </header>
  )
}

function Switcher({ current }: { current: number }) {
  const picker = useRef<HTMLDetailsElement>(null)
  useEffect(() => {
    function close(e: Event) {
      if (picker.current && !picker.current.contains(e.target as Node)) picker.current.open = false
    }
    document.addEventListener('pointerdown', close)
    return () => document.removeEventListener('pointerdown', close)
  }, [])
  return (
    <details
      className="np-switch"
      ref={picker}
      onKeyDown={(e) => {
        if (e.key === 'Escape') picker.current!.open = false
      }}
    >
      <summary>
        <Layers size={14} /> Design {current + 1}/3 <ChevronUp size={13} />
      </summary>
      <nav aria-label="Homepage designs">
        {designs.map(({ id, name }, i) => (
          <Link
            key={id}
            aria-current={current === i ? 'page' : undefined}
            to={'/preview/' + id}
            onClick={() => {
              picker.current!.open = false
            }}
          >
            0{i + 1} &nbsp; {name}
          </Link>
        ))}
        <Link to="/">
          Current homepage <ArrowUpRight size={14} />
        </Link>
      </nav>
    </details>
  )
}

export default function HomePreview() {
  const { design } = useParams()
  const current = designs.findIndex((v) => v.id === design)
  const [interest, plan] = useState<string | null>(null)
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [design])
  if (current < 0) return <Navigate to="/preview/summit" replace />
  return (
    <div className={'np np-' + design} id="home">
      <Seo title={designs[current].name + ' preview'} noindex />
      <main>
        <div className="np-top">
          <Header key={design} dark={design === 'finder'} />
          {design === 'summit' && <HomeHero plan={() => plan('')} preview />}
          {design === 'postcards' && <Postcards />}
          {design === 'finder' && <Finder />}
          <Switcher current={current} />
        </div>
        {design !== 'finder' && <Tours key={design} gallery={design === 'postcards'} />}
        <About plan={(theme = '') => plan(theme)} />
      </main>
      <footer>
        <a href="#home">
          <Logo dark size={30} />
        </a>
        <Link to="/about">About NepalBuddy</Link>
        <Link to="/plan">My plan</Link>
        <a href="#home">
          Back to top <ChevronUp size={16} />
        </a>
      </footer>
      {interest !== null && <TripFinder initial={interest} onDismiss={() => plan(null)} />}
    </div>
  )
}
