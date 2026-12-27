// Where you sleep and how high it is, keyed by the `base` names our day-by-day
// routes use (data/starterTrips). Each figure is one our routes or destination
// records already state for that village, except where `source` says otherwise.
// A name that is missing, or offers two places ("A / B"), stays unknown: the
// pacing check says so rather than guessing.

import { SOURCES, type PlanningSource } from './planningSources'

export const SLEEP_ALTITUDES: Record<string, { m: number; source?: PlanningSource }> = {
  // Everest region
  Phakding: { m: 2610 },
  'Namche Bazaar': { m: 3440 },
  Tengboche: { m: 3860 },
  Dingboche: { m: 4410 },
  Lobuche: { m: 4940 },
  'Gorak Shep': { m: 5164, source: SOURCES.gorakshep },
  Dole: { m: 4040 },
  Machhermo: { m: 4470 },
  Gokyo: { m: 4790 },
  // Annapurna
  Chame: { m: 2670 },
  'Upper Pisang': { m: 3300 },
  Manang: { m: 3540 },
  'Yak Kharka': { m: 4050 },
  'Thorong High Camp': { m: 4850 },
  Muktinath: { m: 3800 },
  Ghandruk: { m: 1990 },
  Chhomrong: { m: 2170 },
  'Annapurna Base Camp': { m: 4130 },
  Ghorepani: { m: 2870 },
  Tadapani: { m: 2610 },
  'High Camp': { m: 3580 },
  'Khopra Danda (community lodge)': { m: 3660 },
  'Tilicho Base Camp': { m: 4150 },
  Banskharka: { m: 1170 },
  Nangi: { m: 2300 },
  'Mohare Danda (community lodge)': { m: 3300 },
  // Langtang and Gosaikunda
  Syabrubesi: { m: 1470 },
  'Langtang village': { m: 3430 },
  'Kyanjin Gompa': { m: 3870 },
  Dhunche: { m: 1960 },
  'Sing Gompa (Chandanbari)': { m: 3330 },
  Gosaikunda: { m: 4380 },
  // Manaslu and Tsum
  Samagaun: { m: 3530 },
  Samdo: { m: 3860 },
  'Dharamsala (Larkya Phedi)': { m: 4460 },
  Chhokangparo: { m: 3010 },
  'Mu Gompa': { m: 3700 },
  // Mustang
  Jomsom: { m: 2720 },
  'Tsarang (Charang)': { m: 3560 },
  'Lo Manthang': { m: 3840 },
  // Dolpo
  Dunai: { m: 2140 },
  Ringmo: { m: 3600 },
}
