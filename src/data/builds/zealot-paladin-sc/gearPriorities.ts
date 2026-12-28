import type { GearPriority, SourceRef } from '../types'
import { SOURCE, src } from './sources'

const maxroll = () => src(SOURCE.maxrollZealot)
const maxrollLeveling = () => src(SOURCE.maxrollLeveling)
const guide = (at: number) => src(SOURCE.zealotGuide, at)
const paladinLeveling = (at: number) => src(SOURCE.paladinLeveling, at)
const normal = (at: number) => src(SOURCE.normal, at)

export const GEAR_PRIORITIES: GearPriority[] = [
  {
    name: 'Increased Attack Speed (IAS)',
    why: 'Attack speed drives your Zeal breakpoints and the weapon base changes the breakpoint. Faster swings mean more Zeal hits and more damage.',
    derived: true,
    sources: [maxroll(), guide(739), paladinLeveling(473)],
  },
  {
    name: 'Weapon damage',
    why: 'Your weapon is the biggest damage upgrade. Pick the highest damage one-hand weapon you can swing fast and do not trade attack speed for a little sheet damage.',
    derived: true,
    sources: [guide(495), guide(739), maxroll()],
  },
  {
    name: 'Crushing Blow',
    why: 'Crushing Blow chunks bosses and elites and works with Smite. Goblin Toe, Blood Crafted Gloves, Duress, Guillaume\'s Face and Gore Rider all bring it.',
    derived: true,
    sources: [guide(486), guide(539), guide(958), maxroll()],
  },
  {
    name: 'Deadly Strike',
    why: 'Deadly Strike doubles your physical hit damage and pairs well with fast Zeal swings. Look for it on Gore Rider, Guillaume\'s Face and Highlord\'s Wrath.',
    derived: true,
    sources: [guide(468), guide(486), guide(539), maxroll()],
  },
  {
    name: 'Open Wounds',
    why: 'Open Wounds adds damage over time and helps against bosses. It shows up on Gore Rider and Duress.',
    derived: true,
    sources: [guide(539), guide(753), maxroll()],
  },
  {
    name: 'Life and mana leech',
    why: 'You hit fast and hard, so leech keeps your life and mana up. A dual leech ring is ideal; otherwise take life leech on rings, amulets or crafted gloves.',
    derived: true,
    sources: [guide(472), guide(532), maxroll()],
  },
  {
    name: 'Cannot Be Frozen',
    why: 'Getting chilled slows your Zeal swings and movement. Rhyme, Raven Frost, Duriel\'s Shell and Spirit Shroud are easy ways to get it.',
    derived: true,
    sources: [guide(520), guide(773), guide(776), guide(855), maxroll()],
  },
  {
    name: 'Resistances',
    why: 'Fire and lightning hurt most early and mid game, so cap those first and then bring cold and poison up. Aim for 75 in each and stack extra for Hell.',
    derived: true,
    sources: [maxrollLeveling(), maxroll(), guide(906)],
  },
  {
    name: 'Faster Hit Recovery (FHR)',
    why: 'FHR helps you recover from hits instead of staying locked in place. Aim for 48% later once your damage and resistances are set.',
    derived: true,
    sources: [maxroll(), guide(486), paladinLeveling(473)],
  },
  {
    name: 'Faster Run/Walk',
    why: 'Faster boots save time between packs and bosses, especially before Enigma. Look for Faster Run/Walk with resistances or life on boots.',
    derived: true,
    sources: [maxrollLeveling(), guide(947), paladinLeveling(502)],
  },
  {
    name: '+Skills for Fanaticism, Zeal and Sacrifice',
    why: 'Extra skill levels make Fanaticism, Zeal and Sacrifice stronger. Scepters, amulets, circlets and Lore are the easiest early sources.',
    derived: true,
    sources: [maxroll(), guide(588)],
  },
  {
    name: 'Attack Rating',
    why: 'Zeal has to hit to deal damage, so Attack Rating matters. Angelic rings and amulet are a cheap early boost, and ring mods or charms help later.',
    derived: true,
    sources: [guide(820), guide(371), paladinLeveling(476), maxroll()],
  },
  {
    name: 'Faster Cast Rate (FCR) only for Teleport swap',
    why: 'Zeal does not use FCR, so ignore it on your main weapon. Only chase FCR for a Teleport swap, where 48% is the target.',
    derived: true,
    sources: [maxroll(), guide(57)],
  },
]

export const SCEPTERS: string[] = [
  'Plain white Scepters from Akara are fine early; buy one after the Den of Evil and equip it.',
  'Magic or rare Scepters with +Paladin skills, +Combat skills, +Holy Fire, +Zeal or +Fanaticism are worth keeping.',
  'Weapon damage and attack speed matter more than Faster Cast Rate on a Scepter.',
  'Ignore Faster Cast Rate on a Zealot\'s main weapon because Zeal does not use it; 48% FCR is only a Teleport swap target.',
  'Reroll magic Scepters with chipped gems once you have the Horadric Cube, and keep anything that rolls +skills.',
]

export const SCEPTER_SOURCES: SourceRef[] = [
  maxrollLeveling(),
  normal(524),
  paladinLeveling(457),
  maxroll(),
  guide(739),
  src(SOURCE.maxrollLeveling, undefined, {
    derived: true,
    note: 'The specific +Paladin, +Combat, +Holy Fire, +Zeal and +Fanaticism Scepter picks are inferred from generic Scepter +skills advice and this build\'s skill plan.',
  }),
]
