import type { Area } from '../../types'

/** The Nihlathak chain under Harrogath: Temple, Anguish, Pain and Vaught. */
export const act5Halls: Area[] = [
  {
    id: 'nihlathaks-temple',
    name: "Nihlathak's Temple",
    label: "Nihlathak's\nTemple",
    act: 5,
    mapType: 'fixed',
    row: 2,
    column: 0,
    optional: true,
    features: ['Boss: Pindleskin'],
    entrance: ['From Harrogath'],
    exit: ['Halls of Anguish'],
    rules: [
      {
        turn: 'fixed',
        note: 'Same every time; the exit is in the upper right, guarded by Pindleskin',
      },
    ],
    notes: [
      'After you free Anya, she opens a portal in Harrogath that leads here.',
      'The exit is always in the upper right, guarded by the super unique Pindleskin.',
    ],
    areaLevels: [{ normal: 32, nightmare: 63, hell: 83 }],
    videoTime: 2397,
    example: '/examples/nihlathaks-temple.webp',
  },
  {
    id: 'halls-of-anguish',
    name: 'Halls of Anguish',
    label: 'Halls of\nAnguish',
    act: 5,
    mapType: 'fixed-enough',
    row: 2,
    column: 1,
    optional: true,
    features: ['4 Tiles (usually a shiny chest too)'],
    entrance: ["From Nihlathak's Temple"],
    exit: ['Halls of Pain, 3 possible exits'],
    variants: [
      { label: 'Four tiles', detail: 'You enter in the middle; the other tiles can each be one of two options' },
      { label: 'Three exit spots', detail: 'The exit can be in one of three places, and there are about 24 ways the map can generate' },
    ],
    rules: [
      {
        turn: 'fixed',
        note: 'Four tiles: you enter in the middle and the exit is in one of three possible spots',
      },
    ],
    notes: [
      'There are about 24 ways this map can generate, but it is fixed enough: read the marked tiles.',
      'One spot is usually an arrow, but if it is a blob, follow the blob to the exit; the other is usually an arrow, but a double shake weight thing marks the exit tile; if both are plain arrows, the exit is up top.',
    ],
    areaLevels: [{ normal: 33, nightmare: 63, hell: 83 }],
    videoTime: 2407,
    example: '/examples/halls-of-anguish.webp',
  },
  {
    id: 'halls-of-pain',
    name: 'Halls of Pain',
    label: 'Halls of\nPain',
    act: 5,
    mapType: 'fixed-enough',
    row: 2,
    column: 2,
    optional: true,
    waypoint: {
      where: 'In one of the rooms; the waypoint room layout tells you the route to Halls of Vaught',
    },
    features: [],
    entrance: ['From Halls of Anguish'],
    exit: ['Halls of Vaught'],
    variants: [
      { label: 'At least 12 layouts', detail: 'The map varies a lot, but only three waypoint-room paths matter' },
      { label: 'Three paths', detail: 'Each of the three waypoint-room layouts fixes the route to Halls of Vaught' },
    ],
    rules: [
      {
        turn: 'fixed',
        note: 'Fixed enough: the waypoint room layout decides the route to Halls of Vaught',
      },
    ],
    notes: [
      'People say there are three maps, but the video found at least 12 variations; only three paths matter.',
      'Waypoint room in a hallway: the exit is over there every time, and you go to the lower left to get there.',
      'Waypoint in the room with six pillars: go over to the left corner.',
      'Waypoint in the other hallway layout: head straight until you see the entrance, then head directly to the upper right edge to get to the next level.',
    ],
    areaLevels: [{ normal: 34, nightmare: 64, hell: 84 }],
    videoTime: 2433,
    example: '/examples/halls-of-pain.webp',
  },
  {
    id: 'halls-of-vaught',
    name: 'Halls of Vaught',
    label: 'Halls of\nVaught',
    act: 5,
    mapType: 'alternating-fixed',
    row: 2,
    column: 3,
    optional: true,
    features: ['Boss: Nihlathak', 'Quest: Betrayal of Harrogath', '4 possible layouts'],
    entrance: ['From Halls of Pain'],
    exit: [],
    variants: [
      { label: 'Four layouts', detail: 'Nihlathak sits in a different corner for each one' },
      { label: 'Read the eyes', detail: 'The little eyes point the way to Nihlathak in every layout' },
    ],
    rules: [
      {
        turn: 'alternating',
        note: 'One of four layouts; Nihlathak is in a different corner each time',
      },
    ],
    notes: [
      'Look for the little eyes: each of the four layouts puts the eyes in a different place, and they point the way to Nihlathak.',
    ],
    areaLevels: [{ normal: 36, nightmare: 64, hell: 84 }],
    videoTime: 2464,
    example: '/examples/halls-of-vaught.webp',
  },
]
