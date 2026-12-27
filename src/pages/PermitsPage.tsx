import { useEffect } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { FileText, Phone, Activity, AlertTriangle } from 'lucide-react'
import { permits } from '@/data/permits'
import PermitFeeLines from '@/components/planning/PermitFeeLines'
import { permitFeeTexts, visaFeeText } from '@/lib/permitText'
import { EMERGENCY_ALL as EMERGENCY } from '@/lib/journeyTools'
import { PageHeader } from '@/components/layout/PageHeader'
import Reveal from '@/components/Reveal'
import Seo from '@/components/Seo'
import { ROUTE_META } from '@/lib/routeMeta'
import ReportError from '@/components/ReportError'



const AMS = [
  { stage: 'AMS (mild)', signs: 'Headache, nausea, fatigue, poor sleep.', action: 'Stop ascending, rest, hydrate. Do not go higher until it clears.' },
  { stage: 'HACE (brain)', signs: 'Confusion, loss of coordination, severe headache.', action: 'Descend immediately — this is a medical emergency.' },
  { stage: 'HAPE (lungs)', signs: 'Breathlessness at rest, cough, chest tightness.', action: 'Descend immediately and seek oxygen / evacuation.' },
]

export default function PermitsPage() {
  const visa = visaFeeText()
  const { hash, key } = useLocation()
  const navigate = useNavigate()
  useEffect(() => {
    if (!hash) return
    // Seasons have their own page; old links to #seasons go straight there.
    if (hash === '#seasons') {
      navigate('/when-to-go', { replace: true })
      return
    }
    // #safety was this section's old name.
    if (hash === '#safety') navigate('/permits#altitude', { replace: true })
  }, [hash, key, navigate])

  return (
    <div className="pt-16 [&_section]:scroll-mt-16">
      <Seo {...ROUTE_META['/permits']} />
      <PageHeader
        eyebrow="Traveller info"
        title={<>Permits &amp; <em>safety</em></>}
        subtitle="Trekking permits and their fees, altitude sickness signs and every emergency number."
      />

      {/* Permits table */}
      <section className="container-px py-10" id="permits">
        <h2 className="font-display text-2xl font-bold text-ink-900">Permit Center</h2>
        <p className="mt-2 max-w-2xl text-ink-500">
          Each fee names the official page it came from and the day we read it. Rates change, so confirm at the
          issuing office or with a licensed agency before you pay.
        </p>
        <p className="mt-3 max-w-2xl text-sm text-ink-500">
          For one trek, the{' '}
          <Link to="/trek-planner" className="font-semibold text-brand-600 underline">trek planner</Link> adds these fees
          up for your party and start month.
        </p>
        <div className="mt-3"><ReportError context="Permits & fees" /></div>
        <Reveal className="mt-6 overflow-hidden rounded-2xl border border-ink-900/[0.07]">
          {permits.map((p, i) => (
            <div
              key={p.slug}
              className={`grid gap-1 p-5 sm:grid-cols-[1.1fr_1.5fr_1.1fr] sm:items-start ${
                i % 2 ? 'bg-white' : 'bg-canvas'
              } border-b border-ink-900/5 last:border-0`}
            >
              <div>
                <p className="flex items-center gap-2 font-bold text-ink-900">
                  <FileText size={15} className="text-brand-500" /> {p.name}
                </p>
                <p className="mt-0.5 text-sm text-ink-500">{p.region}</p>
              </div>
              <PermitFeeLines fees={(p.slug === 'visa' && visa) ? [visa] : permitFeeTexts(p.fees)} />
              <div className="text-sm text-ink-500">
                <p>{p.requiredFor}</p>
                {p.notes && <p className="mt-0.5 text-xs text-ink-400">{p.notes}</p>}
              </div>
            </div>
          ))}
        </Reveal>
      </section>

      {/* Altitude */}
      <section className="container-px py-10" id="altitude">
        <div className="flex items-center gap-2">
          <Activity size={22} className="text-brand-500" />
          <h2 className="font-display text-2xl font-bold text-ink-900">Altitude sickness</h2>
        </div>
        <p className="mt-2 max-w-2xl text-ink-500">
          Ascend slowly, hydrate, and never climb with symptoms. The golden rule: if in doubt, go down.
        </p>
        <Reveal className="mt-6 grid gap-4 lg:grid-cols-3">
          {AMS.map((a) => (
            <div key={a.stage} className="rounded-2xl border border-ink-900/[0.06] bg-white p-5">
              <p className="flex items-center gap-2 font-bold text-ink-900">
                <AlertTriangle size={16} className="text-amber-500" /> {a.stage}
              </p>
              <p className="mt-2 text-sm text-ink-600">
                <span className="font-semibold text-ink-700">Signs:</span> {a.signs}
              </p>
              <p className="mt-1.5 text-sm text-ink-600">
                <span className="font-semibold text-ink-700">What to do:</span> {a.action}
              </p>
            </div>
          ))}
        </Reveal>
      </section>

      {/* Emergency + weather */}
      <section className="container-px py-10" id="emergency">
        <div className="rounded-2xl border border-ink-900/[0.06] bg-white p-6">
          <div className="flex items-center gap-2">
            <Phone size={20} className="text-brand-500" />
            <h2 className="font-display text-xl font-bold text-ink-900">Emergency contacts</h2>
          </div>
          <div className="mt-5 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {EMERGENCY.map((e) => (
              <a
                key={e.label}
                href={`tel:${e.number.replace(/\s/g, '')}`}
                className="flex items-center justify-between rounded-xl border border-ink-900/5 bg-canvas px-4 py-3 transition hover:border-brand-300"
              >
                <span className="text-sm font-medium text-ink-700">{e.label}</span>
                <span className="font-bold text-brand-600">{e.number}</span>
              </a>
            ))}
          </div>
          <p className="mt-4 text-[13px] text-ink-500">
            Live weather for Kathmandu, Pokhara, Namche and Chitwan is on{' '}
            <Link to="/conditions" className="font-semibold text-brand-600 underline">Nepal right now</Link>, and each
            trek&apos;s own page shows the weather there.
          </p>
        </div>
      </section>
    </div>
  )
}
