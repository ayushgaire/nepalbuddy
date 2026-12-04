import type { Hotel } from './types'
import { photo } from '@/lib/images'

function h(hotel: Omit<Hotel, 'image'> & { image?: string }): Hotel {
  return { ...hotel, image: hotel.image ?? photo('hotel-' + hotel.slug) }
}

/**
 * Rates are approximate published prices and change by season.
 * Book direct with the property.
 */
export const hotels: Hotel[] = [
  h({ slug: 'yak-and-yeti', name: 'Hotel Yak & Yeti', location: 'Kathmandu', tier: 'Luxury', rating: 4.4, pricePerNight: 140, blurb: 'A landmark five-star in a former Rana palace with gardens and a casino.' }),
  h({ slug: 'dwarikas', name: "Dwarika's Hotel", location: 'Kathmandu', tier: 'Luxury', rating: 4.7, pricePerNight: 240, blurb: 'A heritage boutique hotel preserving traditional Newari woodcraft.' }),
  h({ slug: 'fish-tail-lodge', name: 'Fish Tail Lodge', location: 'Pokhara', tier: 'Resort', rating: 4.3, pricePerNight: 110, blurb: 'A lakeside resort reached by raft, facing Machapuchare across Phewa.' }),
  h({ slug: 'hotel-everest-view', name: 'Hotel Everest View', location: 'Everest / Khumbu', tier: 'Luxury', rating: 4.4, pricePerNight: 200, blurb: 'One of the highest-placed hotels in the world, with Everest from the terrace.' }),
  h({ slug: 'hyatt-regency-kathmandu', name: 'Hyatt Regency Kathmandu', location: 'Kathmandu', tier: 'Luxury', rating: 4.5, pricePerNight: 160, blurb: 'A resort-style five-star beside Boudhanath Stupa.' }),
  h({ slug: 'temple-tree-pokhara', name: 'Temple Tree Resort & Spa', location: 'Pokhara', tier: 'Boutique', rating: 4.5, pricePerNight: 95, blurb: 'A calm lakeside boutique resort with a pool, a short walk from the strip.' }),
  h({ slug: 'gokarna-forest', name: 'Gokarna Forest Resort', location: 'Kathmandu', tier: 'Resort', rating: 4.3, pricePerNight: 130, blurb: 'A golf resort inside a protected forest on the valley edge.' }),
  h({ slug: 'barahi-pokhara', name: 'Hotel Barahi', location: 'Pokhara', tier: 'Mid-range', rating: 4.3, pricePerNight: 75, blurb: 'A reliable lakeside favourite in the heart of Pokhara.' }),
  h({ slug: 'kgh-thamel', name: 'Kathmandu Guest House', location: 'Kathmandu', tier: 'Mid-range', rating: 4.2, pricePerNight: 55, blurb: 'The historic heart of Thamel, a garden oasis among the backpacker lanes.' }),
  h({ slug: 'tiger-tops', name: 'Tiger Tops Tharu Lodge', location: 'Chitwan', tier: 'Lodge', rating: 4.6, pricePerNight: 180, blurb: 'A pioneering jungle lodge with ethical elephant experiences.' }),
  h({ slug: 'green-mansions-chitwan', name: 'Green Mansions Jungle Resort', location: 'Chitwan', tier: 'Resort', rating: 4.3, pricePerNight: 70, blurb: 'A forest-edge resort near Sauraha for jeep and canoe safaris.' }),
  h({ slug: 'kasara-chitwan', name: 'Kasara Resort', location: 'Chitwan', tier: 'Luxury', rating: 4.6, pricePerNight: 150, blurb: 'A design-led luxury resort with private-pool villas beside the park.' }),
  h({ slug: 'the-pavilions-himalayas', name: 'The Pavilions Himalayas', location: 'Pokhara', tier: 'Luxury', rating: 4.7, pricePerNight: 220, blurb: 'An eco-luxury farm resort in a valley with Annapurna views.' }),
  h({ slug: 'mustang-resort-jomsom', name: 'Hotel Mustang Resort', location: 'Jomsom / Mustang', tier: 'Mid-range', rating: 4.1, pricePerNight: 60, blurb: 'A comfortable base in the windy Kali Gandaki valley for Muktinath.' }),
  h({ slug: 'old-inn-bandipur', name: 'The Old Inn', location: 'Bandipur', tier: 'Boutique', rating: 4.5, pricePerNight: 65, blurb: 'A restored Newari townhouse on Bandipur\'s car-free bazaar.' }),
  h({ slug: 'summit-hotel-patan', name: 'Summit Hotel', location: 'Lalitpur', tier: 'Mid-range', rating: 4.2, pricePerNight: 70, blurb: 'A long-standing garden hotel with Himalayan views above Patan.' }),
]
