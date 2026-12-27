import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import './horizon.css'

export default function HorizonIntro({ plan }: { plan: () => void }) {
  const photo = useRef<HTMLImageElement>(null)
  const [ready, setReady] = useState(false)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const image = photo.current!
    if (image.complete) setReady(true)
    // Replay when the visitor returns from the footer. No scroll listeners.
    if (!window.IntersectionObserver) {
      setVisible(true)
      return
    }
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting))
    observer.observe(image)
    return () => observer.disconnect()
  }, [])

  return (
    <>
      <div className="horizon-scene">
        <img
          ref={photo}
          src="/summit/sunrise.webp"
          width="1637"
          height="961"
          alt=""
          onLoad={() => setReady(true)}
          onError={() => setReady(true)}
        />
        <div className="horizon-sky">
          <h1 id="home-title" className={ready && visible ? 'rise' : ''}>
            Nepal
          </h1>
        </div>
      </div>
      <div className="horizon-invite">
        <p>
          Beyond the <em>ordinary.</em>
        </p>
        <button className="np-pill" onClick={plan}>
          Build my trip <ArrowUpRight size={20} aria-hidden />
        </button>
      </div>
    </>
  )
}
