import type { Act, Connector } from '../../types'
import { act5Halls } from './halls'
import { act5Keep } from './keep'
import { act5Outdoor } from './outdoor'
import { act5Peaks } from './peaks'
import { act5Ubers } from './ubers'

/**
 * Act V graph: the climb from Harrogath to the Worldstone Chamber, the optional
 * red-portal detours and the Nihlathak halls. The four Uber areas follow the
 * chart's "Uber Portals" tile placement on the bottom row.
 */
const connectors: Connector[] = [
  // Necessary path, town to the Worldstone Chamber.
  { from: 'harrogath', to: 'bloody-foothills', necessary: true },
  { from: 'bloody-foothills', to: 'frigid-highlands', necessary: true },
  { from: 'frigid-highlands', to: 'arreat-plateau', necessary: true },
  { from: 'arreat-plateau', to: 'crystalline-passage', necessary: true },
  { from: 'crystalline-passage', to: 'glacial-trail', necessary: true },
  { from: 'glacial-trail', to: 'frozen-tundra', necessary: true },
  { from: 'frozen-tundra', to: 'ancients-way', necessary: true },
  { from: 'ancients-way', to: 'arreat-summit', necessary: true },
  { from: 'arreat-summit', to: 'worldstone-keep-1', necessary: true },
  { from: 'worldstone-keep-1', to: 'worldstone-keep-2', necessary: true },
  { from: 'worldstone-keep-2', to: 'worldstone-keep-3', necessary: true },
  { from: 'worldstone-keep-3', to: 'throne-of-destruction', necessary: true },
  { from: 'throne-of-destruction', to: 'worldstone-chamber', necessary: true },

  // Optional red-portal detours.
  { from: 'frigid-highlands', to: 'abaddon' },
  { from: 'arreat-plateau', to: 'pit-of-acheron' },
  { from: 'crystalline-passage', to: 'frozen-river' },
  { from: 'glacial-trail', to: 'drifter-cavern' },
  { from: 'frozen-tundra', to: 'infernal-pit' },
  { from: 'ancients-way', to: 'icy-cellar' },

  // The Nihlathak chain and the Uber Portals group on the bottom row.
  { from: 'harrogath', to: 'nihlathaks-temple' },
  { from: 'nihlathaks-temple', to: 'halls-of-anguish' },
  { from: 'halls-of-anguish', to: 'halls-of-pain' },
  { from: 'halls-of-pain', to: 'halls-of-vaught' },
  { from: 'halls-of-vaught', to: 'forgotten-sands' },
  { from: 'forgotten-sands', to: 'matrons-den' },
  { from: 'matrons-den', to: 'furnace-of-pain' },
  { from: 'furnace-of-pain', to: 'uber-tristram' },
]

export const act5: Act = {
  number: 5,
  roman: 'V',
  title: 'Harrogath to Baal',
  areas: [...act5Outdoor, ...act5Peaks, ...act5Keep, ...act5Halls, ...act5Ubers],
  connectors,
}
