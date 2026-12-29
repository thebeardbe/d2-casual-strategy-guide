import type { EndgameGearOption, EndgameGearSlot, GearSlot, GearTier, SourceRef } from '../types'
import { SOURCE, src } from './sources'

const guide = (at: number) => src(SOURCE.smiterGuide, at)
const hcHell = (at: number) => src(SOURCE.hcHell, at)
const hcUbers = (at: number) => src(SOURCE.hcUbers, at)
const leveling = () => src(SOURCE.maxrollLeveling)
const endgame = () => src(SOURCE.maxrollSmiter)
const d2data = () => src(SOURCE.d2data)

interface Extra {
  base?: string
  runewordId?: string
  sockets?: number
  requirement: string
  requiredStrength?: number
  requiredDexterity?: number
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
    ...(extra.requiredStrength !== undefined ? { requiredStrength: extra.requiredStrength } : {}),
    ...(extra.requiredDexterity !== undefined ? { requiredDexterity: extra.requiredDexterity } : {}),
    sources,
  }
}

function slot(slotId: GearSlot, label: string, options: EndgameGearOption[]): EndgameGearSlot {
  return { slot: slotId, label, options }
}

const amulet = slot('amulet', 'Amulet', [
  opt(
    'budget',
    'Prismatic Amulet',
    'Crafted amulet with one of each Perfect Gem plus a magic amulet for cheap all resistances.',
    [hcHell(459), endgame(), d2data()],
    {
      requirement: 'Crafted Prismatic Amulet: magic amulet plus one of each Perfect Gem; +20 all resistances',
      requiredStrength: 0,
      requiredDexterity: 0,
    },
  ),
  opt(
    'budget',
    'The Eye of Etlich',
    '+1 all skills and 3-7% life steal early.',
    [leveling(), d2data()],
    {
      requirement: 'No Str or Dex requirement; The Eye of Etlich requires level 15',
      requiredStrength: 0,
      requiredDexterity: 0,
    },
  ),
  opt(
    'budget',
    "Saracen's Chance",
    '15-25 all resistances and +12 all stats on a cheap amulet.',
    [guide(822), d2data()],
    {
      requirement: "No Str or Dex requirement; Saracen's Chance requires level 47",
      requiredStrength: 0,
      requiredDexterity: 0,
    },
  ),
  opt(
    'budget',
    'The Rising Sun',
    'Fire absorb per level and +4 light radius on a cheap amulet.',
    [guide(822), d2data()],
    {
      requirement: 'No Str or Dex requirement; The Rising Sun requires level 65',
      requiredStrength: 0,
      requiredDexterity: 0,
    },
  ),
  opt(
    'budget',
    'Rare amulet',
    'Life, resistances and +Paladin or +Combat skills; the HC Ubers run had +2 Combat, 15 Dexterity and high lightning resistance.',
    [guide(806), hcUbers(3821), d2data()],
    {
      requirement: 'No Str or Dex requirement; rare amulet with +2 Paladin or Combat skills, life and resistances',
      requiredStrength: 0,
      requiredDexterity: 0,
    },
  ),
  opt(
    'mid',
    "Mara's Kaleidoscope",
    '+2 all skills, +20-30 all resistances and +5 attributes.',
    [guide(365), endgame(), d2data()],
    {
      requirement: "No Str or Dex requirement; Mara's Kaleidoscope requires level 67",
      requiredStrength: 0,
      requiredDexterity: 0,
    },
  ),
  opt(
    'mid',
    "Highlord's Wrath",
    '+1 all skills, 20% IAS and +35 lightning resistance.',
    [guide(365), guide(829), d2data()],
    {
      requirement: "No Str or Dex requirement; Highlord's Wrath requires level 65",
      requiredStrength: 0,
      requiredDexterity: 0,
    },
  ),
  opt(
    'mid',
    "Seraph's Hymn",
    '+2 all skills and +1-2 Combat skills; its bonus damage to demons and undead does not apply to Smite.',
    [endgame(), d2data()],
    {
      requirement: "No Str or Dex requirement; Seraph's Hymn requires level 65",
      requiredStrength: 0,
      requiredDexterity: 0,
    },
  ),
  opt(
    'best',
    'Metalgrid',
    '+25-35 all resistances, 300-350 defense, 400-450 Attack Rating and Iron Golem charges.',
    [endgame(), d2data()],
    {
      requirement: 'No Str or Dex requirement; Metalgrid requires level 81',
      requiredStrength: 0,
      requiredDexterity: 0,
    },
  ),
])

const rings = slot('ring', 'Rings', [
  opt(
    'budget',
    'Rare or Blood Crafted Ring',
    'Resistances, life, Strength or +skills on a rare or crafted ring.',
    [guide(803), hcHell(13971), endgame(), d2data()],
    {
      requirement: 'No Str or Dex requirement; rare or Blood Crafted ring with 10% FCR, resistances or +1 skills',
      requiredStrength: 0,
      requiredDexterity: 0,
    },
  ),
  opt(
    'budget',
    'Dwarf Star',
    '+40 life, 15% fire absorb and 12-15 magic damage reduction for Diablo and Ubers.',
    [guide(319), guide(477), d2data()],
    {
      requirement: 'No Str or Dex requirement; Dwarf Star requires level 45',
      requiredStrength: 0,
      requiredDexterity: 0,
    },
  ),
  opt(
    'budget',
    'Raven Frost',
    'Cannot Be Frozen, +15-20 Dexterity and 20% cold absorb; great if you also do Ubers.',
    [guide(317), guide(470), d2data()],
    {
      requirement: 'No Str or Dex requirement; Raven Frost requires level 45',
      requiredStrength: 0,
      requiredDexterity: 0,
    },
  ),
  opt(
    'mid',
    "Bul-Kathos' Wedding Band",
    '+1 all skills, 3-5% life steal and 4 life per level.',
    [endgame(), d2data()],
    {
      requirement: "No Str or Dex requirement; Bul-Kathos' Wedding Band requires level 58",
      requiredStrength: 0,
      requiredDexterity: 0,
    },
  ),
  opt(
    'mid',
    'Stone of Jordan',
    '+1 all skills, +20 mana and +25% maximum mana.',
    [leveling(), d2data()],
    {
      requirement: 'No Str or Dex requirement; Stone of Jordan requires level 29',
      requiredStrength: 0,
      requiredDexterity: 0,
    },
  ),
  opt(
    'best',
    'Wisp Projector',
    '10-20% lightning absorb, 10-20% magic find and Oak Sage, Heart of Wolverine or Spirit of Barbs charges.',
    [guide(789), endgame(), d2data()],
    {
      requirement: 'No Str or Dex requirement; Wisp Projector requires level 76',
      requiredStrength: 0,
      requiredDexterity: 0,
    },
  ),
])

const charms = slot('charms', 'Charms', [
  opt(
    'budget',
    'Small Charms',
    '20 life, 11 mana, resistances or FHR small charms fill every spare inventory slot.',
    [guide(570), endgame(), d2data()],
    {
      requirement: 'Charm: no Str or Dex requirement; 20 life, 11 mana, resistance or FHR small charms',
      requiredStrength: 0,
      requiredDexterity: 0,
    },
  ),
  opt(
    'mid',
    '+Combat Skills grand charms',
    '+1 Paladin Combat skills each raises Smite and Holy Shield; optional, since you do not strictly need them.',
    [guide(554), endgame(), d2data()],
    {
      requirement: 'Charm: no Str or Dex requirement; +1 Paladin Combat Skills grand charm',
      requiredStrength: 0,
      requiredDexterity: 0,
    },
  ),
  opt(
    'mid',
    'Annihilus',
    '+1 all skills, +10-20 all stats, +10-20 all resistances and +5-10% experience.',
    [endgame(), d2data()],
    {
      requirement: 'Charm: no Str or Dex requirement; Annihilus requires level 70',
      requiredStrength: 0,
      requiredDexterity: 0,
    },
  ),
  opt(
    'best',
    'Hellfire Torch (Paladin)',
    '+3 Paladin skills, +10-20 all stats, +10-20 all resistances and 5-10% chance to cast level 10 Diablo Firestorm; the Ubers reward.',
    [endgame(), hcUbers(3646), d2data()],
    {
      requirement: 'Charm: no Str or Dex requirement; Hellfire Torch requires level 75',
      requiredStrength: 0,
      requiredDexterity: 0,
    },
  ),
  opt(
    'best',
    'FHR, life and resistance small charms',
    'Cap FHR at 48% and resistances, then fill the rest of your inventory with life.',
    [endgame(), d2data()],
    {
      requirement: 'Charm: no Str or Dex requirement; 20 life, 11 mana or FHR and resistance small charms',
      requiredStrength: 0,
      requiredDexterity: 0,
    },
  ),
])

const weaponSwap = slot('weapon-swap', 'Weapon swap', [
  opt(
    'budget',
    'Wand with Life Tap charges',
    'Cast Life Tap on bosses before swapping back to Smite with Fanaticism; shop it at Akara or Drognan in Nightmare.',
    [endgame(), guide(699), hcHell(2550), hcUbers(3141)],
    {
      requirement: 'Magic wand: no Str or Dex requirement; Life Tap charges shopped at Akara or Drognan in Nightmare (Act 1 or 2)',
      requiredStrength: 0,
      requiredDexterity: 0,
    },
  ),
  opt(
    'mid',
    'Staff of Teleportation',
    'Teleport charges for mobility and telestomping without Enigma; shop it at Ormus before level 24.',
    [leveling(), endgame(), hcUbers(4046)],
    {
      base: 'Battle Staff',
      requirement: 'Battle Staff: no Str or Dex requirement; Teleport charges require level 24',
      requiredStrength: 0,
      requiredDexterity: 0,
    },
  ),
  opt(
    'budget',
    'Marrowwalk',
    'Level 10-12 Life Tap charges on boots as an alternative to a wand.',
    [guide(738), d2data()],
    {
      base: 'Boneweave Boots',
      requirement: 'Boneweave Boots: 118 Str / level 54; Marrowwalk requires level 66',
      requiredStrength: 118,
    },
  ),
  opt(
    'best',
    'Call to Arms with Spirit off-hand',
    'Pre-buff Battle Command twice and Battle Orders at the start of each run, and cast Holy Shield on the +skills swap.',
    [endgame(), guide(487), d2data()],
    {
      base: 'Crystal Sword',
      runewordId: 'call-to-arms',
      sockets: 5,
      requirement: 'Crystal Sword: 43 Str; Call to Arms requires level 57',
      requiredStrength: 43,
    },
  ),
])

export const ACCESSORY_GEAR: EndgameGearSlot[] = [amulet, rings, charms, weaponSwap]
