/** Shown over a map whose background tiles could not be loaded. */
export default function TileNotice() {
  return (
    <p
      role="status"
      className="pointer-events-none absolute left-3 top-3 z-[500] max-w-[70%] rounded-lg bg-white/95 px-3 py-1.5 text-xs font-semibold text-ink-700 shadow ring-1 ring-black/5"
    >
      Map background unavailable. Pins still work.
    </p>
  )
}
