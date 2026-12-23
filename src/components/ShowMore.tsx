/* The button under a paged list. It says how many are left. */
export default function ShowMore({ left, onClick, noun }: { left: number; onClick: () => void; noun: string }) {
  if (left <= 0) return null
  return (
    <div className="mt-6 flex justify-center">
      <button type="button" onClick={onClick} className="btn-outline px-6">
        Show more {noun} ({left} left)
      </button>
    </div>
  )
}
