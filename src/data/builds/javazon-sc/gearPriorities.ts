import type { GearGuide, GearPriority, SourceRef } from '../types'
import { SOURCE, src } from './sources'

const maxroll = (): SourceRef => src(SOURCE.maxrollEndgame)
const leveling = (): SourceRef => src(SOURCE.maxrollLeveling)
const guide = (at: number): SourceRef => src(SOURCE.javazonGuide, at)
const normal = (at: number): SourceRef => src(SOURCE.normal, at)
const nightmare = (at: number): SourceRef => src(SOURCE.nightmare, at)
const hell = (at: number): SourceRef => src(SOURCE.hell, at)
const rotwNormal = (at: number): SourceRef => src(SOURCE.rotwNormal, at)
const rotwNightmare = (at: number): SourceRef => src(SOURCE.rotwNightmare, at)
const d2data = (): SourceRef => src(SOURCE.d2data)

export const GEAR_PRIORITIES: GearPriority[] = [
  {
    name: '+ to Javelin and Spear, Amazon and All Skills',
    why: 'Every skill point raises Lightning Fury, Charged Strike and their synergies, and also Dodge, Avoid, Evade and Pierce. Skill gear is the most direct damage upgrade.',
    derived: true,
    sources: [maxroll(), leveling(), nightmare(504)],
  },
  {
    name: 'Increased Attack Speed',
    why: '52% is the Lightning Fury ideal, 30% the minimum, and 50% the highest Charged Strike breakpoint. Attack speed raises both damage skills faster than raw weapon damage.',
    sources: [maxroll(), leveling(), guide(968), guide(952)],
  },
  {
    name: 'Chance to Pierce',
    why: 'Razortail adds 33% piercing attack and with the Pierce skill reaches 100%, which is what makes Lightning Fury clear packs.',
    sources: [guide(662), maxroll()],
  },
  {
    name: '-x% Enemy Lightning Resistance',
    why: 'Griffon\'s Eye, lightning facets, Thunderstroke and Infinity are the way past lightning resistances and immunities. They matter more than raw skill levels against lightning-immune monsters.',
    sources: [maxroll(), hell(36), guide(1882)],
  },
  {
    name: 'Cannot Be Frozen',
    why: 'Being frozen slows throwing and running; teleport frames do not change while frozen, so CBF is mostly about attack and movement speed. Rhyme, Raven Frost, Death\'s Guard or thawing potions cover it.',
    sources: [guide(1263), rotwNormal(7431), hell(64)],
  },
  {
    name: 'Resistances',
    why: 'Fire and lightning come first, and Maxroll Hardcore wants cold, fire and lightning at 75% before Nightmare and Hell. Thawing and antidote potions add 50 resistance for 30 seconds.',
    sources: [leveling(), hell(17), hell(64)],
  },
  {
    name: 'Faster Run/Walk early',
    why: 'The first points of faster run/walk are the most valuable while leveling, and Stealth at 17 is the classic source.',
    sources: [normal(3201), rotwNormal(2278)],
  },
  {
    name: 'Mana sustain',
    why: 'Mana per kill on Lore and Tir runes, mana steal on javelins and an Insight mercenary keep Lightning Fury throwing. Insight solves mana once you have it.',
    sources: [nightmare(492), maxroll(), nightmare(470)],
  },
  {
    name: 'Life and Vitality',
    why: 'Every spare stat and gear affix goes into life; Vitality gives 3 life per point and is the dump stat for the whole build.',
    sources: [guide(294), guide(608), maxroll()],
  },
  {
    name: 'Faster Cast Rate and Faster Hit Recovery',
    why: 'FCR only speeds up Teleport because the Amazon has poor cast frames, with 68% the Standard target and 99% on Magic Find. FHR aims at the 32% breakpoint.',
    sources: [maxroll(), guide(493)],
  },
  {
    name: 'Filler stats on jewellery and charms',
    why: 'Life, mana, Dexterity and Strength on rings, amulets and charms fill gaps until the real items arrive. Resistance and life small charms are the budget filler.',
    sources: [guide(1171), guide(1202)],
  },
  {
    name: 'Quantity and Replenish Quantity',
    why: 'Javelin stacks run out quickly, so Replenish Quantity on javelins and a second stack in the inventory or cube keep you throwing. Selling a white javelin stack and buying it back refills it.',
    sources: [maxroll(), guide(591), normal(2117), rotwNormal(7422)],
  },
  {
    name: 'Magic find in small amounts',
    why: 'The first points of magic find pay for themselves while leveling, so cheap early magic find is fine even though it is a low priority for damage.',
    sources: [normal(2905)],
  },
]

export const KEEP: string[] = [
  'Amazon-only javelins: Maiden Javelin (level 17, 33 Str / 47 Dex, 120 stack), Ceremonial Javelin (level 26, 25 Str / 109 Dex, 120 stack) and Matriarchal Javelin (level 48, 107 Str / 151 Dex, 120 stack). Keep any with +Javelin and Spear skills or increased attack speed, and use plain ones as imbue targets.',
  'Throwing spears have a longer throw and a bigger stack than basic Javelins, so keep a stack as a backup when you run out of quantity.',
  'Sockets for runewords must be white or grey, never blue magic. Keep 2-socket Studded Leather for Stealth, 2-socket Quilted Armor for Smoke, 3-socket Breast Plate or Mage Plate for Peace and Treachery, and 4-socket Dusk Shroud or Archon Plate for Enigma and Chains of Honor.',
  'Shield bases: 2-socket Bone Shield (25 Str) for Rhyme, 3-socket Bone (25 Str), Large (34 Str) or Kite Shield (47 Str) for Ancient\'s Pledge, 2-socket Grim Shield (58 Str, level 25) for Rhyme, 4-socket Monarch (156 Str, level 54) for Spirit, 3-socket Troll Nest (106 Str, level 57) for Sanctuary, and 2-socket Round Shield (53 Str, level 25) for Moser\'s Blessed Circle.',
  'Helm bases: 2-socket Cap (0 Str) or War Hat (20 Str, level 22) for Lore, and any 2-socket or 3-socket white helm for Ral, Ort and Tal resistance runes.',
  'Weapon bases for the mercenary: 4-socket polearms or spears for Insight and Infinity, such as Giant Thresher (188 Str / 140 Dex, level 66), Thresher (152 Str / 118 Dex, level 53) or Cryptic Axe (165 Str / 103 Dex, level 59), plus a 5-socket Crystal Sword (43 Str) for Call to Arms.',
  'Charms: any Small Charm with life, mana or resistances, Shimmering small charms, +1 Javelin and Spear grand charms, and Gheed\'s Fortune.',
  'Keep the swap items forever: Wand of Lower Resistance and Staff of Teleportation, then add a Call to Arms or Spirit swap later.',
  'Cube recipe reminder: one chipped gem plus one Ort rune repairs and recharges a charged item, which refills the Lower Resist wand and the teleport staff. Selling a white javelin stack and buying it back also refills its quantity.',
]

export const KEEP_SOURCES: SourceRef[] = [
  maxroll(),
  leveling(),
  guide(424),
  guide(591),
  guide(662),
  guide(929),
  guide(1171),
  normal(1663),
  normal(2117),
  nightmare(1014),
  rotwNormal(7422),
  rotwNightmare(9136),
  d2data(),
]

export const GEAR_GUIDE: GearGuide = {
  title: 'What makes gear good',
  hint: 'The stats that matter on javelins, shields, armour and jewellery, and which bases to keep.',
  intro: 'Check new gear against these stats first, then keep the javelin and runeword bases your plan still needs.',
  priorities: GEAR_PRIORITIES,
  keepTitle: 'Which javelins and gear to keep',
  keepIntro: 'Keep these javelin, shield, armour and mercenary bases for your lightning skills and resistance crafts.',
  keep: KEEP,
  keepSources: KEEP_SOURCES,
}
