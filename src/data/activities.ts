import type { Activity } from './types'
import { photo } from '@/lib/images'

function a(act: Omit<Activity, 'image'> & { image?: string }): Activity {
  return { ...act, image: act.image ?? photo('act-' + act.slug) }
}

export const activities: Activity[] = [
  a({
    slug: 'cycling-mountain-biking',
    name: 'Cycling & Mountain Biking',
    blurb: 'From the Kathmandu Valley rim to the Annapurna single-track and the Mustang high desert.',
    locations: ['Kathmandu Valley', 'Pokhara', 'Mustang', 'Chitwan'],
    season: 'Oct–May',
  }),
  a({
    slug: 'white-water-rafting',
    name: 'White-water Rafting',
    blurb: 'Grade 2–5 runs on the Trishuli, Bhote Koshi, Seti, Kali Gandaki and Sun Koshi.',
    locations: ['Trishuli', 'Bhote Koshi', 'Sun Koshi', 'Kali Gandaki'],
    season: 'Sep–Jun',
  }),
  a({
    slug: 'bungee-jumping',
    name: 'Bungee Jumping',
    blurb: 'Leap over river gorges at Kushma and the Bhote Koshi — among the tallest bungees anywhere.',
    locations: ['Kushma', 'Bhote Koshi'],
    season: 'Sep–May',
  }),
  a({
    slug: 'paragliding',
    name: 'Paragliding',
    blurb: 'Tandem flights over Phewa Lake with the Annapurnas as a backdrop — world-class thermals.',
    locations: ['Pokhara / Sarangkot'],
    season: 'Sep–May',
  }),
  a({
    slug: 'peak-climbing',
    name: 'Peak Climbing',
    blurb: 'Non-technical 6,000m trekking peaks — Island Peak, Mera Peak, Lobuche and more.',
    locations: ['Everest', 'Annapurna', 'Langtang'],
    season: 'Apr–May, Oct–Nov',
  }),
  a({
    slug: 'mountain-flights',
    name: 'Mountain Flights',
    blurb: 'An hour-long scenic flight along the Himalayan skyline to Everest and back.',
    locations: ['Kathmandu', 'Pokhara'],
    season: 'Oct–Mar',
  }),
  a({
    slug: 'jungle-safari',
    name: 'Jungle Safari',
    blurb: 'Jeep, canoe and walking safaris for rhinos, tigers and gharials in the Terai parks.',
    locations: ['Chitwan', 'Bardia', 'Koshi Tappu'],
    season: 'Oct–Mar',
  }),
  a({
    slug: 'pilgrimage-sites',
    name: 'Pilgrimage Sites',
    blurb: 'Pashupatinath, Boudhanath, Lumbini, Muktinath and Janakpur — faith across the country.',
    locations: ['Kathmandu', 'Lumbini', 'Mustang'],
    season: 'Year-round',
  }),
  a({
    slug: 'zip-lining',
    name: 'Zip-lining',
    blurb: 'One of the steepest, longest and fastest zip-lines in the world, above Pokhara.',
    locations: ['Pokhara / Sarangkot'],
    season: 'Sep–May',
  }),
  a({
    slug: 'canyoning',
    name: 'Canyoning',
    blurb: 'Abseil waterfalls and slide rock pools in the forested canyons near the Bhote Koshi.',
    locations: ['Bhote Koshi', 'Jalbire'],
    season: 'Sep–Jun',
  }),
]
