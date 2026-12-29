import type { GearGuide, GearPriority, SourceRef } from '../types'
import { SOURCE, src } from './sources'

const maxroll = (): SourceRef => src(SOURCE.maxrollLightningStrike)
const leveling = (): SourceRef => src(SOURCE.maxrollLeveling)
const guide = (at: number): SourceRef => src(SOURCE.javazonGuide, at)
const normal = (at: number): SourceRef => src(SOURCE.normal, at)
const nightmare = (at: number): SourceRef => src(SOURCE.nightmare, at)
const hell = (at: number): SourceRef => src(SOURCE.hell, at)
const ubersPrep1 = (at: number): SourceRef => src(SOURCE.ubersPrep1, at)
const ubersPrep2 = (at: number): SourceRef => src(SOURCE.ubersPrep2, at)
const d2data = (): SourceRef => src(SOURCE.d2data)

export const GEAR_PRIORITIES: GearPriority[] = [
  {
    name: '+ to Javelin and Spear, Amazon and All Skills',
    why: 'Every skill point raises Charged Strike, Lightning Strike and their synergies. Skill gear is the most direct damage upgrade.',
    derived: true,
    sources: [maxroll(), leveling(), hell(753), hell(1173)],
  },
  {
    name: '-x% to Enemy Lightning Resistance',
    why: 'Infinity, Griffon\'s Eye, lightning facets, Thunderstroke, Plague on the mercenary and Crack of the Heavens are how you get through high lightning resistance and immunities.',
    sources: [maxroll(), hell(753), hell(5204)],
  },
  {
    name: 'Increased Attack Speed',
    why: '50% is the highest Charged Strike breakpoint with javelins; the Starter variant wants 95% ideal and 50% minimum, and the Ubers variant lists 48%.',
    sources: [maxroll(), leveling(), hell(100)],
  },
  {
    name: 'Lightning resistance and damage reduction for Ubers',
    why: "Stack lightning resistance highest for Uber Mephisto with Thundergod's Vigor, a Fade pre-buff, a lightning resistance amulet and boots.",
    sources: [maxroll(), hell(1229), ubersPrep1(1601)],
  },
  {
    name: 'Cannot Be Frozen',
    why: "Cheap sources are dual Death's, Rhyme, Hearth or Raven Frost; dropping it cost real deaths during Ubers prep.",
    sources: [normal(10172), normal(9708), ubersPrep2(1704)],
  },
  {
    name: 'Faster Run/Walk early',
    why: 'Stealth at 17 is the classic source, and faster run/walk is the biggest early kiting and survival stat.',
    sources: [normal(2523), leveling()],
  },
  {
    name: 'Life and Vitality',
    why: 'Every spare attribute point and free affix goes into life; Vitality gives 3 life per point.',
    sources: [guide(294), guide(608), leveling()],
  },
  {
    name: 'Mana sustain',
    why: 'Mana per kill on Lore and Tir runes, Insight on the mercenary and mana steal on javelins keep Charged Strike and Lightning Strike throwing.',
    sources: [normal(1292), nightmare(1556), maxroll()],
  },
  {
    name: 'Faster Cast Rate only for Teleport',
    why: 'FCR only speeds up Teleport because the damage skills use attack speed; 68% is the Standard breakpoint.',
    sources: [maxroll(), guide(493)],
  },
  {
    name: 'Faster Hit Recovery',
    why: 'Maxroll lists 32% as the minimum faster hit recovery target.',
    sources: [maxroll()],
  },
  {
    name: 'Crushing Blow and Open Wounds only for the Impale Uber style',
    why: 'Hone Sundan has 45% Crushing Blow if you want to use Impale on an Uber boss; otherwise Charged Strike handles them.',
    sources: [hell(4553), ubersPrep1(1836)],
  },
  {
    name: 'Replenish Quantity and a second javelin stack',
    why: 'Javelin stacks run out, so keep a second stack and refill by selling a white stack to a vendor and buying it back; the 2023 run cycled 2 to 3 shopped stacks.',
    sources: [guide(985), normal(6033), maxroll()],
  },
  {
    name: 'Magic find in small amounts',
    why: 'The 2023 run sat on 40% to 105% magic find found incidentally; it is a bonus, not a target.',
    sources: [normal(13485)],
  },
]

export const KEEP: string[] = [
  'Amazon javelins: Maiden Javelin (level 17, 33 Str / 47 Dex, 120 stack), Ceremonial Javelin (level 26, 25 Str / 109 Dex) and Matriarchal Javelin (level 48, 107 Str / 151 Dex). Keep any with +Javelin and Spear skills or increased attack speed, and use plain ones as imbue targets.',
  'Spear bases for self-wielded Infinity: Matriarchal Spear (114 Str / 142 Dex, level 45) and Maiden Spear (54 Str / 40 Dex, level 14); a 4-socket base is needed and Infinity needs rune level 63.',
  'Javelin keep list: Titan\'s Revenge, Thunderstroke, any rare with +Javelin and Spear skills and increased attack speed, and Javelin of Quickness.',
  'Shield bases (white or grey only): 2-socket Bone Shield (25 Str) for Rhyme, 3-socket Bone (25 Str), Large (34 Str) or Kite Shield (47 Str) for Ancient\'s Pledge, 2-socket Round Shield (53 Str, level 25) for Moser\'s Blessed Circle, 4-socket Monarch (156 Str, level 54) for Spirit or Stormshield, and 3-socket Troll Nest (106 Str, level 57) for Sanctuary.',
  'Armour bases: 2-socket Studded Leather (27 Str) for Stealth, 3-socket Breast Plate (30 Str) for Peace, 3-socket Mage Plate (55 Str, level 25) for Treachery, 2-socket Quilted Armor (12 Str) for Smoke, and 4-socket Dusk Shroud (77 Str, level 49) or Archon Plate (103 Str, level 63) for Enigma and Chains of Honor.',
  'Helm bases: 2-socket Cap (0 Str) or War Hat (20 Str, level 22) for Lore, 3-socket Mask (23 Str), Crown (55 Str), Great Helm (63 Str) or Winged Helm (115 Str, level 25) for Shael, Io helm runewords, and a white Crown for the socket quest.',
  'Mercenary weapon bases: 4-socket polearms or spears for Insight and Infinity, such as Giant Thresher (188 Str / 140 Dex, level 66), Thresher (152 Str / 118 Dex, level 53), Cryptic Axe (165 Str / 103 Dex, level 59) or Poleaxe (62 Str); 3-socket Phase Blade (25 Str / 136 Dex, level 54) for Plague; 5-socket Crystal Sword (43 Str) for Call to Arms.',
  'Charms: any small charm with life, mana or resistances, Shimmering small charms, +1 Javelin and Spear grand charms, Gheed\'s Fortune, Hellfire Torch, Annihilus and Crack of the Heavens.',
  'Keep the swap items forever: Wand of Lower Resistance and Staff of Teleportation, then add Call to Arms or a Spirit swap later.',
  "Cube and vendor tricks: one chipped gem plus one Ort rune repairs and recharges a charged item, which refills the Lower Resist wand and teleport staff; buy back a sold white javelin stack to refill quantity; upgrade Death's Guard to a Demonhide Sash (20 Str, level 24 base) for belt slots.",
]

export const KEEP_SOURCES: SourceRef[] = [
  maxroll(),
  leveling(),
  guide(418),
  guide(929),
  guide(952),
  guide(985),
  guide(1168),
  guide(1171),
  normal(6033),
  normal(9708),
  normal(10172),
  nightmare(129),
  hell(2240),
  hell(5204),
  ubersPrep1(812),
  ubersPrep2(1704),
  d2data(),
]

export const GEAR_GUIDE: GearGuide = {
  title: 'What makes gear good',
  hint: 'The stats that matter on javelins, spears, shields, armour and jewellery, and which bases to keep.',
  intro: 'Check new gear against these stats first, then keep the javelin, spear and runeword bases your plan still needs.',
  priorities: GEAR_PRIORITIES,
  keepTitle: 'Which javelins and gear to keep',
  keepIntro: 'Keep these javelin, spear, shield, armour and mercenary bases for your lightning skills and resistance crafts.',
  keep: KEEP,
  keepSources: KEEP_SOURCES,
}
