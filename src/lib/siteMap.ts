/* One map of the site's sections. The menu, and the section bar at the top of
   each page in a section, both read from here, so a page lives in one place
   and its neighbours are always one tap away. */
export type SiteLink = { to: string; label: string }
export type SiteGroup = { label: string; links: SiteLink[] }
export type SiteSection = { id: string; label: string; groups: SiteGroup[] }

export const THINGS_TO_DO: SiteSection = {
  id: 'do',
  label: 'Things to do',
  groups: [
    {
      label: 'Things to do',
      links: [
        { to: '/activities', label: 'Experiences' },
        { to: '/events', label: 'What’s on' },
        { to: '/culture', label: 'Culture & customs' },
        { to: '/agencies', label: 'Trek agencies' },
      ],
    },
  ],
}

export const PLAN: SiteSection = {
  id: 'plan',
  label: 'Plan',
  groups: [
    {
      label: 'Before you go',
      links: [
        { to: '/trek-planner', label: 'Trek planner' },
        { to: '/when-to-go', label: 'When to go' },
        { to: '/permits', label: 'Permits & safety' },
        { to: '/prices', label: 'What things cost' },
        { to: '/readiness', label: 'Trip readiness' },
      ],
    },
    {
      label: 'Once you’re there',
      links: [
        { to: '/arrival', label: 'Arrival & visa' },
        { to: '/getting-around', label: 'Flights & buses' },
        { to: '/conditions', label: 'Nepal right now' },
        { to: '/travel-smart', label: 'Avoid scams' },
      ],
    },
  ],
}

export const SECTIONS = [THINGS_TO_DO, PLAN]

export const sectionLinks = (s: SiteSection) => s.groups.flatMap((g) => g.links)

/** The section a path belongs to, if it is one of a section's own pages. */
export function sectionFor(pathname: string): SiteSection | undefined {
  return SECTIONS.find((s) => sectionLinks(s).some((l) => l.to === pathname))
}

/** The main bar: one entry per thing a visitor comes to find. */
export const PRIMARY_NAV: SiteLink[] = [
  { to: '/explore', label: 'Destinations' },
  { to: '/journeys', label: 'Tours' },
  { to: '/?desk=flights#travel-desk', label: 'Flights' },
  { to: '/hotels', label: 'Stays' },
  { to: '/activities', label: 'Experiences' },
]

/** Everything the main bar doesn't name, listed in the menu. */
export const MENU_GROUPS: SiteGroup[] = [
  {
    label: 'Plan a route',
    links: [
      { to: '/#travel-desk', label: 'Travel desk' },
      { to: '/trips', label: 'My trips' },
      { to: '/explore?view=map', label: 'Places on the map' },
      { to: '/?ask=1', label: 'Search or ask Nepal' },
    ],
  },
  {
    label: 'Discover',
    links: [
      { to: '/explore?theme=nature', label: 'Nature' },
      { to: '/events', label: 'Events' },
      { to: '/culture#food', label: 'Food' },
      { to: '/experiences', label: 'Guided tours' },
    ],
  },
  ...PLAN.groups,
  {
    label: 'More',
    links: [
      { to: '/culture', label: 'Culture & customs' },
      { to: '/agencies', label: 'Trek agencies' },
      { to: '/plan#saved', label: 'Saved places' },
      { to: '/about', label: 'About & contact' },
    ],
  },
]
