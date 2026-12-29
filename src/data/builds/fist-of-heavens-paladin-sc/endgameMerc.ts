import type { EndgameGearOption, EndgameGearSlot, GearSlot, GearTier, SourceRef } from '../types'
import { SOURCE, src } from './sources'

const mpE = () => src(SOURCE.maxrollEndgame)
const d2data = () => src(SOURCE.d2data)
const hcNm = (at: number) => src(SOURCE.hcNightmare, at)
const hcHell = (at: number) => src(SOURCE.hcHell, at)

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
    [mpE(), hcNm(220), d2data()],
    {
      base: '4-socket polearm',
      runewordId: 'insight',
      sockets: 4,
      requirement:
        '4-socket polearm: Colossus Voulge 210 / Stygian Pike 168 / Thresher 152 Str and 118 Dex / Cryptic Axe 165 Str and 103 Dex / Giant Thresher 188 Str and 140 Dex / Mancatcher 132 Str and 134 Dex / Great Poleaxe 179 Str and 99 Dex; Insight requires level 27',
    },
  ),
  opt(
    'mid',
    'Insight in a Thresher',
    'Thresher is a strong elite Insight base with 152 Strength and 118 Dexterity.',
    [mpE(), d2data()],
    {
      base: 'Thresher',
      runewordId: 'insight',
      sockets: 4,
      requirement: 'Thresher: 152 Str / 118 Dex / level 53; Insight requires level 27',
    },
  ),
  opt(
    'best',
    'Insight in a Giant Thresher',
    'Maxroll Standard names an Insight Giant Thresher as the endgame mercenary weapon.',
    [mpE(), d2data()],
    {
      base: 'Giant Thresher',
      runewordId: 'insight',
      sockets: 4,
      requirement: 'Giant Thresher: 188 Str / 140 Dex / level 66; Insight requires level 27',
    },
  ),
  opt(
    'best',
    "The Reaper's Toll",
    'Decrepify slows enemies and lowers physical resistance for the Tri-Brid mercenary.',
    [mpE(), d2data()],
    {
      base: 'Thresher',
      requirement: "Thresher: 152 Str / 118 Dex / level 53; The Reaper's Toll requires level 75",
    },
  ),
])

const mercArmor = slot('merc-armor', 'Mercenary armor', [
  opt(
    'budget',
    'Smoke',
    'Cheap resistances and 20% FHR for the mercenary.',
    [mpE(), d2data()],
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
    'Strength, Vitality, Dexterity and all resistances in a cheap 3-socket armor.',
    [mpE(), d2data()],
    {
      base: '3-socket body armor',
      requirement: '3-socket body armor: Breast Plate 30 / Light Plate 41 / Mage Plate 55 Str; Lionheart requires level 41',
    },
  ),
  opt(
    'budget',
    'Rockfleece',
    'Damage reduction and defense on a cheap unique Field Plate.',
    [mpE(), d2data()],
    {
      base: 'Field Plate',
      requirement: 'Field Plate: 55 Str; Rockfleece requires level 28',
    },
  ),
  opt(
    'mid',
    'Treachery',
    'Fade proc gives 15% damage reduction and 60 all resistances, plus 45% IAS.',
    [mpE(), d2data()],
    {
      base: '3-socket body armor',
      runewordId: 'treachery',
      sockets: 3,
      requirement: '3-socket body armor: Breast Plate 30 / Light Plate 41 / Mage Plate 55 Str; Treachery requires level 43',
    },
  ),
  opt(
    'mid',
    'Duress',
    'Crushing Blow, Open Wounds and resistances for the mercenary.',
    [mpE(), d2data()],
    {
      base: '3-socket body armor',
      runewordId: 'duress',
      sockets: 3,
      requirement: '3-socket body armor: Breast Plate 30 / Light Plate 41 / Mage Plate 55 Str; Duress requires level 47',
    },
  ),
  opt(
    'mid',
    'Shaftstop',
    '30% damage reduction and +60 life on a cheap unique armor.',
    [mpE(), d2data()],
    {
      base: 'Mesh Armor',
      requirement: 'Mesh Armor: 92 Str / level 25; Shaftstop requires level 38',
    },
  ),
  opt(
    'mid',
    "Duriel's Shell",
    'Cannot Be Frozen, resistances, life and Strength on a cheap unique armor.',
    [mpE(), d2data()],
    {
      base: 'Cuirass',
      requirement: "Cuirass: 65 Str / level 25; Duriel's Shell requires level 41",
    },
  ),
  opt(
    'mid',
    'Guardian Angel',
    'High resistances and enhanced defense on a Templar Coat.',
    [mpE(), d2data()],
    {
      base: 'Templar Coat',
      requirement: 'Templar Coat: 118 Str / level 25; Guardian Angel requires level 45',
    },
  ),
  opt(
    'mid',
    'Wealth',
    'Magic find and gold for the mercenary in a cheap 3-socket armor.',
    [mpE(), d2data()],
    {
      base: '3-socket body armor',
      requirement: '3-socket body armor: Breast Plate 30 / Light Plate 41 / Mage Plate 55 Str; Wealth requires level 43',
    },
  ),
  opt(
    'best',
    'Fortitude',
    '300% enhanced damage, 25% FCR and 25-30 all resistances for the mercenary.',
    [mpE(), d2data()],
    {
      base: '4-socket body armor',
      runewordId: 'fortitude',
      sockets: 4,
      requirement: '4-socket body armor: Dusk Shroud 77 / Wyrmhide 84 / Archon Plate 103 / Wire Fleece 111 Str; Fortitude requires level 59',
    },
  ),
])

const mercHelm = slot('merc-helm', 'Mercenary helmet', [
  opt(
    'budget',
    'Bulwark',
    'Life, enhanced damage, damage reduction and life steal for the mercenary.',
    [hcHell(8932), mpE(), d2data()],
    {
      base: '3-socket helm',
      runewordId: 'bulwark',
      sockets: 3,
      requirement: '3-socket helm: Mask 23 / Crown 55 / Great Helm 63 / Winged Helm 115 Str; Bulwark requires level 35',
    },
  ),
  opt(
    'budget',
    'Cure',
    'Cleansing aura helm runeword for poison and curses.',
    [mpE(), d2data()],
    {
      base: '3-socket helm',
      runewordId: 'cure',
      sockets: 3,
      requirement: '3-socket helm: Mask 23 / Crown 55 / Great Helm 63 / Winged Helm 115 Str; Cure requires level 35',
    },
  ),
  opt(
    'budget',
    'Temper',
    'Fire resistance and absorb helm runeword.',
    [mpE(), d2data()],
    {
      base: '3-socket helm',
      runewordId: 'temper',
      sockets: 3,
      requirement: '3-socket helm: Mask 23 / Crown 55 / Great Helm 63 / Winged Helm 115 Str; Temper requires level 35',
    },
  ),
  opt(
    'budget',
    'Ground',
    'Lightning resistance and absorb helm runeword.',
    [mpE(), d2data()],
    {
      base: '3-socket helm',
      runewordId: 'ground',
      sockets: 3,
      requirement: '3-socket helm: Mask 23 / Crown 55 / Great Helm 63 / Winged Helm 115 Str; Ground requires level 35',
    },
  ),
  opt(
    'budget',
    'Undead Crown',
    'Life steal and resistances on a cheap unique crown.',
    [mpE(), d2data()],
    { base: 'Crown', requirement: 'Crown: 55 Str; Undead Crown requires level 29' },
  ),
  opt(
    'mid',
    "Tal Rasha's Horadric Crest",
    'Life steal, 15 all resistances and 60 life on a common set helm.',
    [mpE(), d2data()],
    { base: 'Death Mask', requirement: "Death Mask: 55 Str / level 25; Tal Rasha's Horadric Crest requires level 66" },
  ),
  opt(
    'mid',
    "Guillaume's Face",
    '35% Crushing Blow, 30% FHR and 15% Deadly Strike for mercenary damage.',
    [mpE(), d2data()],
    { base: 'Winged Helm', requirement: "Winged Helm: 115 Str / level 25; Guillaume's Face requires level 34" },
  ),
  opt(
    'mid',
    'Vampire Gaze',
    'Life and mana steal, damage reduction and cold damage.',
    [mpE(), d2data()],
    { base: 'Grim Helm', requirement: 'Grim Helm: 58 Str / level 25; Vampire Gaze requires level 41' },
  ),
  opt(
    'mid',
    'Crown of Thieves',
    'Life steal, life, fire resistance and gold on a cheap unique helm.',
    [mpE(), d2data()],
    { base: 'Grand Crown', requirement: 'Grand Crown: 103 Str / level 25; Crown of Thieves requires level 49' },
  ),
  opt(
    'mid',
    'Stealskull',
    'Life and mana steal, 10% IAS, 10% FHR and 30-50 magic find.',
    [mpE(), d2data()],
    { base: 'Casque', requirement: 'Casque: 59 Str / level 25; Stealskull requires level 35' },
  ),
  opt(
    'mid',
    'Rockstopper',
    'Resistances, damage reduction and FHR on a cheap unique helm.',
    [mpE(), d2data()],
    { base: 'Sallet', requirement: 'Sallet: 43 Str / level 25; Rockstopper requires level 31' },
  ),
  opt(
    'best',
    "Andariel's Visage",
    '+2 skills, 20% IAS, life steal, +25-30 Strength and -30 fire resistance.',
    [mpE(), d2data()],
    { base: 'Demonhead', requirement: "Demonhead: 102 Str / level 55; Andariel's Visage requires level 83" },
  ),
  opt(
    'best',
    "Kira's Guardian",
    'Cannot Be Frozen, resistances and 20% IAS on a 0 Strength Tiara.',
    [mpE(), d2data()],
    { base: 'Tiara', requirement: "Tiara: 0 Str / level 52; Kira's Guardian requires level 77" },
  ),
])

export const MERC_GEAR: EndgameGearSlot[] = [mercWeapon, mercArmor, mercHelm]
