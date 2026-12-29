import type { EndgameGearOption, EndgameGearSlot, GearSlot, GearTier, SourceRef } from '../types'
import { SOURCE, src } from './sources'

const guide = (at: number) => src(SOURCE.smiterGuide, at)
const hcNm = (at: number) => src(SOURCE.hcNightmare, at)
const endgame = () => src(SOURCE.maxrollSmiter)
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
    'Meditation aura keeps your mana full while leveling and running Chaos or Throne.',
    [endgame(), guide(1077), d2data()],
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
    'Obedience',
    '370% enhanced damage, 40% Crushing Blow and 20-30 all resistances on a budget polearm.',
    [guide(1077), d2data()],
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
    'Bonehew',
    'High damage with 2 sockets and 30% IAS for the mercenary.',
    [guide(1077), d2data()],
    {
      base: 'Ogre Axe',
      requirement: 'Ogre Axe: 195 Str / 75 Dex / level 45; Bonehew requires level 64',
    },
  ),
  opt(
    'best',
    "The Reaper's Toll",
    '33% chance to cast level 1 Decrepify on striking with 11-15% life steal and 33% Deadly Strike; Might and Decrepify both raise Smite damage and Decrepify can break some physical immunities.',
    [endgame(), guide(982), d2data()],
    {
      base: 'Thresher',
      requirement: "Thresher: 152 Str / 118 Dex / level 53; The Reaper's Toll requires level 75",
    },
  ),
  opt(
    'best',
    'Tomb Reaver',
    'High damage, resistances, magic find and IAS on an elite Cryptic Axe.',
    [guide(1077), d2data()],
    {
      base: 'Cryptic Axe',
      requirement: 'Cryptic Axe: 165 Str / 103 Dex / level 59; Tomb Reaver requires level 84',
    },
  ),
])

const mercArmor = slot('merc-armor', 'Mercenary armor', [
  opt(
    'budget',
    'Smoke',
    '+50 all resistances and 20% FHR for the mercenary on a cheap 2-socket armor.',
    [endgame(), d2data()],
    {
      base: '2-socket body armor',
      runewordId: 'smoke',
      sockets: 2,
      requirement:
        '2-socket body armor: Quilted 12 / Leather 15 / Hard Leather 20 / Breast 30 Str; Smoke requires level 37',
    },
  ),
  opt(
    'budget',
    'Shaftstop',
    '30% damage reduction and +60 life on a cheap unique armor.',
    [endgame(), guide(745), d2data()],
    {
      base: 'Mesh Armor',
      requirement: 'Mesh Armor: 92 Str / level 25; Shaftstop requires level 38',
    },
  ),
  opt(
    'mid',
    'Duriel\'s Shell',
    'Cannot Be Frozen, +15 Strength, 50 cold resistance, 20 fire, lightning and poison resistance and life per level.',
    [guide(768), d2data()],
    {
      base: 'Cuirass',
      requirement: "Cuirass: 65 Str; Duriel's Shell requires level 41",
    },
  ),
  opt(
    'mid',
    'Treachery',
    'Fade proc gives 15% damage reduction and +60 all resistances plus 45% IAS; make it in a non-ethereal base so you can borrow it to pre-proc Fade.',
    [endgame(), guide(1016), d2data()],
    {
      base: '3-socket body armor',
      runewordId: 'treachery',
      sockets: 3,
      requirement:
        '3-socket body armor: Breast Plate 30 / Light Plate 41 / Mage Plate 55 Str; Treachery requires level 43',
    },
  ),
  opt(
    'best',
    'Fortitude',
    '300% enhanced damage, 25% FCR and 25-30 all resistances for the mercenary.',
    [endgame(), guide(1077), d2data()],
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
    [endgame(), d2data()],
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
    'Cheap survivability with 5% life, 10-15% physical damage reduction and 4-6% life steal.',
    [endgame(), d2data()],
    {
      base: '3-socket helm',
      runewordId: 'bulwark',
      sockets: 3,
      requirement:
        '3-socket helm: Mask 23 / Crown 55 / Great Helm 63 / Winged Helm 115 Str; Bulwark requires level 35',
    },
  ),
  opt(
    'budget',
    'Crown of Thieves',
    'Life steal, life, fire resistance and gold on a cheap unique helm.',
    [guide(1077), d2data()],
    {
      base: 'Grand Crown',
      requirement: 'Grand Crown: 103 Str / level 25; Crown of Thieves requires level 49',
    },
  ),
  opt(
    'budget',
    "Tal Rasha's Horadric Crest",
    'Life, life and mana steal, +15 all resistances and stats on a common set helm.',
    [hcNm(12438), endgame(), d2data()],
    {
      base: 'Death Mask',
      requirement: "Death Mask: 55 Str / level 25; Tal Rasha's Horadric Crest requires level 66",
    },
  ),
  opt(
    'mid',
    "Guillaume's Face",
    '35% Crushing Blow, 30% FHR and 15% Deadly Strike for mercenary damage.',
    [endgame(), d2data()],
    {
      base: 'Winged Helm',
      requirement: "Winged Helm: 115 Str / level 25; Guillaume's Face requires level 34",
    },
  ),
  opt(
    'mid',
    'Vampire Gaze',
    '15-20% damage reduction, 6-8% life and mana steal and cold damage on the standard mercenary helm.',
    [endgame(), d2data()],
    {
      base: 'Grim Helm',
      requirement: 'Grim Helm: 58 Str / level 25; Vampire Gaze requires level 41',
    },
  ),
  opt(
    'best',
    "Andariel's Visage",
    '+2 skills, 20% IAS, life steal, +25-30 Strength and -30 fire resistance.',
    [guide(1077), d2data()],
    {
      base: 'Demonhead',
      requirement: "Demonhead: 102 Str / level 55; Andariel's Visage requires level 83",
    },
  ),
  opt(
    'best',
    "Kira's Guardian",
    'Cannot Be Frozen, resistances and 20% FHR on a 0 Strength Tiara.',
    [guide(1077), d2data()],
    {
      base: 'Tiara',
      requirement: "Tiara: no Str or Dex requirement / level 52; Kira's Guardian requires level 77",
    },
  ),
])

export const MERC_GEAR: EndgameGearSlot[] = [mercWeapon, mercArmor, mercHelm]
