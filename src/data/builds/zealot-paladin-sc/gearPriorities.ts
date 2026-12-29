import type { GearGuide, GearPriority, SourceRef } from '../types'
import { SOURCE, src } from './sources'

const maxroll = () => src(SOURCE.maxrollZealot)
const maxrollLeveling = () => src(SOURCE.maxrollLeveling)
const guide = (at: number) => src(SOURCE.zealotGuide, at)
const paladinLeveling = (at: number) => src(SOURCE.paladinLeveling, at)
const normal = (at: number) => src(SOURCE.normal, at)

export const GEAR_PRIORITIES: GearPriority[] = [
  {
    name: 'Increased Attack Speed (IAS)',
    why: 'Attack speed drives your Zeal breakpoints, and the weapon base sets them. Faster swings mean more Zeal hits and damage.',
    derived: true,
    sources: [maxroll(), guide(739), paladinLeveling(473)],
  },
  {
    name: 'Weapon damage',
    why: 'Your weapon is the biggest damage upgrade. Pick the highest damage one-hand weapon you can swing fast, and do not trade speed for sheet damage.',
    derived: true,
    sources: [guide(495), guide(739), maxroll()],
  },
  {
    name: 'Crushing Blow',
    why: 'Chunks bosses and elites, and works with Smite. Look for Goblin Toe, Blood Crafted Gloves, Duress, Guillaume\'s Face and Gore Rider.',
    derived: true,
    sources: [guide(486), guide(539), guide(958), maxroll()],
  },
  {
    name: 'Deadly Strike',
    why: 'Doubles physical hit damage and pairs well with fast Zeal swings. Look for Gore Rider, Guillaume\'s Face and Highlord\'s Wrath.',
    derived: true,
    sources: [guide(468), guide(486), guide(539), maxroll()],
  },
  {
    name: 'Open Wounds',
    why: 'Adds damage over time and helps against bosses. Shows up on Gore Rider and Duress.',
    derived: true,
    sources: [guide(539), guide(753), maxroll()],
  },
  {
    name: 'Life and mana leech',
    why: 'Fast hits keep your life and mana up. A dual leech ring is ideal; otherwise look for life leech on rings, amulets or crafted gloves.',
    derived: true,
    sources: [guide(472), guide(532), maxroll()],
  },
  {
    name: 'Cannot Be Frozen',
    why: 'Getting chilled slows your Zeal swings and movement. Rhyme, Raven Frost, Duriel\'s Shell and Spirit Shroud are easy sources.',
    derived: true,
    sources: [guide(520), guide(773), guide(776), guide(855), maxroll()],
  },
  {
    name: 'Resistances',
    why: 'Fire and lightning hurt most early and mid game, so cap those first and then cold and poison. Aim for 75 in each and stack extra for Hell.',
    derived: true,
    sources: [maxrollLeveling(), maxroll(), guide(906)],
  },
  {
    name: 'Faster Hit Recovery (FHR)',
    why: 'Helps you recover from hits instead of staying locked in place. Aim for 48% later once damage and resistances are set.',
    derived: true,
    sources: [maxroll(), guide(486), paladinLeveling(473)],
  },
  {
    name: 'Faster Run/Walk',
    why: 'Faster boots save time between packs and bosses, especially before Enigma. Look for Faster Run/Walk with resistances or life.',
    derived: true,
    sources: [maxrollLeveling(), guide(947), paladinLeveling(502)],
  },
  {
    name: '+Skills for Fanaticism, Zeal and Sacrifice',
    why: 'Extra levels make Fanaticism, Zeal and Sacrifice stronger. Scepters, amulets, circlets and Lore are the easiest early sources.',
    derived: true,
    sources: [maxroll(), guide(588)],
  },
  {
    name: 'Attack Rating',
    why: 'Zeal has to hit to deal damage, so Attack Rating matters. Angelic rings and amulet are a cheap early boost; ring mods and charms help later.',
    derived: true,
    sources: [guide(820), guide(371), paladinLeveling(476), maxroll()],
  },
  {
    name: 'Faster Cast Rate (FCR) for Teleport swap',
    why: 'Zeal does not use FCR, so ignore it on your main weapon. Only chase FCR for a Teleport swap, with 48% as the target.',
    derived: true,
    sources: [maxroll(), guide(57)],
  },
]

export const SCEPTERS: string[] = [
  'Buy a plain white Scepter from Akara after the Den of Evil early on.',
  'Keep magic or rare Scepters with +Paladin skills, +Combat skills, +Holy Fire, +Zeal or +Fanaticism.',
  'Weapon damage and attack speed matter more than Faster Cast Rate on a Scepter.',
  'Reroll magic Scepters with chipped gems once you have the Horadric Cube, and keep anything with +skills.',
]

export const SCEPTER_SOURCES: SourceRef[] = [
  maxrollLeveling(),
  normal(524),
  paladinLeveling(457),
  maxroll(),
  guide(739),
  src(SOURCE.maxrollLeveling, undefined, {
    derived: true,
    note: 'Specific +skills Scepter picks are inferred from generic Scepter advice.',
  }),
]

export const GEAR_GUIDE: GearGuide = {
  title: 'What makes gear good',
  hint: 'The stats that matter on weapons, armour and jewellery, and which bases to keep.',
  intro: 'Check new gear against these stats first, then keep the bases your runewords still need.',
  priorities: GEAR_PRIORITIES,
  keepTitle: 'Which scepters to keep',
  keepIntro: 'Keep these scepters for Holy Fire leveling and later +skills.',
  keep: SCEPTERS,
  keepSources: SCEPTER_SOURCES,
}
