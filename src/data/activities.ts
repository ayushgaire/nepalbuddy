import type { Activity } from './types'
import { photo } from '@/lib/images'

/**
 * Best-matching real local photo (from /public/images, Wikimedia-sourced) for each
 * activity, keyed by activity slug → destination/image slug. Strong matches where we
 * have them (the Everest scenic flight, Trishuli rafting, Chitwan safari, Lumbini);
 * a representative regional scene otherwise — always a real Nepal photo, never a
 * random placeholder. Any activity not listed falls back to its own seed.
 */
const ACTIVITY_IMAGE: Record<string, string> = {
  'sunrise-paragliding': 'phewa-lake',
  'highground-adventures': 'pokhara',
  'the-last-resort': 'act-last-resort-bungy',
  'the-cliff-nepal': 'act-cliff-kushma',
  'grg-adventure-kayaking': 'trishuli-rafting',
  'buddha-air-everest-experience': 'mountain-flight-everest',
  'himalayan-single-track': 'act-mountain-biking',
  'socialtours-cook-like-a-local': 'act-nepali-food',
  'community-homestay-panauti': 'panauti',
  'tiger-tops': 'chitwan-national-park',
  'koshi-tappu-wildlife-camp': 'koshi-tappu',
  'lumbini-development-trust': 'lumbini',
  'manakamana-cable-car': 'act-manakamana-cable-car',
  'yeti-travels': 'boudhanath-stupa',
}

function a(act: Omit<Activity, 'image'> & { image?: string }): Activity {
  const mapped = ACTIVITY_IMAGE[act.slug]
  return { ...act, image: act.image ?? photo(mapped ?? 'act-' + act.slug) }
}

/**
 * Real activities and the operator who runs each one. "Direct Book" links to the
 * most specific official booking/ticket page, or to the operator's own enquiry
 * channel (bookingKind: 'request') where reservations are taken by form, WhatsApp
 * or phone. Source directory checked 7 December 2026.
 */
export const activities: Activity[] = [
  a({
    slug: 'sunrise-paragliding',
    name: 'Tandem paragliding',
    operator: 'Sunrise Paragliding',
    location: 'Pokhara',
    description: 'A guided tandem flight over Phewa Lake and the Pokhara valley.',
    bookingUrl: 'https://sunrise-paragliding.com/contact/',
    bookingKind: 'request',
    bookingNote: 'Booking request',
    phones: [{ value: '+977 9817198617' }],
    email: 'info@sunrise-paragliding.com',
  }),
  a({
    slug: 'highground-adventures',
    name: 'Zipline & ATV rides',
    operator: 'HighGround Adventures',
    location: 'Pokhara',
    description: 'ZipFlyer Nepal and other outdoor activities above Pokhara.',
    bookingUrl: 'https://www.highgroundnepal.com/experiences',
    bookingKind: 'book',
    phones: [{ value: '+977 61 456349' }],
    whatsapp: '+977 9802859139',
    officialUrl: 'https://www.highgroundnepal.com/',
  }),
  a({
    slug: 'the-last-resort',
    name: 'Bungy, canyon swing & canyoning',
    operator: 'The Last Resort',
    location: 'Bhote Koshi, Sindhupalchok',
    description: 'Gorge adventures or an overnight package above the Bhote Koshi.',
    bookingUrl: 'https://www.thelastresort.com.np/bookings/',
    bookingKind: 'book',
    phones: [{ value: '+977 1 4700525' }],
    email: 'info@thelastresort.com.np',
    sources: [{ label: 'Sales office', url: 'https://www.thelastresort.com.np/about-us/location-of-the-last-resort/' }],
  }),
  a({
    slug: 'the-cliff-nepal',
    name: 'Bungy, swing & sky cycle',
    operator: 'The Cliff Nepal',
    location: 'Kushma, Parbat',
    description: 'A different gorge location for bungy and swings, with a bookings office in Pokhara.',
    bookingUrl: 'https://thecliffnepal.com/public/contact',
    bookingKind: 'request',
    bookingNote: 'Confirm with the provider',
    phones: [{ value: '+977 61 590900' }],
    whatsapp: '+977 9860582957',
  }),
  a({
    slug: 'grg-adventure-kayaking',
    name: 'Whitewater rafting & kayaking',
    operator: "GRG's Adventure Kayaking",
    location: 'Trishuli & other rivers',
    description: 'A Trishuli day trip, kayak instruction or a longer river itinerary.',
    bookingUrl: 'https://grgadventurekayaking.com/rafting/trisuli/',
    bookingKind: 'request',
    bookingNote: 'Booking request',
    phones: [{ value: '+977 1 4700928' }, { value: '+977 9841447561' }],
    email: 'info@grgadventurekayaking.com',
  }),
  a({
    slug: 'buddha-air-everest-experience',
    name: 'Everest scenic flight',
    operator: 'Buddha Air',
    location: 'Kathmandu departure',
    description: 'Himalayan sightseeing by plane along the Everest skyline.',
    bookingUrl: 'https://www.buddhaair.com/detail/kathmandu-to-mount-everest',
    bookingKind: 'book',
    phones: [{ value: '+977 1 5970900' }],
    email: 'u4tickets@buddhaair.com',
    officialUrl: 'https://www.buddhaair.com/',
  }),
  a({
    slug: 'himalayan-single-track',
    name: 'Guided mountain biking',
    operator: 'Himalayan Single Track',
    location: 'Kathmandu Valley & beyond',
    description: 'A guided ride, coaching or a multiday biking itinerary.',
    bookingUrl: 'https://himalayansingletrack.com/',
    bookingKind: 'request',
    bookingNote: 'Booking request',
    phones: [{ value: '+977 9823100104' }],
    email: 'himalayansingletrack@gmail.com',
  }),
  a({
    slug: 'socialtours-cook-like-a-local',
    name: 'Nepali cooking & market visit',
    operator: 'socialtours',
    location: 'Kathmandu Valley',
    description: "socialtours' Cook Like a Local — a hands-on small-group class covering dishes such as momo or dal bhat.",
    bookingUrl: 'https://socialtours.com/trip/nepali-cooking-course',
    bookingKind: 'book',
    phones: [{ value: '+977 9801123401' }],
    email: 'info@socialtours.com',
  }),
  a({
    slug: 'community-homestay-panauti',
    name: 'Newar homestay & village experiences',
    operator: 'Community Homestay Network',
    location: 'Panauti, Kavre',
    description: 'A family stay, cooking and village walks in Panauti.',
    bookingUrl: 'https://communityhomestay.com/homestays/panauti',
    bookingKind: 'book',
    phones: [{ value: '+977 9801902572' }],
    email: 'info@communityhomestay.com',
    sources: [{ label: 'Direct enquiry', url: 'https://communityhomestay.com/contact' }],
  }),
  a({
    slug: 'tiger-tops',
    name: 'Jeep safari',
    operator: 'Tiger Tops',
    location: 'Chitwan & Bardiya',
    description: 'Tharu Lodge near Chitwan and Karnali Lodge in Bardiya. Pick the park first, then ask for the safari and stay options.',
    bookingUrl: 'https://www.tigertops.com/contact/',
    bookingKind: 'request',
    bookingNote: 'Confirm with the provider',
    phones: [
      { label: 'Tharu', value: '+977 9702544402' },
      { label: 'Karnali', value: '+977 9768208306' },
    ],
    email: 'info@tigertops.com',
    sources: [
      { label: 'Tharu Lodge', url: 'https://www.tigertops.com/lodges/tharu-lodge/' },
      { label: 'Karnali Lodge', url: 'https://www.tigertops.com/lodges/karnali-lodge/' },
    ],
  }),
  a({
    slug: 'koshi-tappu-wildlife-camp',
    name: 'Wetland birding',
    operator: 'Koshi Tappu Wildlife Camp',
    location: 'Koshi Tappu, eastern Terai',
    description: 'Guided birding and wildlife packages in the reserve.',
    bookingUrl: 'https://www.koshitappu.com/contact/',
    bookingKind: 'request',
    bookingNote: 'Confirm with the provider',
    phones: [{ value: '+977 1 4226130' }],
    email: 'enquiries@theexplorenepal.com',
    officialUrl: 'https://www.koshitappu.com/',
    sources: [{ label: 'Nepal Tourism Board', url: 'https://ntb.gov.np/en/koshi-tappu-wildlife-reserve' }],
  }),
  a({
    slug: 'lumbini-development-trust',
    name: 'Maya Devi Temple & Sacred Garden',
    operator: 'Lumbini Development Trust',
    location: 'Lumbini',
    description: 'Official entry tickets to the Maya Devi Temple and Sacred Garden.',
    bookingUrl: 'https://tickets.lumbinidevtrust.gov.np/',
    bookingKind: 'book',
    phones: [{ value: '+977 71 404040' }],
    email: 'info@lumbinidevtrust.gov.np',
    officialUrl: 'https://www.lumbinidevtrust.gov.np/',
  }),
  a({
    slug: 'manakamana-cable-car',
    name: 'Cable car & pilgrimage',
    operator: 'Manakamana Cable Car',
    location: 'Kurintar to Manakamana',
    description: 'The cable-car ride up to the Manakamana temple area.',
    bookingUrl: 'https://manakamanacablecar.com/cable-car/',
    bookingKind: 'book',
    phones: [{ label: 'station', value: '+977 56 410044' }],
    sources: [{ label: 'Operator contact', url: 'https://manakamanacablecar.com/contact/' }],
  }),
  a({
    slug: 'yeti-travels',
    name: 'Private heritage & multi-city tours',
    operator: 'Yeti Travels',
    location: 'Nepal-wide',
    description: "A custom itinerary across Nepal. Won Nepal's Leading Tour Operator at the 2025 World Travel Awards.",
    bookingUrl: 'https://yetitravels.com/contact/',
    bookingKind: 'request',
    bookingNote: 'Booking request',
    phones: [{ value: '+977 1 5321234' }],
    email: 'contact@yetitravels.com.np',
    sources: [
      { label: 'Nepal itineraries', url: 'https://yetitravels.com/nepal/' },
      { label: 'Award record', url: 'https://www.worldtravelawards.com/award-nepals-leading-tour-operator-2025' },
    ],
  }),
]
