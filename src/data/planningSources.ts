// The outside sources behind the trek planner. `checked` is the day the page
// was read; change it only after reading the page again.

export interface PlanningSource {
  name: string
  url: string
  checked: string
}

const CHECKED = '2026-12-26'
const CHECKED_27 = '2026-12-27'
const NTB = 'https://ntb.gov.np/en/plan-your-trip'

export const SOURCES = {
  parkFees: { name: 'Nepal Tourism Board: park entry fees', url: `${NTB}/before-you-come/park-entry-fees`, checked: CHECKED_27 },
  tims: { name: 'Nepal Tourism Board: TIMS card', url: 'https://ntb.gov.np/plan-your-trip/before-you-come/tims-card', checked: CHECKED_27 },
  restricted: { name: 'Department of Immigration: trekking routes and permit fees', url: 'https://immigration.gov.np/trekking-route-and-permit-fee', checked: CHECKED_27 },
  visaFees: { name: 'Department of Immigration: visa fees', url: 'https://immigration.gov.np/visa-fees-and-documents', checked: CHECKED_27 },
  ntbSafety: { name: 'Nepal Tourism Board: safety in the mountains', url: `${NTB}/before-you-come/safety-in-the-mountains`, checked: CHECKED },
  ntbClimate: { name: 'Nepal Tourism Board: climate', url: `${NTB}/about-nepal/climate`, checked: CHECKED },
  cdc: {
    name: 'CDC Yellow Book: high-altitude travel',
    url: 'https://www.cdc.gov/yellow-book/hcp/environmental-hazards-risks/high-altitude-travel-and-altitude-illness.html',
    checked: CHECKED,
  },
  fcdo: {
    name: 'UK government travel advice: Nepal safety',
    url: 'https://www.gov.uk/foreign-travel-advice/nepal/safety-and-security',
    checked: CHECKED,
  },
  gorakshep: { name: 'Wikipedia: Gorakshep', url: 'https://en.wikipedia.org/wiki/Gorakshep', checked: CHECKED },
} satisfies Record<string, PlanningSource>
