import { useEffect, useState } from 'react'

/* Long lists show a first page and a "Show more" button, so a phone doesn't
   load 122 cards and their photos at once. Changing the filters (resetKey)
   starts again from the first page. */
export function usePaged<T>(list: T[], size: number, resetKey: string) {
  const [limit, setLimit] = useState(size)
  useEffect(() => setLimit(size), [resetKey, size])
  return {
    visible: list.slice(0, limit),
    left: Math.max(0, list.length - limit),
    more: () => setLimit((l) => l + size),
  }
}
