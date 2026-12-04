import { useEffect, useRef, useState } from 'react'

/**
 * NepalBuddy mascot AS the mouse cursor.
 *
 * The real cursor is hidden and the little trek buddy takes its place: a small
 * precise "tip" dot marks the exact pointer, and the boy rides along right at it,
 * facing the way he's moving and leaning into the run. Clicking tosses a burst of
 * prayer-flag colours. Text fields keep a normal caret so typing still works.
 *
 * Only runs with a real mouse (fine pointer + hover) and never when the visitor
 * prefers reduced motion — there the native cursor is left untouched.
 */
const FLAG_COLORS = ['#1f74b8', '#d83a2c', '#2fa054', '#edb12b', '#f4f2ec']

export default function MascotCompanion() {
  const [canRun, setCanRun] = useState(false)
  const wrapRef = useRef<HTMLDivElement>(null)
  const spriteRef = useRef<HTMLImageElement>(null)

  useEffect(() => {
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    setCanRun(fine && !reduced)
  }, [])

  useEffect(() => {
    if (!canRun) return
    const wrap = wrapRef.current
    const sprite = spriteRef.current
    if (!wrap || !sprite) return

    // hide the OS cursor; keep a real caret inside text inputs
    document.documentElement.classList.add('nb-cursor-hidden')

    const pos = { x: window.innerWidth / 2, y: window.innerHeight / 2 }
    const target = { x: pos.x, y: pos.y }
    let face = 1
    let lastMove = performance.now()
    let raf = 0

    const onMove = (e: MouseEvent) => {
      target.x = e.clientX
      target.y = e.clientY
      lastMove = performance.now()
      wrap.classList.remove('nb-idle')
      wrap.style.opacity = '1'
    }
    const onLeave = () => { wrap.style.opacity = '0' }
    const onEnter = () => { wrap.style.opacity = '1' }

    const onClick = (e: MouseEvent) => {
      burst(e.clientX, e.clientY)
      sprite.animate(
        [{ transform: 'translateY(0)' }, { transform: 'translateY(-12px)' }, { transform: 'translateY(0)' }],
        { duration: 380, easing: 'cubic-bezier(.3,1.5,.5,1)' },
      )
    }

    const tick = () => {
      const dx = target.x - pos.x
      const dy = target.y - pos.y
      // snappy — the boy stays right at the pointer, with just a touch of life
      pos.x += dx * 0.28
      pos.y += dy * 0.28
      const vx = dx * 0.28
      if (Math.abs(vx) > 0.5) face = vx > 0 ? 1 : -1
      const lean = Math.max(-12, Math.min(12, vx * 0.7))
      wrap.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0)`
      sprite.style.transform = `translate(-50%, -14%) scaleX(${face}) rotate(${lean}deg)`
      if (performance.now() - lastMove > 2200) wrap.classList.add('nb-idle')
      raf = requestAnimationFrame(tick)
    }

    window.addEventListener('mousemove', onMove, { passive: true })
    window.addEventListener('click', onClick)
    document.addEventListener('mouseleave', onLeave)
    document.addEventListener('mouseenter', onEnter)
    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      document.documentElement.classList.remove('nb-cursor-hidden')
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('click', onClick)
      document.removeEventListener('mouseleave', onLeave)
      document.removeEventListener('mouseenter', onEnter)
    }
  }, [canRun])

  if (!canRun) return null

  return (
    <>
      <div
        ref={wrapRef}
        aria-hidden
        className="nb-buddy pointer-events-none fixed left-0 top-0 z-[60] h-0 w-0 select-none will-change-transform"
      >
        {/* precise pointer tip */}
        <span className="nb-tip pointer-events-none absolute left-0 top-0 h-[7px] w-[7px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand-500 ring-2 ring-white" />
        {/* the buddy, riding the pointer */}
        <img
          ref={spriteRef}
          src="/images/mascot.png"
          alt=""
          draggable={false}
          className="nb-sprite absolute left-0 top-0 max-w-none drop-shadow-xl"
          style={{ width: '30px', height: '70px', transform: 'translate(-50%,-14%)' }}
        />
      </div>

      <style>{`
        .nb-cursor-hidden, .nb-cursor-hidden *{cursor:none !important}
        .nb-cursor-hidden input, .nb-cursor-hidden textarea, .nb-cursor-hidden select,
        .nb-cursor-hidden [contenteditable]{cursor:auto !important}
        .nb-sprite{transition:transform .06s linear}
        .nb-buddy{transition:opacity .25s}
        .nb-buddy.nb-idle .nb-sprite{animation:nb-wave 1.8s ease-in-out infinite}
        @keyframes nb-wave{0%,100%{rotate:0deg}25%{rotate:-4deg}75%{rotate:4deg}}
        @keyframes nb-fly{to{transform:translate(var(--dx),var(--dy)) rotate(var(--r));opacity:0}}
        .nb-flag{position:fixed;z-index:61;width:9px;height:12px;border-radius:1px;pointer-events:none;animation:nb-fly .72s cubic-bezier(.2,.7,.3,1) forwards}
        @media (prefers-reduced-motion: reduce){.nb-buddy{display:none}}
      `}</style>
    </>
  )
}

/** Toss a few prayer-flag squares outward from a point, then clean them up. */
function burst(x: number, y: number) {
  for (let k = 0; k < 7; k++) {
    const el = document.createElement('span')
    el.className = 'nb-flag'
    el.style.left = `${x}px`
    el.style.top = `${y}px`
    el.style.background = FLAG_COLORS[k % FLAG_COLORS.length]
    const ang = (Math.PI * 2 * k) / 7 + Math.random()
    const dist = 38 + Math.random() * 44
    el.style.setProperty('--dx', `${Math.cos(ang) * dist}px`)
    el.style.setProperty('--dy', `${Math.sin(ang) * dist - 18}px`)
    el.style.setProperty('--r', `${(Math.random() * 120 - 60).toFixed(0)}deg`)
    document.body.appendChild(el)
    window.setTimeout(() => el.remove(), 760)
  }
}
