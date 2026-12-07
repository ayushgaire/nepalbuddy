import { useState } from 'react'
import { MapPin, Calendar } from 'lucide-react'
import { activities } from '@/data/activities'
import { categoryGradient } from '@/lib/images'
import SmartImage from '@/components/SmartImage'
import BookingModal, { type BookingSubject } from '@/components/BookingModal'
import Seo from '@/components/Seo'
import { PageHeader } from './HotelsPage'

export default function ActivitiesPage() {
  const [inquiry, setInquiry] = useState<BookingSubject | null>(null)
  return (
    <div className="pt-16">
      <Seo
        title="Things to do in Nepal"
        description="Rafting, paragliding, jungle safaris, peak climbing and more adventures across Nepal."
      />
      <PageHeader
        eyebrow="Things to do in Nepal"
        title="Adventures beyond the trail"
        subtitle="Raft wild rivers, soar over lakes, climb a 6,000m peak or walk ancient pilgrim paths."
      />
      <div className="container-px py-8">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {activities.map((act) => (
            <div key={act.slug} className="group overflow-hidden rounded-2xl border border-ink-900/[0.06] bg-white shadow-card transition hover:-translate-y-1 hover:shadow-lift">
              <div className="relative aspect-[16/10]">
                <SmartImage src={act.image} alt={act.name} gradient={categoryGradient('Adventure')} className="h-full w-full" imgClassName="transition-transform duration-700 group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                <h3 className="absolute bottom-3 left-4 text-lg font-bold text-white">{act.name}</h3>
              </div>
              <div className="p-5">
                <p className="text-[13px] leading-relaxed text-ink-500">{act.blurb}</p>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {act.locations.map((l) => (
                    <span key={l} className="chip">
                      <MapPin size={11} /> {l}
                    </span>
                  ))}
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-ink-900/5 pt-4">
                  {act.season && (
                    <span className="inline-flex items-center gap-1 text-xs text-ink-400">
                      <Calendar size={12} /> {act.season}
                    </span>
                  )}
                  <button
                    onClick={() => setInquiry({ kind: 'activity', slug: act.slug, label: act.name })}
                    className="btn-outline px-4 py-2 text-sm"
                  >
                    Enquire
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {inquiry && <BookingModal subject={inquiry} onClose={() => setInquiry(null)} />}
    </div>
  )
}
