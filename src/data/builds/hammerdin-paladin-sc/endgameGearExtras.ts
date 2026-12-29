import type { EndgameGearOption, EndgameGearSlot, GearSlot, GearTier, SourceRef } from '../types'
import { SOURCE, src } from './sources'

const leveling = () => src(SOURCE.maxrollLeveling)
const endgame = () => src(SOURCE.maxrollHammerdin)
const guide = (at: number) => src(SOURCE.hammerGuide, at)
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
    'The Eye of Etlich',
    '+1 skills and life steal early.',
    [leveling(), d2data()],
    { requirement: 'No Str or Dex requirement; The Eye of Etlich requires level 15', requiredStrength: 0, requiredDexterity: 0 },
  ),
  opt(
    'budget',
    'Telling of Beads',
    '+1 skills plus poison and cold resistance.',
    [guide(888), d2data()],
    { requirement: 'No Str or Dex requirement; Telling of Beads requires level 30', requiredStrength: 0, requiredDexterity: 0 },
  ),
  opt(
    'budget',
    "Highlord's Wrath",
    '+1 skills, 35 lightning resistance and 20% IAS.',
    [guide(895), d2data()],
    { requirement: "No Str or Dex requirement; Highlord's Wrath requires level 65", requiredStrength: 0, requiredDexterity: 0 },
  ),
  opt(
    'budget',
    "Seraph's Hymn",
    '+2 all skills, +1-2 Combat skills and bonus damage to demons and undead.',
    [guide(891), d2data()],
    { requirement: "No Str or Dex requirement; Seraph's Hymn requires level 65", requiredStrength: 0, requiredDexterity: 0 },
  ),
  opt(
    'mid',
    "Mara's Kaleidoscope",
    '+2 all skills, +20-30 all resistances and +5 attributes.',
    [leveling(), endgame(), d2data()],
    { requirement: "No Str or Dex requirement; Mara's Kaleidoscope requires level 67", requiredStrength: 0, requiredDexterity: 0 },
  ),
  opt(
    'best',
    'Caster crafted amulet',
    '+2 Paladin or Combat skills, 10% FCR and resistances on a crafted amulet.',
    [endgame(), d2data()],
    { requirement: 'No Str or Dex requirement; crafted amulet with +2 Paladin or Combat skills, 10% FCR and resistances', requiredStrength: 0, requiredDexterity: 0 },
  ),
])

const rings = slot('ring', 'Rings', [
  opt(
    'budget',
    'Nagelring',
    '15-30 magic find on a level 7 ring.',
    [guide(881), d2data()],
    { requirement: 'No Str or Dex requirement; Nagelring requires level 7', requiredStrength: 0, requiredDexterity: 0 },
  ),
  opt(
    'budget',
    'Dwarf Star',
    '+40 life, 15% fire absorb and 12-15 magic damage reduction.',
    [guide(883), d2data()],
    { requirement: 'No Str or Dex requirement; Dwarf Star requires level 45', requiredStrength: 0, requiredDexterity: 0 },
  ),
  opt(
    'budget',
    'Rare FCR and resistance ring',
    '10% FCR with resistances on a rare ring.',
    [guide(700), d2data()],
    { requirement: 'No Str or Dex requirement; rare ring with 10% FCR and resistances', requiredStrength: 0, requiredDexterity: 0 },
  ),
  opt(
    'mid',
    'The Stone of Jordan',
    '+1 skills, +20 mana and +25% maximum mana.',
    [endgame(), guide(482), d2data()],
    { requirement: 'No Str or Dex requirement; The Stone of Jordan requires level 29', requiredStrength: 0, requiredDexterity: 0 },
  ),
  opt(
    'mid',
    "Bul-Kathos' Wedding Band",
    '+1 skills, life per level and life steal.',
    [endgame(), d2data()],
    { requirement: "No Str or Dex requirement; Bul-Kathos' Wedding Band requires level 58", requiredStrength: 0, requiredDexterity: 0 },
  ),
  opt(
    'mid',
    'Sling',
    '10% FCR, Energy, 3-5 magic pierce and 10-20 magic find for the 125% FCR setup.',
    [endgame(), d2data()],
    { requirement: 'No Str or Dex requirement; Sling requires level 50', requiredStrength: 0, requiredDexterity: 0 },
  ),
  opt(
    'mid',
    'Opalvein',
    '10% FCR, 6-8 all resistances and life and mana per kill.',
    [endgame(), d2data()],
    { requirement: 'No Str or Dex requirement; Opalvein requires level 50', requiredStrength: 0, requiredDexterity: 0 },
  ),
  opt(
    'mid',
    "Nature's Peace",
    'Prevents Nihlathak Corpse Explosion and adds damage reduction.',
    [endgame(), d2data()],
    { requirement: "No Str or Dex requirement; Nature's Peace requires level 69", requiredStrength: 0, requiredDexterity: 0 },
  ),
  opt(
    'best',
    'Wisp Projector',
    'Lightning absorb and magic find.',
    [endgame(), d2data()],
    { requirement: 'No Str or Dex requirement; Wisp Projector requires level 76', requiredStrength: 0, requiredDexterity: 0 },
  ),
  opt(
    'best',
    'Stone of Jordan x2 or Stone of Jordan with Sling, Bul-Kathos or Opalvein',
    '+1 skills per ring plus FCR or magic pierce depending on the pair.',
    [endgame(), d2data()],
    {
      requirement:
        "No Str or Dex requirement; Stone of Jordan level 29, Bul-Kathos' Wedding Band level 58, Sling and Opalvein level 50",
      requiredStrength: 0,
      requiredDexterity: 0,
    },
  ),
])

const charms = slot('charms', 'Charms', [
  opt(
    'budget',
    '+Combat Skills grand charms',
    '+1 Paladin Combat skills each, for hammer and Holy Shield levels.',
    [endgame(), d2data()],
    { requirement: 'Charm: no Str or Dex requirement', requiredStrength: 0, requiredDexterity: 0 },
  ),
  opt(
    'budget',
    'Life and resistance small charms',
    'Fill resistance gaps and add life while you gear up.',
    [endgame(), leveling(), d2data()],
    { requirement: 'Charm: no Str or Dex requirement', requiredStrength: 0, requiredDexterity: 0 },
  ),
  opt(
    'mid',
    "Gheed's Fortune",
    'Magic find, gold and vendor prices.',
    [endgame(), d2data()],
    { requirement: "Charm: no Str or Dex requirement; Gheed's Fortune requires level 62", requiredStrength: 0, requiredDexterity: 0 },
  ),
  opt(
    'mid',
    'Hellfire Torch (Paladin)',
    '+3 Paladin skills, attributes and resistances.',
    [endgame(), d2data()],
    { requirement: 'Charm: no Str or Dex requirement; Hellfire Torch requires level 75', requiredStrength: 0, requiredDexterity: 0 },
  ),
  opt(
    'mid',
    'Annihilus',
    '+1 all skills, attributes and resistances.',
    [endgame(), d2data()],
    { requirement: 'Charm: no Str or Dex requirement; Annihilus requires level 70', requiredStrength: 0, requiredDexterity: 0 },
  ),
  opt(
    'best',
    'Black Cleft or Renewed Black Cleft',
    'Sunders magic immunity for magic immunes; pair it with magic pierce from Sling, Gheed\'s Wager or Hellwarden\'s Will.',
    [endgame(), d2data()],
    { requirement: 'Charm: no Str or Dex requirement; Black Cleft requires level 75', requiredStrength: 0, requiredDexterity: 0 },
  ),
  opt(
    'best',
    'FHR, life and resistance small charms',
    'Cap FHR and resistances and fill the rest with life.',
    [endgame(), d2data()],
    { requirement: 'Charm: no Str or Dex requirement', requiredStrength: 0, requiredDexterity: 0 },
  ),
])

const weaponSwap = slot('weapon-swap', 'Weapon swap', [
  opt(
    'budget',
    'Staff of Teleportation',
    'Shop Ormus between level 20 and 23 for Teleport charges until Enigma.',
    [leveling(), d2data()],
    { base: 'Battle Staff', requirement: 'Battle Staff: no Str or Dex requirement; Teleport charges require level 24', requiredStrength: 0, requiredDexterity: 0 },
  ),
  opt(
    'mid',
    'Gull',
    '100% magic find on swap for boss kills.',
    [endgame(), d2data()],
    { base: 'Dagger', requirement: 'Dagger: no Str or Dex requirement; Gull requires level 4', requiredStrength: 0, requiredDexterity: 0 },
  ),
  opt(
    'mid',
    'Blade of Ali Baba',
    'Magic find per level and 2 sockets on a cheap swap weapon.',
    [endgame(), d2data()],
    { base: 'Tulwar', requirement: 'Tulwar: 70 Str / 42 Dex / level 25; Blade of Ali Baba requires level 35', requiredStrength: 70, requiredDexterity: 42 },
  ),
  opt(
    'best',
    'Call to Arms',
    'Battle Command and Battle Orders buffs on swap.',
    [endgame(), d2data()],
    { base: 'War Scepter', runewordId: 'call-to-arms', sockets: 5, requirement: 'War Scepter: 55 Str; Call to Arms requires level 57', requiredStrength: 55 },
  ),
])

export const EXTRA_GEAR: EndgameGearSlot[] = [amulet, rings, charms, weaponSwap]
