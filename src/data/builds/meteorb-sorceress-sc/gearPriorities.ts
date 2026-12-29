import type { GearGuide, GearPriority, SourceRef } from '../types'
import { SOURCE, src, ts } from './sources'

const maxroll = (): SourceRef => src(SOURCE.meteorb)
const leveling = (): SourceRef => src(SOURCE.leveling)
const guide = (minutes: number, seconds: number): SourceRef =>
  src(SOURCE.mrllamaGuide, ts(minutes, seconds))
const fire = (minutes: number, seconds: number): SourceRef =>
  src(SOURCE.fireGuide, ts(minutes, seconds))
const normal = (minutes: number, seconds: number): SourceRef =>
  src(SOURCE.normal, ts(minutes, seconds))
const nightmare = (minutes: number, seconds: number): SourceRef =>
  src(SOURCE.nightmare, ts(minutes, seconds))
const hell = (minutes: number, seconds: number): SourceRef =>
  src(SOURCE.hell, ts(minutes, seconds))
const d2data = (): SourceRef => src(SOURCE.d2data)

export const GEAR_PRIORITIES: GearPriority[] = [
  {
    name: '+x to All Skills, Sorceress Skills or Cold and Fire Skills',
    why: "Every point raises Frozen Orb, Meteor and both masteries at once, and MrLlama's +19 skills is what makes a two-tree sorceress work.",
    sources: [maxroll(), guide(6, 25), fire(9, 21)],
  },
  {
    name: 'Faster Cast Rate to the next breakpoint',
    why: 'Aim for 37% early, 63% through Nightmare and Hell, and 105% for the Standard and Set setups.',
    sources: [maxroll(), leveling()],
  },
  {
    name: 'Resistances, lightning and fire first while leveling',
    why: "Ancient's Pledge carries 43 cold and 48 fire, lightning and poison res, and Aldur's Advance is popular because Spirit gives no fire resistance.",
    sources: [leveling(), guide(11, 25), d2data()],
  },
  {
    name: 'Faster Hit Recovery to at least 60%',
    why: 'Survivability stat once damage and resists are covered; each Spirit gives 55% FHR.',
    sources: [maxroll(), d2data()],
  },
  {
    name: '+x% Cold Skill Damage and -x% Enemy Cold Resistance',
    why: "Death's Fathom's +15 to 30% cold damage and Ormus' Robes' cold skill damage are the endgame cold stats, while Cold Mastery and Infinity do the piercing.",
    sources: [maxroll(), guide(8, 7), nightmare(33, 19)],
  },
  {
    name: 'Life, Strength, Dexterity, Energy and mana on gear',
    why: 'Gear stats cut the hard points you must spend, and every Strength point saved is a Vitality point.',
    sources: [maxroll(), guide(9, 8)],
  },
  {
    name: 'Mana, mana per kill and mana regeneration',
    why: "Frozen Orb costs 50 mana and Meteor 34 at level 1, so Lore's +10 Energy, Tir runes, a Spirit sword and the mercenary's Insight matter.",
    sources: [maxroll(), guide(10, 10), nightmare(4, 21)],
  },
  {
    name: 'Magic Find on a swap or a second setup',
    why: "Swap to more magic find before the target dies; three-piece Tal Rasha's with a topaz reads about 112% magic find.",
    sources: [maxroll(), guide(6, 37), guide(6, 51), guide(7, 2)],
  },
  {
    name: 'Resistances, life leech, damage and Cannot Be Frozen on the mercenary',
    why: 'He is the cold immune killer and the aura carrier.',
    sources: [maxroll()],
  },
  {
    name: 'A Lower Resist wand until Infinity',
    why: 'Nightmare Drognan sells it, and it recharges with gold or a chipped gem plus an Ort rune.',
    sources: [maxroll(), hell(0, 55)],
  },
  {
    name: 'Open sockets early',
    why: "Larzuk's Act 5 quest 1 gives the 4-socket sword for Spirit, and 2-socket helms and body armor and 3-socket shields carry Stealth, Lore and Ancient's Pledge.",
    sources: [leveling(), normal(153, 34)],
  },
  {
    name: 'Cold Mastery stops paying past the -100% floor',
    why: 'Extra pierce is wasted; the Hell target is about -150 enemy cold res, and one base point is enough with Infinity.',
    sources: [nightmare(32, 24), nightmare(32, 47), nightmare(33, 19)],
  },
  {
    name: 'Not FCR for the Frozen Orb or Meteor cooldown',
    why: 'FCR speeds the cast animation only; the cooldowns are fixed at 25 and 30 frames.',
    sources: [maxroll(), d2data()],
  },
]

export const KEEP: string[] = [
  '4-socket swords: Crystal Sword (43 Strength, preferred), Broad Sword (48 Strength) and Long Sword (55 Strength and 39 Dexterity) for Spirit. Ethereal is fine because a caster never swings.',
  'A 4-socket Monarch (156 Strength, level 54) for Spirit shield; Aegis (219 Strength) and Ward (185 Strength) are the only other non-paladin shields that reach 4 sockets.',
  "3-socket shields: Large Shield (34 Strength), Kite Shield (47 Strength), Gothic Shield (60 Strength) and Dragon Shield (91 Strength) for Ancient's Pledge; shop them gray, never magic.",
  '4-socket maces or staves for Heart of the Oak: Flail (41 Strength, 35 Dexterity) or a Battle Staff or Gnarled Staff (0/0) to keep Dexterity at base 25.',
  '2-socket staves (0 Strength) for Leaf, ideally with +Fire Bolt or +Fire Ball staff mods.',
  '6-socket staves: Archon Staff (34 Strength, level 66) for Obsession.',
  '5-socket swords: Crystal Sword or Broad Sword for Call to Arms.',
  '2-socket helms: Cap (0 Strength), Skull Cap (15), Mask (23), Bone Helm (25), Helm (26) and Crown (55) for Lore and a Gemmed Cap with Ral or Tir.',
  '3-socket helms for Bulwark, Ground, Temper, Cure, Coven (level 51), Wisdom (level 45) and Flickering Flame (level 55), plus a 15 all res jewel and perfect ruby setup.',
  '2-socket white body armor for Stealth (Quilted 12 Strength up to Studded 27 Strength), 3-socket body armor for the mercenary Treachery or Duress, and Dusk Shroud (77 Strength), Wyrmhide (84), Scarab Husk (95), Archon Plate (103) or Wire Fleece (111) for Fortitude and Chains of Honor.',
  '4 and 5-socket polearms: Bill (95 Strength), Partizan (113/67) and Halberd (75/47) early, then Thresher (152/118), Giant Thresher (188/140), Cryptic Axe (165/103), Colossus Voulge (210/55) and Great Poleaxe (179/99) for Insight, Obedience and Infinity; socket counts depend on item level brackets (1-25, 26-40, 41+).',
  'Magic wands with red backgrounds in Nightmare for Lower Resist charges, a Wand of the Apprentice for 10% FCR, and a Wand of the Magus for FCR while leveling.',
  'Magic and rare boots, gloves, belts and amulets with resistances, life and FCR: shopping is the cheapest gear source in this build.',
  "Uniques and sets to keep: Tarnhelm, Nightsmoke, Goldwrap, Magefist, Skin of the Vipermagi, Rockstopper, Moser's Blessed Circle, Suicide Branch, The Oculus, War Traveler, Trang-Oul's Claws, Aldur's Advance, Harlequin Crest, Sandstorm Trek, Tal Rasha's pieces, Mara's Kaleidoscope, Death's Fathom, Ormus' Robes, Arachnid Mesh, Andariel's Visage, Gheed's Fortune, Annihilus and Hellfire Torch, plus cold skill grand charms and resist, life or mana small charms.",
]

export const KEEP_SOURCES: SourceRef[] = [
  maxroll(),
  leveling(),
  guide(6, 2),
  guide(10, 10),
  guide(11, 7),
  guide(12, 23),
  normal(153, 34),
  nightmare(4, 37),
  nightmare(4, 41),
  nightmare(48, 15),
  nightmare(72, 35),
  hell(0, 55),
  d2data(),
]

export const GEAR_GUIDE: GearGuide = {
  title: 'What makes gear good',
  hint: 'The stats that matter on weapons, shields, armor and jewellery, and which bases to keep.',
  intro: 'Check new gear against these stats first, then keep the sword, shield, staff and polearm bases your plan still needs.',
  priorities: GEAR_PRIORITIES,
  keepTitle: 'Which bases and items to keep',
  keepIntro: "Keep these bases and socketed items for Spirit, Stealth, Lore, Ancient's Pledge, Heart of the Oak, Call to Arms and your mercenary.",
  keep: KEEP,
  keepSources: KEEP_SOURCES,
}
