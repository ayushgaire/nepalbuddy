import { Link } from 'react-router-dom'
import {
  Car,
  FileWarning,
  Navigation,
  Gem,
  Backpack,
  Banknote,
  ShieldCheck,
  Phone,
  ArrowRight,
} from 'lucide-react'
import { PageHeader } from './HotelsPage'
import Seo from '@/components/Seo'
import ReportError from '@/components/ReportError'
import { SourceNote } from '@/components/SourceNote'

/* Travel smart — the one thing the site was missing: how not to get ripped off.
   Complements /prices (what things cost) and /arrival (visa, SIM, ATMs) by
   covering tactics and red flags. Scams are widely documented; each section
   carries a source. Figures are indicative and consistent with /arrival. */

interface Scam {
  icon: typeof Car
  title: string
  setup: string
  fix: string
}

const SCAMS: Scam[] = [
  {
    icon: Car,
    title: 'The “no meter” taxi',
    setup: 'Drivers skip the meter and quote an inflated flat fare — worst at the airport, bus parks and Thamel, and late at night.',
    fix: 'Use the airport prepaid counter, agree the fare before you get in, or book a ride app (Pathao, inDrive).',
  },
  {
    icon: FileWarning,
    title: 'Fake permits & street guides',
    setup: 'Someone warns you need an extra or “urgent” permit, or offers cheap guiding on the street. The permit can be fake or unnecessary.',
    fix: 'Buy permits only from the Nepal Tourism Board or a TAAN-registered agency; hire guides through registered operators.',
  },
  {
    icon: Navigation,
    title: 'The “it’s closed” detour',
    setup: 'A friendly stranger says the temple or site is shut, then walks you to a shop or “emporium” where they earn commission.',
    fix: 'Check for yourself at the gate. Politely decline unsolicited detours to shops.',
  },
  {
    icon: Gem,
    title: 'Gems, pashmina & “antiques”',
    setup: 'Hard-sell on “precious” stones, “genuine” pashmina or antiques at tourist prices. Some wildlife items are illegal to buy.',
    fix: 'Treat bargain gems and antiques as fake. Buy from fixed-price, fair-trade shops and keep the receipt.',
  },
  {
    icon: Backpack,
    title: 'Counterfeit trekking gear',
    setup: '“Branded” down jackets and sleeping bags in Thamel are often fakes that fail in real cold.',
    fix: 'Buy or rent from reputable gear shops; check zips, seams and fill before you trust your life to it.',
  },
  {
    icon: Banknote,
    title: 'Short-changed on money',
    setup: 'Exchange desks or shops miscount change or use a poor rate, and card totals can be padded.',
    fix: 'Count change on the spot, use banks or licensed counters, and check card receipts before you sign.',
  },
]

const RULES = [
  'Agree the price before you ride, eat or buy.',
  'Buy permits only from the Nepal Tourism Board or a TAAN-registered agency.',
  'Count your change and check card bills before you sign.',
  'Keep Tourist Police on hand: 1144 (Kathmandu & Pokhara).',
]

export default function TravelSmartPage() {
  return (
    <div className="pt-16 [&_section]:scroll-mt-16">
      <Seo
        title="Travel smart in Nepal — avoid scams"
        description="The common tourist scams in Nepal and how to dodge them, fair taxi rates, and the golden rules for not overpaying."
      />
      <PageHeader
        eyebrow="Travel smart"
        title="Avoid the common scams"
        subtitle="Nepal is welcoming and overwhelmingly safe. A handful of tourist traps are worth knowing — here’s the setup and the simple move that beats each one."
      />

      {/* Common scams */}
      <section id="scams" className="container-px py-10">
        <h2 className="h-luxe text-[22px] text-ink-900">Know the setup, beat the trap</h2>
        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {SCAMS.map((s) => {
            const Icon = s.icon
            return (
              <div key={s.title} className="flex flex-col rounded-token-xl border border-line bg-surface p-5">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-500/10 text-brand-600">
                  <Icon size={19} />
                </span>
                <p className="mt-3 font-semibold text-ink-900">{s.title}</p>
                <p className="mt-1.5 text-[13px] leading-relaxed text-ink-600">{s.setup}</p>
                <p className="mt-3 flex items-start gap-1.5 text-[13px] leading-relaxed text-verified">
                  <ShieldCheck size={15} className="mt-0.5 shrink-0" />
                  <span>{s.fix}</span>
                </p>
              </div>
            )
          })}
        </div>
        <div className="mt-4">
          <SourceNote source={{ label: 'World Nomads — scams & crime in Nepal', url: 'https://www.worldnomads.com/travel-safety/southern-asia/nepal/common-scams-and-crimes-in-nepal' }} />
        </div>
      </section>

      {/* Golden rules */}
      <section id="rules" className="bg-canvas py-10">
        <div className="container-px">
          <div className="rounded-token-xl border border-line bg-surface p-6 sm:p-8">
            <h2 className="h-luxe text-[22px] text-ink-900">Four golden rules</h2>
            <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {RULES.map((r, i) => (
                <li key={r} className="flex items-start gap-3 rounded-token border border-line bg-canvas p-3.5">
                  <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-brand-600 text-xs font-bold text-white">{i + 1}</span>
                  <span className="text-sm leading-relaxed text-ink-700">{r}</span>
                </li>
              ))}
            </ul>
            <p className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-ink-900">
              <Phone size={15} className="text-brand-600" /> Tourist Police · 1144
            </p>
          </div>
        </div>
      </section>

      {/* Fair rates (sourced) + cross-links */}
      <section id="fair-rates" className="container-px py-10">
        <h2 className="h-luxe text-[22px] text-ink-900">Know a fair rate</h2>
        <p className="mt-1 max-w-2xl text-sm text-muted">Indicative only — rates move with fuel and season. When in doubt, the prepaid counter and a quick price check beat a street quote.</p>
        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-token-xl border border-line bg-surface p-5">
            <p className="font-semibold text-ink-900">Airport → Thamel taxi</p>
            <p className="mt-1 text-[13px] leading-relaxed text-ink-600">
              Prepaid counter around <span className="font-semibold text-ink-900">NPR 900</span>. Walk out to Ring Road and you can expect closer to <span className="font-semibold text-ink-900">NPR 600</span>.
            </p>
            <div className="mt-3"><SourceNote source={{ label: 'Lonely Planet · In Your Pocket', url: 'https://www.lonelyplanet.com/news/nepal-on-a-budget' }} /></div>
          </div>
          <div className="rounded-token-xl border border-dashed border-line bg-canvas p-5">
            <p className="font-semibold text-ink-900">More numbers, verified</p>
            <p className="mt-1 text-[13px] leading-relaxed text-ink-600">Visa, SIM and ATM costs sit on Arrival; everyday budgets on What things cost.</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Link to="/arrival" className="inline-flex items-center gap-1 text-sm font-semibold text-brand-600 hover:text-brand-700">Arrival <ArrowRight size={14} /></Link>
              <span className="text-line">·</span>
              <Link to="/prices" className="inline-flex items-center gap-1 text-sm font-semibold text-brand-600 hover:text-brand-700">What things cost <ArrowRight size={14} /></Link>
              <span className="text-line">·</span>
              <Link to="/permits" className="inline-flex items-center gap-1 text-sm font-semibold text-brand-600 hover:text-brand-700">Permits <ArrowRight size={14} /></Link>
            </div>
          </div>
        </div>
        <div className="mt-6"><ReportError context="Travel smart" /></div>
      </section>
    </div>
  )
}
