export const starterTrips = [
  {
    id: 'kathmandu-weekend',
    title: 'Kathmandu Valley weekend',
    region: 'Kathmandu Valley',
    photo: 'bhaktapur-durbar-square',
    days: [
      { stops: ['swayambhunath', 'kathmandu-durbar-square'] },
      { stops: ['bhaktapur-durbar-square'] },
    ],
  },
  {
    id: 'pokhara-slow',
    title: 'A slow stay in Pokhara',
    region: 'Pokhara',
    photo: 'phewa-lake',
    days: [
      { stops: ['pokhara', 'phewa-lake'] },
      { stops: ['sarangkot'] },
      { stops: ['begnas-lake'] },
    ],
  },
  {
    id: 'kathmandu-chitwan',
    title: 'From Kathmandu to Chitwan',
    region: 'Kathmandu & Chitwan',
    photo: 'chitwan-national-park',
    days: [
      { stops: ['boudhanath-stupa'] },
      { stops: [], transfer: 'Transfer from Kathmandu to the Chitwan area. Confirm pickup and timing with the operator.' },
      { stops: ['chitwan-national-park'] },
      { stops: [], transfer: 'Return to Kathmandu or continue onward. Confirm transport before booking.' },
    ],
  },
]

export function getStarterTrip(id: string | null) {
  return starterTrips.find((trip) => trip.id === id)
}
