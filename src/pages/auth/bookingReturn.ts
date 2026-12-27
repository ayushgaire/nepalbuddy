// Only a listing route may be carried through login and registration.
export function bookingReturn(params: URLSearchParams) {
  const path = params.get('next') ?? ''
  return /^\/book\/(hotel|activity|agency|event)\/[a-z0-9-]{1,100}$/.test(path) ? path : ''
}
