import type { GearGuide, GearPriority, SourceRef } from '../types'
import { SOURCE, src } from './sources'

const maxroll = (): SourceRef => src(SOURCE.maxrollNova)
const leveling = (): SourceRef => src(SOURCE.maxrollLeveling)
const guide = (at: number): SourceRef => src(SOURCE.lightningGuide, at)
const normal = (at: number): SourceRef => src(SOURCE.normal, at)
const nightmare = (at: number): SourceRef => src(SOURCE.nightmare, at)
const hell = (at: number): SourceRef => src(SOURCE.hell, at)
const d2data = (): SourceRef => src(SOURCE.d2data)

export const GEAR_PRIORITIES: GearPriority[] = [
  {
    name: '+x to All, Sorceress or Lightning Skills',
    why: 'Every point raises Nova and its damage, plus Lightning Mastery, Static Field radius and Energy Shield.',
    sources: [maxroll(), leveling()],
  },
  {
    name: '-x% to Enemy Lightning Resistance above +% Lightning Skill Damage',
    why: "Lightning Mastery already adds damage, so minus enemy resistance scales harder: Griffon's Eye, Crescent Moon, Infinity's Conviction and Rainbow Facets.",
    sources: [maxroll(), guide(543), guide(552), hell(933)],
  },
  {
    name: 'Faster Cast Rate to 105% for the endgame',
    why: 'Aim for 37% and 63% while leveling, then 105% when Nova, Lightning Mastery and Static Field are maxed; Nova uses the standard sorceress frames.',
    sources: [maxroll(), leveling(), normal(4055), normal(4091)],
  },
  {
    name: 'Energy Shield and a big mana pool on the Energy Shield variants',
    why: 'Absorption percentage and Telekinesis level decide how much damage the mana pool eats, and +% maximum mana and Energy are real defenses.',
    sources: [maxroll(), d2data()],
  },
  {
    name: 'Telekinesis and Energy Shield levels together',
    why: "Energy Shield takes 2 mana per HP at Telekinesis 0, 1.0 at 16 and 0.75 at 20, so Maxroll maxes Telekinesis before Energy Shield.",
    sources: [maxroll(), d2data()],
  },
  {
    name: 'Poison resistance first on the Energy Shield variants, then resistances while leveling',
    why: 'Maxroll Standard says Energy Shield handles most elemental damage so poison resistance comes first; MR caps cold, fire and lightning before Nightmare and Hell.',
    sources: [maxroll(), leveling()],
  },
  {
    name: 'Faster Hit Recovery at least 20%',
    why: "Stealth's 25% or a Spirit sword or shield's 55% already clears the Maxroll target.",
    sources: [maxroll(), normal(4072)],
  },
  {
    name: 'Mana, Warmth and mana per kill',
    why: 'Nova costs 13 mana at level 1 and 32 at hard 20 before +skills while Energy Shield drains mana; Warmth 1, Lore, Tir helms, mana per kill and Insight carry the early and mid game.',
    sources: [maxroll(), d2data(), normal(1406), normal(1661)],
  },
  {
    name: 'Strength and Dexterity only unlock gear or block',
    why: 'They never scale Nova damage. Strength targets are 25 for a 3-row belt, 47 for a Kite Shield and Crystal Sword, 41/41 for a Scythe and 156 for a Spirit Monarch; Softcore spends 0 Dexterity.',
    sources: [maxroll(), leveling(), normal(85), normal(89), normal(102), d2data()],
  },
  {
    name: 'A lightning sunder plus -enemy lightning resistance for Hell',
    why: 'Crack of the Heavens sets lightning immunity to 95% so -enemy lightning resistance applies; before that use the Lower Resist wand and skip the rest.',
    sources: [maxroll(), d2data(), nightmare(461)],
  },
  {
    name: 'Magic Find as a variant, not a core stat',
    why: 'Maxroll claims above 300% MF with Small Charms of Good Luck and an Ist in the armor; Chance Guards, Goldwrap, Nagelring, Gheed\'s Fortune and War Traveler are the listed magic find pieces.',
    sources: [maxroll()],
  },
  {
    name: 'Open sockets early for runewords',
    why: "Larzuk's Normal reward gives the 4-socket sword for Spirit, Charsi sells 2-socket white armor and helms, 3-socket shields carry Ancient's Pledge, and a white Flail gets 4 sockets at Larzuk for Heart of the Oak.",
    sources: [leveling(), normal(5431), d2data()],
  },
  {
    name: 'Mercenary survivability feeds the build',
    why: 'Holy Freeze with Insight gives crowd control and Meditation; Treachery, Bulwark, Smoke, life leech and resistances keep him alive, and a dead mercenary means no Meditation or Conviction.',
    sources: [maxroll(), leveling(), hell(5182)],
  },
]

export const KEEP: string[] = [
  '4-socket swords: Crystal Sword (43 Strength, 0 Dexterity, preferred; item level 26 to 40 gives 4 sockets from Larzuk, above 40 gives 6), Broad Sword (48 Strength, 0 Dexterity, caps at 4) and Long Sword (55 Strength and 39 Dexterity, caps at 4).',
  '3-socket swords for Crescent Moon: Crystal Sword (43 Strength) or Broad Sword (48 Strength); Phase Blade is off-plan at 136 Dexterity.',
  '4-socket Monarch (156 Strength, level 54) for Spirit shield; Aegis (219 Strength) and Ward (185 Strength) are the other 4-socket non-paladin shields and are worse. Monarch is Hell-only at area level 72+.',
  "3-socket shields: Large Shield (34 Strength), Kite Shield (47), Gothic Shield (60) and Dragon Shield (91) for Ancient's Pledge; 2-socket shields: Bone Shield (25 Strength), Round Shield (53, level 25) and Grim Shield (58, level 25) for Splendor or Rhyme.",
  '2-socket helms: Cap (0 Strength), Skull Cap (15), Mask (23), Bone Helm (25), Helm (26) and Crown (55) for Lore and a Gemmed Cap with Ral or Tir.',
  '3-socket helms for Temper, Ground, Cure, Bulwark and Coven; item level 41 or higher gives 3 sockets from Larzuk.',
  '4-socket Flail (41 Strength, 35 Dexterity; item level 26 to 40 gives 4 from Larzuk) for Heart of the Oak; Battle Staff or Gnarled Staff (0/0) avoid the 10 Dexterity but only a dropped or cubed 4-socket staff works.',
  '4-socket Scythe (41 Strength, 41 Dexterity, level 0) for self-wield Infinity, or Voulge (50 Strength, 0 Dexterity, 4 sockets) as the derived Dexterity-free polearm. Elite polearms for the mercenary: Bill (95 Strength, 0 Dexterity, level 25), Partizan (113/67), Thresher (152/118, level 53), Giant Thresher (188/140, level 66), Cryptic Axe (165/103, level 59) and Colossus Voulge (210/55, level 48).',
  '5-socket weapons for Call to Arms: a 5-socket Crystal Sword has to drop because Larzuk gives 3, 4 or 6; a 5-socket Flail (41 Strength, 35 Dexterity, item level 41+ gives 5 from Larzuk) is the guaranteed route.',
  'Body armor bases: 2-socket white armor for Stealth (Quilted 12 Strength to Studded 27) and Smoke; 3-socket body armor for Treachery and Duress on the mercenary; 4-socket Dusk Shroud (77 Strength, level 49), Wyrmhide (84, level 50), Scarab Husk (95, level 51), Wire Fleece (111, level 53) and Archon Plate (103, level 63) for Chains of Honor.',
  'Magic wands with red backgrounds in Nightmare for Lower Resist charges (shop levels 30 to 35), a Wand of the Apprentice (10% FCR) and a Wand of the Magus (63% FCR while leveling).',
  'Magic and rare boots, gloves, belts and amulets with resistances, life, FCR and faster run/walk; shopping is the cheapest gear source in this build.',
  'Items to keep: Spirit (Tal Thul Ort Amn, level 25), Crescent Moon (Shael Um Tir, level 47 from Um), Heart of the Oak (Ko Vex Pul Thul, level 55), Call to Arms (Amn Ral Mal Ist Ohm, level 57), Infinity (Ber Mal Ber Ist, level 63), The Oculus (level 42), Eschuta\'s Temper (level 72), Lidless Wall (level 41), Stormshield (level 73), Lore (level 27), Coven (level 51), Harlequin Crest (level 62), Griffon\'s Eye (level 76), Ormus\' Robes (level 75), Chains of Honor (level 63), Magefist (level 23), Trang-Oul\'s Claws (level 45), Frostburn (level 29), Goldwrap (level 27), String of Ears (level 29), Tal Rasha\'s Fine-Spun Cloth (level 53), Verdungo\'s Hearty Cord (level 63), Gheed\'s Wager (level 71), Arachnid Mesh (level 80), Waterwalk (level 32), Silkweave (level 36), War Traveler (level 42), Sandstorm Trek (level 64), Mara\'s Kaleidoscope (level 67), Tal Rasha\'s Adjudication (level 67), Entropy Locket (level 54), The Stone of Jordan (level 29), Nagelring (level 7), Opalvein (level 50), Sling (level 50), Gheed\'s Fortune (level 62), Annihilus (level 70), Hellfire Torch (level 75) and Crack of the Heavens (level 75).',
  'Mercenary keepers: Insight (level 27), Obedience (level 41), Infinity (level 63), Smoke (level 37), Treachery (level 43), Duress (level 47), Chains of Honor (level 63), Bulwark (level 35), Cure (level 35), Temper (level 35), Ground (level 35), Rockfleece (level 28), Shaftstop (level 38), Duriel\'s Shell (level 41), Tal Rasha\'s Horadric Crest (level 66), Vampire Gaze (level 41), Crown of Thieves (level 49), Stealskull (level 35), Rockstopper (level 31), Kira\'s Guardian (level 77) and Andariel\'s Visage (level 83).',
]

export const KEEP_SOURCES: SourceRef[] = [
  maxroll(),
  leveling(),
  guide(264),
  normal(5431),
  normal(3782),
  nightmare(468),
  hell(1081),
  d2data(),
]

export const GEAR_GUIDE: GearGuide = {
  title: 'What makes gear good',
  hint: 'The stats that matter on weapons, shields, armor and jewelry, and which bases to keep.',
  intro: 'Check new gear against these stats first, then keep the sword, staff and shield bases your plan still needs.',
  priorities: GEAR_PRIORITIES,
  keepTitle: 'Which swords, staves, shields and bases to keep',
  keepIntro: "Keep these bases and socketed items for Spirit, Crescent Moon, Ancient's Pledge, Lore, Heart of the Oak, Splendor, Memory and your mercenary.",
  keep: KEEP,
  keepSources: KEEP_SOURCES,
}
