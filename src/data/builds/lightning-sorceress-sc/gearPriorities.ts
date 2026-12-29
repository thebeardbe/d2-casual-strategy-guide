import type { GearGuide, GearPriority, SourceRef } from '../types'
import { SOURCE, src } from './sources'

const maxroll = (): SourceRef => src(SOURCE.maxrollLightning)
const leveling = (): SourceRef => src(SOURCE.maxrollLeveling)
const guide = (at: number): SourceRef => src(SOURCE.lightningGuide, at)
const normal = (at: number): SourceRef => src(SOURCE.normal, at)
const nightmare = (at: number): SourceRef => src(SOURCE.nightmare, at)
const hell = (at: number): SourceRef => src(SOURCE.hell, at)
const d2data = (): SourceRef => src(SOURCE.d2data)

export const GEAR_PRIORITIES: GearPriority[] = [
  {
    name: '+x to All Skills, Sorceress Skills or Lightning Skills',
    why: 'Every point raises Lightning, Chain Lightning and Lightning Mastery at once.',
    sources: [maxroll(), leveling(), guide(601)],
  },
  {
    name: '-x% to Enemy Lightning Resistance above +% Lightning Skill Damage',
    why: 'With Lightning Mastery already adding damage, minus enemy resistance is the stat that scales: Crescent Moon, Griffon\'s Eye, Rainbow Facets and Infinity\'s Conviction.',
    sources: [guide(543), guide(552), hell(2131), maxroll()],
  },
  {
    name: 'Faster Cast Rate to the Lightning breakpoint, not just the sorceress one',
    why: '37% and 63% while leveling, then the special 117% for Lightning and Chain Lightning; 105% is enough for Teleport.',
    sources: [maxroll(), leveling(), guide(376)],
  },
  {
    name: 'Resistances, lightning and fire first while leveling',
    why: 'Cap all three before Nightmare and Hell; Anya\'s +10% all res scroll is a free chunk.',
    sources: [leveling(), normal(6224), normal(6229)],
  },
  {
    name: 'Lightning immunity breaking',
    why: 'Crack of the Heavens and Infinity turn lightning immunes into killable monsters; before those, use the Lower Resist wand.',
    sources: [maxroll(), leveling(), nightmare(362)],
  },
  {
    name: 'Faster Hit Recovery to at least 86%',
    why: 'Spirit sword alone gives 55%; 142% is the next step.',
    sources: [maxroll(), guide(483)],
  },
  {
    name: 'Life, Strength, Dexterity and mana on gear',
    why: 'Gear stats cut the hard points you must spend; every Strength point saved is a Vitality point, and 156 Strength for Spirit Monarch is the big target.',
    sources: [maxroll(), guide(264), guide(321)],
  },
  {
    name: 'Mana and mana per kill',
    why: 'Lightning, Chain Lightning and Teleport are mana hungry; Lore\'s +10 Energy, Tir helms, mana per kill and the mercenary Insight cover it.',
    sources: [maxroll(), guide(801), normal(3478)],
  },
  {
    name: '+ to Static Field from gear, not hard points',
    why: 'One hard point plus +skills from gear is enough for Static Field and Thunder Storm.',
    sources: [maxroll()],
  },
  {
    name: 'Magic Find on a swap or a second setup',
    why: 'Three-piece Tal Rasha\'s, Skullder\'s Ire, Chance Guards, Nagelrings, Goldwrap and War Traveler; swap before the kill.',
    sources: [maxroll(), guide(434)],
  },
  {
    name: 'Resistances, life leech, damage and Cannot Be Frozen on the mercenary',
    why: 'He is the physical damage against lightning immunes and carries Conviction, so his gear matters.',
    sources: [maxroll(), guide(810)],
  },
  {
    name: 'A lightning sunder charm for Hell',
    why: 'Crack of the Heavens sets lightning immunes to 95% resistance so -x% enemy lightning resistance applies.',
    sources: [maxroll(), d2data()],
  },
  {
    name: 'Open sockets early',
    why: 'Larzuk\'s Act 5 quest 1 gives the 4-socket sword for Spirit; 2-socket helms and 3-socket shields carry Stealth, Lore and Ancient\'s Pledge.',
    sources: [normal(5739), leveling()],
  },
]

export const KEEP: string[] = [
  '4-socket swords: Crystal Sword (43 Strength, preferred; 4 sockets at item level 26 to 40, 6 above 40), Broad Sword (48 Strength, caps at 4) and Long Sword (55 Strength and 39 Dexterity). Ethereal is fine because a caster never swings.',
  '3-socket swords for Crescent Moon (Shael Um Tir, level 47): Crystal Sword (43 Strength) or Broad Sword (48) are the cheap bases; Phase Blade costs 136 Dexterity.',
  '4-socket Monarch (156 Strength, level 54) for Spirit shield; Aegis (219 Strength) and Ward (185 Strength) are the only other non-paladin shields that reach 4 sockets.',
  "3-socket shields: Large Shield (34 Strength), Kite Shield (47), Gothic Shield (60) and Dragon Shield (91) for Ancient's Pledge and Sanctuary.",
  '2-socket helms: Cap (0 Strength), Skull Cap (15), Mask (23), Bone Helm (25), Helm (26) and Crown (55) for Lore and a Gemmed Cap with Ral or Tir.',
  '3-socket helms for Bulwark, Ground, Temper, Cure and Hearth, plus a 15 all res jewel and perfect ruby setup.',
  'Heart of the Oak bases: Flail (41 Strength, 35 Dexterity) or Battle Staff and Gnarled Staff (0/0) to keep Dexterity at base 25. 6-socket staves for Obsession (level 69).',
  '2-socket white body armor for Stealth (Quilted 12 Strength to Studded 27); 3-socket body armor for Treachery or Duress on the mercenary; 4-socket Dusk Shroud (77 Strength), Wyrmhide (84), Scarab Husk (95), Archon Plate (103) or Wire Fleece (111) for Fortitude, Chains of Honor and Enigma.',
  '4 and 5-socket polearms: Bill (95 Strength, caps at 4), Halberd (75/47) or Partizan (113/67) early, then Thresher (152/118), Giant Thresher (188/140), Cryptic Axe (165/103) and Colossus Voulge (210/55) for Insight, Obedience and Infinity.',
  'Magic wands with red backgrounds in Nightmare for Lower Resist charges, a Wand of the Apprentice for 10% FCR and a Wand of the Magus for FCR while leveling.',
  'Magic and rare boots, gloves, belts and amulets with resistances and life; shopping is the cheapest gear source in this build.',
  'Unique and set keepers: Skin of the Vipermagi (43 Str / level 29), Magefist (45 Str / 23), Trang-Oul\'s Claws (58 Str / 45), Harlequin Crest (50 Str / 62), Mara\'s Kaleidoscope (67), Sandstorm Trek (91 Str / 64), Ormus\' Robes (77 Str / 75), Arachnid Mesh (50 Str / 80), Thundergod\'s Vigor (110 Str / 47) and Stormshield (156 Str / 73).',
  'Charms: Gheed\'s Fortune (62), Hellfire Torch (75), Annihilus (70), Crack of the Heavens (75), lightning skill grand charms and any small charm with resist, life or mana.',
  'Mercenary keepers: Insight, Obedience, Treachery, Duress, Fortitude, Infinity, Andariel\'s Visage, Vampire Gaze, Tal Rasha\'s Horadric Crest, Crown of Thieves, Stealskull, Rockstopper, Duriel\'s Shell, Shaftstop and Kira\'s Guardian.',
]

export const KEEP_SOURCES: SourceRef[] = [
  maxroll(),
  leveling(),
  guide(264),
  guide(419),
  guide(503),
  guide(513),
  normal(5739),
  normal(6018),
  normal(6843),
  nightmare(362),
  nightmare(4442),
  hell(2131),
  d2data(),
]

export const GEAR_GUIDE: GearGuide = {
  title: 'What makes gear good',
  hint: 'The stats that matter on weapons, shields, armor and jewellery, and which bases to keep.',
  intro: 'Check new gear against these stats first, then keep the sword, staff and shield bases your plan still needs.',
  priorities: GEAR_PRIORITIES,
  keepTitle: 'Which swords, shields and bases to keep',
  keepIntro: 'Keep these bases and socketed items for Spirit, Crescent Moon, Ancient\'s Pledge, Lore, Heart of the Oak and your mercenary.',
  keep: KEEP,
  keepSources: KEEP_SOURCES,
}
