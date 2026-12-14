import { useId, useRef, useState, type ButtonHTMLAttributes } from 'react'

interface ConfirmActionProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  question: string
  confirmLabel: string
  onConfirm: () => Promise<void>
}

export default function ConfirmAction({ question, confirmLabel, onConfirm, children, disabled, ...button }: ConfirmActionProps) {
  const dialog = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const [pending, setPending] = useState(false)

  async function confirm() {
    dialog.current?.close()
    setPending(true)
    try {
      await onConfirm()
    } finally {
      setPending(false)
    }
  }

  return (
    <>
      <button
        {...button}
        type="button"
        disabled={disabled || pending}
        aria-haspopup="dialog"
        onClick={() => dialog.current?.showModal()}
      >
        {children}
      </button>
      <dialog
        ref={dialog}
        aria-labelledby={titleId}
        className="!m-auto w-[calc(100%-2rem)] max-w-sm rounded-2xl bg-white p-5 text-left shadow-lift backdrop:bg-ink-950/50"
      >
        <h3 id={titleId} className="break-words text-base font-semibold text-ink-900">{question}</h3>
        <div className="mt-5 flex flex-col justify-end gap-3 text-sm sm:flex-row">
          <button type="button" className="btn-outline" onClick={() => dialog.current?.close()}>Go back</button>
          <button type="button" className="btn bg-red-600 px-5 py-2.5 text-white hover:bg-red-700" onClick={confirm}>
            {confirmLabel}
          </button>
        </div>
      </dialog>
    </>
  )
}
