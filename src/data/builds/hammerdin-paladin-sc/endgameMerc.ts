import type { EndgameGearOption, EndgameGearSlot, GearSlot, GearTier, SourceRef } from '../types'
import { SOURCE, src } from './sources'

const endgame = () => src(SOURCE.maxrollHammerdin)
const guide = (at: number) => src(SOURCE.hammerGuide, at)
const d2data = () => src(SOURCE.d2data)

interface Extra {
  base?: string
  runewordId?: string
  sockets?: number
  requirement: string
}

function opt(
  tier: GearTier,
  item: string,
  why: string,
  sources: SourceRef[],
  extra: Extra,
): EndgameGearOption {
  return {
    tier,
    item,
    ...(extra.base ? { base: extra.base } : {}),
    ...(extra.runewordId ? { runewordId: extra.runewordId } : {}),
    ...(extra.sockets !== undefined ? { sockets: extra.sockets } : {}),
    why,
    requirement: extra.requirement,
    sources,
  }
}

function slot(slotId: GearSlot, label: string, options: EndgameGearOption[]): EndgameGearSlot {
  return { slot: slotId, label, options }
}

const mercWeapon = slot('merc-weapon', 'Mercenary weapon', [
  opt(
    'budget',
    'Insight',
    'Meditation aura keeps your mana full and 35% FCR and +5 all stats help the mercenary.',
    [endgame(), guide(1104), guide(1120), d2data()],
    {
      base: '4-socket polearm',
      runewordId: 'insight',
      sockets: 4,
      requirement:
        '4-socket polearm: Colossus Voulge 210 / Stygian Pike 168 / Thresher 152 Str and 118 Dex / Cryptic Axe 165 Str and 103 Dex / Giant Thresher 188 Str and 140 Dex / Mancatcher 132 Str and 134 Dex / Great Poleaxe 179 Str and 99 Dex; Insight requires level 27',
    },
  ),
  opt(
    'budget',
    'Obedience',
    '370% enhanced damage, 40% Crushing Blow and 20-30 all resistances on a budget polearm.',
    [guide(1133), d2data()],
    {
      base: '5-socket polearm',
      runewordId: 'obedience',
      sockets: 5,
      requirement:
        '5-socket polearm: Colossus Voulge 210 Str and 55 Dex / Thresher 152 Str and 118 Dex / Cryptic Axe 165 Str and 103 Dex; Obedience requires level 41',
    },
  ),
  opt(
    'mid',
    "The Reaper's Toll",
    'Decrepify procs slow enemies and lower their physical resistance.',
    [guide(1133), endgame(), d2data()],
    { base: 'Thresher', requirement: "Thresher: 152 Str / 118 Dex / level 53; The Reaper's Toll requires level 75" },
  ),
  opt(
    'best',
    'Bonehew',
    'High damage with 2 sockets and 30% IAS for the mercenary.',
    [guide(1133), d2data()],
    { base: 'Ogre Axe', requirement: 'Ogre Axe: 195 Str / 75 Dex / level 45; Bonehew requires level 64' },
  ),
  opt(
    'best',
    'Tomb Reaver',
    'High damage, resistances, magic find and IAS on an elite Cryptic Axe.',
    [guide(1133), d2data()],
    { base: 'Cryptic Axe', requirement: 'Cryptic Axe: 165 Str / 103 Dex / level 59; Tomb Reaver requires level 84' },
  ),
])

const mercArmor = slot('merc-armor', 'Mercenary armor', [
  opt(
    'budget',
    'Smoke',
    'Cheap resistances for the mercenary.',
    [endgame(), d2data()],
    {
      base: '2-socket body armor',
      runewordId: 'smoke',
      sockets: 2,
      requirement: '2-socket body armor: Quilted 12 / Leather 15 / Hard Leather 20 / Breast 30 Str; Smoke requires level 37',
    },
  ),
  opt(
    'budget',
    'Lionheart',
    '+25 Str, Dex and Vit plus resistances in a cheap 3-socket armor.',
    [endgame(), d2data()],
    {
      base: '3-socket body armor',
      sockets: 3,
      requirement:
        '3-socket body armor: Breast Plate 30 / Light Plate 41 / Mage Plate 55 Str; Lionheart requires level 41',
    },
  ),
  opt(
    'budget',
    'Goldskin',
    '+2 all resistances per level and 35 all resistances on a cheap unique armor.',
    [endgame(), d2data()],
    { base: 'Full Plate Mail', requirement: 'Full Plate Mail: 80 Str; Goldskin requires level 28' },
  ),
  opt(
    'mid',
    'Treachery',
    'Fade proc gives 15% damage reduction and 60 all resistances, plus 45% IAS.',
    [endgame(), d2data()],
    {
      base: '3-socket body armor',
      runewordId: 'treachery',
      sockets: 3,
      requirement:
        '3-socket body armor: Breast Plate 30 / Light Plate 41 / Mage Plate 55 Str; Treachery requires level 43',
    },
  ),
  opt(
    'mid',
    'Duress',
    'Crushing Blow, Open Wounds and resistances for the mercenary.',
    [endgame(), d2data()],
    {
      base: '3-socket body armor',
      runewordId: 'duress',
      sockets: 3,
      requirement:
        '3-socket body armor: Breast Plate 30 / Light Plate 41 / Mage Plate 55 Str; Duress requires level 47',
    },
  ),
  opt(
    'mid',
    'Shaftstop',
    '30% damage reduction and +60 life on a cheap unique armor.',
    [endgame(), d2data()],
    { base: 'Mesh Armor', requirement: 'Mesh Armor: 92 Str / level 25; Shaftstop requires level 38' },
  ),
  opt(
    'mid',
    "Duriel's Shell",
    'Cannot Be Frozen, resistances, life and Strength on a cheap unique armor.',
    [endgame(), d2data()],
    { base: 'Cuirass', requirement: "Cuirass: 65 Str / level 25; Duriel's Shell requires level 41" },
  ),
  opt(
    'best',
    'Fortitude',
    '300% enhanced damage, 25% FCR and 25-30 all resistances for the mercenary.',
    [endgame(), guide(1104), d2data()],
    {
      base: '4-socket body armor',
      runewordId: 'fortitude',
      sockets: 4,
      requirement:
        '4-socket body armor: Dusk Shroud 77 / Wyrmhide 84 / Archon Plate 103 / Wire Fleece 111 Str; Fortitude requires level 59',
    },
  ),
  opt(
    'best',
    'Chains of Honor',
    '+2 skills, +50 all resistances, +20 Strength and 8% life steal.',
    [endgame(), guide(1104), d2data()],
    {
      base: '4-socket body armor',
      runewordId: 'chains-of-honor',
      sockets: 4,
      requirement:
        '4-socket body armor: Dusk Shroud 77 / Wyrmhide 84 / Archon Plate 103 / Wire Fleece 111 Str; Chains of Honor requires level 63',
    },
  ),
])

const mercHelm = slot('merc-helm', 'Mercenary helmet', [
  opt(
    'budget',
    'Bulwark',
    'Cheap survivability with life and damage reduction.',
    [endgame(), d2data()],
    {
      base: '3-socket helm',
      runewordId: 'bulwark',
      sockets: 3,
      requirement: '3-socket helm: Mask 23 / Crown 55 / Great Helm 63 / Winged Helm 115 Str; Bulwark requires level 35',
    },
  ),
  opt(
    'budget',
    'Undead Crown',
    'Life steal and resistances on a cheap unique crown.',
    [endgame(), d2data()],
    { base: 'Crown', requirement: 'Crown: 55 Str; Undead Crown requires level 29' },
  ),
  opt(
    'mid',
    'Temper',
    'Fire resistance and absorb helm runeword.',
    [endgame(), d2data()],
    {
      base: '3-socket helm',
      runewordId: 'temper',
      sockets: 3,
      requirement: '3-socket helm: Mask 23 / Crown 55 / Great Helm 63 / Winged Helm 115 Str; Temper requires level 35',
    },
  ),
  opt(
    'mid',
    'Ground',
    'Lightning resistance and absorb helm runeword.',
    [endgame(), d2data()],
    {
      base: '3-socket helm',
      runewordId: 'ground',
      sockets: 3,
      requirement: '3-socket helm: Mask 23 / Crown 55 / Great Helm 63 / Winged Helm 115 Str; Ground requires level 35',
    },
  ),
  opt(
    'mid',
    'Cure',
    'Cleansing aura helm runeword for poison and curses.',
    [endgame(), d2data()],
    {
      base: '3-socket helm',
      runewordId: 'cure',
      sockets: 3,
      requirement: '3-socket helm: Mask 23 / Crown 55 / Great Helm 63 / Winged Helm 115 Str; Cure requires level 35',
    },
  ),
  opt(
    'mid',
    "Tal Rasha's Horadric Crest",
    'Life, life steal, resistances and stats on a common set helm.',
    [endgame(), d2data()],
    { base: 'Death Mask', requirement: "Death Mask: 55 Str / level 25; Tal Rasha's Horadric Crest requires level 66" },
  ),
  opt(
    'mid',
    'Guillaume\'s Face',
    '35% Crushing Blow, 30% FHR and 15% Deadly Strike for mercenary damage.',
    [endgame(), d2data()],
    { base: 'Winged Helm', requirement: "Winged Helm: 115 Str / level 25; Guillaume's Face requires level 34" },
  ),
  opt(
    'mid',
    'Vampire Gaze',
    'Life and mana steal, damage reduction and cold damage.',
    [endgame(), d2data()],
    { base: 'Grim Helm', requirement: 'Grim Helm: 58 Str / level 25; Vampire Gaze requires level 41' },
  ),
  opt(
    'mid',
    'Stealskull',
    'Life and mana steal, 10% IAS, 10% FHR and 30-50 magic find.',
    [endgame(), d2data()],
    { base: 'Casque', requirement: 'Casque: 59 Str / level 25; Stealskull requires level 35' },
  ),
  opt(
    'best',
    "Andariel's Visage",
    '+2 skills, 20% IAS, life steal, +25-30 Strength and -30 fire resistance.',
    [endgame(), d2data()],
    { base: 'Demonhead', requirement: "Demonhead: 102 Str / level 55; Andariel's Visage requires level 83" },
  ),
  opt(
    'best',
    "Kira's Guardian",
    'Cannot Be Frozen, resistances and 20% IAS on a 0 Strength Tiara.',
    [endgame(), d2data()],
    { base: 'Tiara', requirement: "Tiara: 0 Str / level 52; Kira's Guardian requires level 77" },
  ),
  opt(
    'best',
    'Crown of Thieves',
    'Life steal, life, fire resistance and gold on a cheap unique helm.',
    [endgame(), d2data()],
    { base: 'Grand Crown', requirement: 'Grand Crown: 103 Str / level 25; Crown of Thieves requires level 49' },
  ),
])

export const MERC_GEAR: EndgameGearSlot[] = [mercWeapon, mercArmor, mercHelm]
