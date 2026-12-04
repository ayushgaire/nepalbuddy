import { useEffect, useState } from 'react'
import { randomLoadingMessage } from '@/lib/utils'
import { LogoMark } from '@/components/Logo'
import PrayerGarland from '@/components/PrayerGarland'

export default function LoadingSplash() {
  const [message] = useState(randomLoadingMessage)
  const [leaving, setLeaving] = useState(false)
  const [gone, setGone] = useState(false)

  useEffect(() => {
    const t1 = setTimeout(() => setLeaving(true), 1200)
    const t2 = setTimeout(() => setGone(true), 1700)
    return () => {
      clearTimeout(t1)
      clearTimeout(t2)
    }
  }, [])

  if (gone) return null

  return (
    <div
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#faf8f5] transition-opacity duration-500 ${
        leaving ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
      {/* fluttering prayer-flag garland */}
      <PrayerGarland
        className="nb-sway h-10 w-56 select-none"
        count={11}
        from={{ x: 24, y: 24 }}
        to={{ x: 736, y: 24 }}
        sag={40}
        viewBox="0 0 760 150"
      />

      {/* mark with a soft warm glow */}
      <div className="relative mt-5 grid h-20 place-items-center">
        <span aria-hidden className="nb-glow absolute h-24 w-24 rounded-full bg-brand-500/20 blur-2xl" />
        <LogoMark size={64} className="nb-float relative" />
      </div>

      {/* clean wordmark */}
      <div className="mt-4 flex items-end text-[26px] font-extrabold leading-none tracking-tight">
        <span className="text-ink-900">Nepal</span>
        <span className="text-brand-500">Buddy</span>
      </div>

      {/* shimmer progress */}
      <div className="relative mt-6 h-1 w-44 overflow-hidden rounded-full bg-ink-200">
        <div className="absolute inset-y-0 left-0 w-1/3 animate-[loadbar_1.1s_ease-in-out_infinite] rounded-full bg-brand-500" />
      </div>

      <p className="mt-4 text-sm font-medium text-ink-500">{message}</p>

      <style>{`
        @keyframes loadbar{0%{left:-35%}100%{left:100%}}
        @keyframes nbfloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}
        @keyframes nbglow{0%,100%{opacity:.5;transform:scale(.9)}50%{opacity:1;transform:scale(1.1)}}
        @keyframes nbsway{0%,100%{transform:rotate(-1.4deg)}50%{transform:rotate(1.4deg)}}
        .nb-float{animation:nbfloat 2.2s ease-in-out infinite}
        .nb-glow{animation:nbglow 2.4s ease-in-out infinite}
        .nb-sway{transform-origin:top center;animation:nbsway 3s ease-in-out infinite}
      `}</style>
    </div>
  )
}
