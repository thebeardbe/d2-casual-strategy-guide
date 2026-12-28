import type { Area } from '../../types'

/**
 * The Pandemonium Event levels. The reference chart has one "Uber Portals" tile;
 * here the four areas sit on the bottom row after Halls of Vaught. Their real
 * access is the red portals opened in Harrogath.
 */
export const act5Ubers: Area[] = [
  {
    id: 'forgotten-sands',
    name: 'Ubers: Forgotten Sands',
    label: 'Ubers:\nForgotten Sands',
    act: 5,
    mapType: 'fixed-enough',
    row: 2,
    column: 4,
    optional: true,
    features: [],
    entrance: ['Red portal opened in Harrogath with three of each key'],
    exit: [],
    rules: [
      {
        turn: 'fixed',
        note: 'Basically Canyon of the Magi without any tombs; Uber Duriel can be anywhere, usually near the middle',
      },
    ],
    notes: [
      'Uber portal access: open the three red portals in Harrogath with three of each key, all in the same game to avoid duplicate portals.',
      'Basically Canyon of the Magi without any tombs. Fixed enough, and Uber Duriel can be anywhere, but he is usually near the middle.',
    ],
    videoTime: 2498,
  },
  {
    id: 'matrons-den',
    name: "Ubers: Matron's Den",
    label: "Ubers:\nMatron's Den",
    act: 5,
    mapType: 'counter-clockwise',
    row: 2,
    column: 5,
    optional: true,
    features: [],
    entrance: ['Red portal opened in Harrogath with three of each key'],
    exit: [],
    rules: [{ turn: 'counter-clockwise', note: 'Go counter-clockwise from the entrance to reach Lilith' }],
    notes: [
      "Uber portal access: open the three red portals in Harrogath with three of each key, all in the same game to avoid duplicate portals. This is Matron's Den, the most complicated of the three.",
      'Go counter-clockwise to reach Lilith; she spawns in a tile left of the entrance.',
    ],
    videoTime: 2485,
  },
  {
    id: 'furnace-of-pain',
    name: 'Ubers: Furnace of Pain',
    label: 'Ubers:\nFurnace of Pain',
    act: 5,
    mapType: 'alternating-fixed',
    row: 2,
    column: 6,
    optional: true,
    features: [],
    entrance: ['Red portal opened in Harrogath with three of each key'],
    exit: [],
    variants: [
      { label: 'Follow the entrance bridge', detail: 'Walk whichever direction the entrance bridge points to reach Uber Izual' },
      { label: 'Alternating fixed level', detail: 'The route depends on which way the entrance bridge points' },
    ],
    rules: [
      {
        turn: 'alternating',
        note: 'Walk whichever direction the entrance bridge points to get to Uber Izual',
      },
    ],
    notes: [
      'Uber portal access: open the three red portals in Harrogath with three of each key, all in the same game to avoid duplicate portals.',
      'A red portal level: follow whichever direction the entrance bridge points to reach Uber Izual.',
    ],
    videoTime: 2505,
  },
  {
    id: 'uber-tristram',
    name: 'Ubers: Tristram',
    label: 'Ubers:\nTristram',
    act: 5,
    mapType: 'fixed',
    row: 2,
    column: 7,
    optional: true,
    features: [],
    entrance: ['Red portal opened in Harrogath by combining the three organs'],
    exit: [],
    rules: [{ turn: 'fixed', note: 'Fixed map' }],
    notes: [
      'Uber portal access: each mini Uber drops an organ; combine the three organs to open the red portal to Uber Tristram in Harrogath.',
      'Uber Mephisto, Diablo and Baal are all here, and the map is fixed.',
    ],
    videoTime: 2517,
  },
]
