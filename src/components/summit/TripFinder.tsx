import { useEffect, useRef } from 'react'
import { Finder } from './Finder'

export default function TripFinder({ initial, onDismiss }: { initial: string; onDismiss: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    dialog.current?.showModal()
  }, [])
  return (
    <div className="np">
      <dialog
        ref={dialog}
        aria-labelledby="finder-title"
        onClose={onDismiss}
        onClick={(e) => {
          if (e.target === e.currentTarget) dialog.current?.close()
        }}
      >
        <div>
          <Finder initialInterest={initial} onClose={() => dialog.current?.close()} />
        </div>
      </dialog>
    </div>
  )
}
