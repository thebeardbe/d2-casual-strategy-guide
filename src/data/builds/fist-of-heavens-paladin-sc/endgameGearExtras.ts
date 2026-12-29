import type { EndgameGearOption, EndgameGearSlot, GearSlot, GearTier, SourceRef } from '../types'
import { SOURCE, src } from './sources'

const mpE = () => src(SOURCE.maxrollEndgame)
const mpL = () => src(SOURCE.maxrollLeveling)
const d2data = () => src(SOURCE.d2data)
const scNm = (at: number) => src(SOURCE.scNightmare, at)
const scHell = (at: number) => src(SOURCE.scHell, at)
const hcHell = (at: number) => src(SOURCE.hcHell, at)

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

const gloves = slot('gloves', 'Gloves', [
  opt(
    'budget',
    'Bloodfist',
    '+40 life, 30% FHR and 10% IAS.',
    [scNm(144), scHell(150), d2data()],
    { base: 'Heavy Gloves', requirement: 'Heavy Gloves: no Str or Dex requirement; Bloodfist requires level 9', requiredStrength: 0, requiredDexterity: 0 },
  ),
  opt(
    'budget',
    'Chance Guards',
    '25-40 magic find on a cheap glove slot.',
    [mpE(), d2data()],
    { base: 'Chain Gloves', requirement: 'Chain Gloves: 25 Str; Chance Guards requires level 15', requiredStrength: 25 },
  ),
  opt(
    'budget',
    'Garnet Gloves of Fortune',
    'Fire resistance and magic find on magic gloves.',
    [mpE(), d2data()],
    { base: 'Heavy Gloves', requirement: 'Heavy Gloves: no Str or Dex requirement; magic gloves with fire resistance and magic find', requiredStrength: 0, requiredDexterity: 0 },
  ),
  opt(
    'mid',
    'Magefist',
    '20% FCR, +1 fire skills and 25% mana regen; helps reach the 75% or 125% breakpoint.',
    [mpE(), d2data()],
    { base: 'Light Gauntlets', requirement: 'Light Gauntlets: 45 Str; Magefist requires level 23', requiredStrength: 45 },
  ),
  opt(
    'best',
    'Magefist',
    'Best all-round glove for the 20% FCR breakpoint push.',
    [mpE(), d2data()],
    { base: 'Light Gauntlets', requirement: 'Light Gauntlets: 45 Str; Magefist requires level 23', requiredStrength: 45 },
  ),
  opt(
    'best',
    "Trang-Oul's Claws",
    '20% FCR and 30 cold resistance for the 125% FCR push.',
    [mpE(), d2data()],
    { base: 'Heavy Bracers', requirement: "Heavy Bracers: 58 Str / level 25; Trang-Oul's Claws requires level 45", requiredStrength: 58 },
  ),
])

const belt = slot('belt', 'Belt', [
  opt(
    'budget',
    'Goldwrap',
    '30 magic find and 10% IAS on a cheap belt.',
    [mpE(), d2data()],
    { base: 'Heavy Belt', requirement: 'Heavy Belt: 45 Str; Goldwrap requires level 27', requiredStrength: 45 },
  ),
  opt(
    'budget',
    'Rare life, resistance and FHR belt',
    'Life, resistances and FHR on a rare belt when unique belts are not ready.',
    [mpE(), d2data()],
    { requirement: 'Base varies: Belt 25 / Heavy Belt 45 / Mithril Coil 106 Str; rare belt with life, resistances and FHR' },
  ),
  opt(
    'mid',
    "Tal Rasha's Fire-Spun Cloth",
    '+20 Dexterity for block, +30 mana, 37% damage taken goes to mana and 10-15 magic find.',
    [hcHell(8805), hcHell(8816), d2data()],
    { base: 'Mesh Belt', requirement: "Mesh Belt: 58 Str / level 25; Tal Rasha's Fire-Spun Cloth requires level 53", requiredStrength: 58 },
  ),
  opt(
    'mid',
    "Thundergod's Vigor",
    '+20 Str and Vit, 10 maximum lightning resistance and 20 lightning absorb.',
    [mpE(), d2data()],
    { base: 'War Belt', requirement: "War Belt: 110 Str / level 25; Thundergod's Vigor requires level 47", requiredStrength: 110 },
  ),
  opt(
    'mid',
    "Verdungo's Hearty Cord",
    '30-40 Vitality, 10-15% damage reduction and 10% FHR.',
    [mpE(), d2data()],
    { base: 'Mithril Coil', requirement: "Mithril Coil: 106 Str / level 56; Verdungo's Hearty Cord requires level 63", requiredStrength: 106 },
  ),
  opt(
    'best',
    'Arachnid Mesh',
    '+1 skills, 20% FCR, 5% maximum mana and slows target 10%.',
    [mpE(), d2data()],
    { base: 'Spiderweb Sash', requirement: 'Spiderweb Sash: 50 Str / level 46; Arachnid Mesh requires level 80', requiredStrength: 50 },
  ),
  opt(
    'best',
    "Gheed's Wager",
    '10-20% FCR, FHR and FRW, 3-7 magic pierce and 5-15 all resistances.',
    [mpE(), d2data()],
    { base: 'Troll Belt', requirement: "Troll Belt: 151 Str / level 62; Gheed's Wager requires level 71", requiredStrength: 151 },
  ),
  opt(
    'best',
    'Caster crafted belt',
    'Crafted belt with 10-20% FCR, resistances and mana.',
    [mpE(), d2data()],
    { requirement: 'Base varies: Belt 25 / Heavy Belt 45 / Mithril Coil 106 Str; crafted belt with 10-20% FCR and resistances' },
  ),
])

const boots = slot('boots', 'Boots', [
  opt(
    'budget',
    'Rare FRW and resistance boots',
    '30% FRW with resistances on a cheap rare boot.',
    [mpE(), d2data()],
    { requirement: 'Base varies: Sharkskin Boots 47 / Battle Boots 95 / Scarabshell Boots 91 Str; rare boots with 30% FRW and resistances' },
  ),
  opt(
    'budget',
    'Waterwalk',
    '20 FRW, +15 Dexterity, +45-65 life and 5 maximum fire resistance.',
    [mpE(), d2data()],
    { base: 'Sharkskin Boots', requirement: 'Sharkskin Boots: 47 Str / level 25; Waterwalk requires level 32', requiredStrength: 47 },
  ),
  opt(
    'budget',
    'Silkweave',
    '30 FRW, 5 mana per kill and +10% maximum mana.',
    [mpE(), d2data()],
    { base: 'Mesh Boots', requirement: 'Mesh Boots: 65 Str / level 25; Silkweave requires level 36', requiredStrength: 65 },
  ),
  opt(
    'mid',
    'Sandstorm Trek',
    '20 FRW, 20 FHR, +10-15 Str and Vit and poison resistance.',
    [mpE(), d2data()],
    { base: 'Scarabshell Boots', requirement: 'Scarabshell Boots: 91 Str / level 49; Sandstorm Trek requires level 64', requiredStrength: 91 },
  ),
  opt(
    'mid',
    "Aldur's Advance",
    '40 FRW, 50 life and indestructible.',
    [mpE(), d2data()],
    { base: 'Battle Boots', requirement: "Battle Boots: 95 Str / level 25; Aldur's Advance requires level 45", requiredStrength: 95 },
  ),
  opt(
    'best',
    'War Traveler',
    '25 FRW, +10 Str and Vit and 30-50 magic find.',
    [mpE(), d2data()],
    { base: 'Battle Boots', requirement: 'Battle Boots: 95 Str / level 25; War Traveler requires level 42', requiredStrength: 95 },
  ),
  opt(
    'best',
    'Rare FRW, resistance and FHR boots',
    '30% FRW with resistances, life or FHR on a rare boot.',
    [mpE(), d2data()],
    { requirement: 'Base varies: Sharkskin Boots 47 / Battle Boots 95 / Scarabshell Boots 91 Str; rare boots with 30% FRW, resistances and FHR' },
  ),
  opt(
    'best',
    'Gore Rider',
    'Tri-Brid boot with 30 FRW, 15% Crushing Blow and 10% Open Wounds.',
    [mpE(), d2data()],
    { base: 'War Boots', requirement: 'War Boots: 125 Str (94 effective with 25% reduced requirements) / level 25; Gore Rider requires level 47', requiredStrength: 94 },
  ),
])

const amulet = slot('amulet', 'Amulet', [
  opt(
    'budget',
    'Telling of Beads',
    '+1 skills plus 35-50 poison resistance and 18 cold resistance.',
    [mpE(), d2data()],
    { requirement: 'No Str or Dex requirement; Telling of Beads requires level 30', requiredStrength: 0, requiredDexterity: 0 },
  ),
  opt(
    'budget',
    'Caster crafted amulet',
    '+2 Paladin or Combat skills with 10% FCR and resistances.',
    [mpE(), d2data()],
    { requirement: 'No Str or Dex requirement; crafted amulet with +2 Paladin or Combat skills, 10% FCR and resistances', requiredStrength: 0, requiredDexterity: 0 },
  ),
  opt(
    'mid',
    "Seraph's Hymn",
    '+2 all skills, +1-2 skill tab and bonus damage to demons and undead.',
    [mpE(), d2data()],
    { requirement: "No Str or Dex requirement; Seraph's Hymn requires level 65", requiredStrength: 0, requiredDexterity: 0 },
  ),
  opt(
    'best',
    "Mara's Kaleidoscope",
    '+2 all skills, +20-30 all resistances and +5 attributes.',
    [mpE(), d2data()],
    { requirement: "No Str or Dex requirement; Mara's Kaleidoscope requires level 67", requiredStrength: 0, requiredDexterity: 0 },
  ),
])

const rings = slot('ring', 'Rings', [
  opt(
    'budget',
    'Rare FCR and resistance ring',
    '10% FCR with resistances on a rare ring.',
    [hcHell(8794), hcHell(8805), d2data()],
    { requirement: 'No Str or Dex requirement; rare ring with 10% FCR and resistances', requiredStrength: 0, requiredDexterity: 0 },
  ),
  opt(
    'budget',
    'Nagelring',
    '15-30 magic find on a level 7 ring.',
    [mpE(), d2data()],
    { requirement: 'No Str or Dex requirement; Nagelring requires level 7', requiredStrength: 0, requiredDexterity: 0 },
  ),
  opt(
    'budget',
    'Dwarf Star',
    '+40 life, 15% fire absorb and 12-15 magic damage reduction.',
    [mpE(), d2data()],
    { requirement: 'No Str or Dex requirement; Dwarf Star requires level 45', requiredStrength: 0, requiredDexterity: 0 },
  ),
  opt(
    'mid',
    'The Stone of Jordan',
    '+1 skills, +20 mana and +25% maximum mana.',
    [mpE(), d2data()],
    { requirement: 'No Str or Dex requirement; The Stone of Jordan requires level 29', requiredStrength: 0, requiredDexterity: 0 },
  ),
  opt(
    'mid',
    "Bul-Kathos' Wedding Band",
    '+1 skills, life per level and 3-5% life steal.',
    [mpE(), d2data()],
    { requirement: "No Str or Dex requirement; Bul-Kathos' Wedding Band requires level 58", requiredStrength: 0, requiredDexterity: 0 },
  ),
  opt(
    'mid',
    'Sling',
    '10% FCR, 10-15 Energy, 3-5 magic pierce and 10-20 magic find.',
    [mpE(), d2data()],
    { requirement: 'No Str or Dex requirement; Sling requires level 50', requiredStrength: 0, requiredDexterity: 0 },
  ),
  opt(
    'mid',
    'Opalvein',
    '10% FCR, 6-8 all resistances and 1-3 life and mana per kill.',
    [mpE(), d2data()],
    { requirement: 'No Str or Dex requirement; Opalvein requires level 50', requiredStrength: 0, requiredDexterity: 0 },
  ),
  opt(
    'mid',
    "Nature's Peace",
    'Prevents Nihlathak Corpse Explosion and adds damage reduction.',
    [mpE(), d2data()],
    { requirement: "No Str or Dex requirement; Nature's Peace requires level 69", requiredStrength: 0, requiredDexterity: 0 },
  ),
  opt(
    'best',
    'Wisp Projector',
    '10-20% lightning absorb and 10-20 magic find.',
    [mpE(), d2data()],
    { requirement: 'No Str or Dex requirement; Wisp Projector requires level 76', requiredStrength: 0, requiredDexterity: 0 },
  ),
  opt(
    'best',
    'Raven Frost',
    'Cannot Be Frozen and Dexterity when you need it on the Tri-Brid.',
    [mpE(), d2data()],
    { requirement: 'No Str or Dex requirement; Raven Frost requires level 45', requiredStrength: 0, requiredDexterity: 0 },
  ),
])

const charms = slot('charms', 'Charms', [
  opt(
    'budget',
    '+Combat Skills grand charms',
    '+1 Paladin Combat skills each for Fist of the Heavens, Holy Bolt and Holy Shield.',
    [mpE(), d2data()],
    { requirement: 'Charm: no Str or Dex requirement', requiredStrength: 0, requiredDexterity: 0 },
  ),
  opt(
    'budget',
    'Life, resistance, FHR and FRW small and large charms',
    'Fill resistance gaps and add life, FHR and movement to the empty charm slots.',
    [mpE(), hcHell(8860), d2data()],
    { requirement: 'Charm: no Str or Dex requirement', requiredStrength: 0, requiredDexterity: 0 },
  ),
  opt(
    'mid',
    "Gheed's Fortune",
    '20-40 magic find, gold and lower vendor prices.',
    [mpE(), d2data()],
    { requirement: "Charm: no Str or Dex requirement; Gheed's Fortune requires level 62", requiredStrength: 0, requiredDexterity: 0 },
  ),
  opt(
    'mid',
    'Hellfire Torch (Paladin)',
    '+3 Paladin skills, +10-20 attributes and +10-20 all resistances.',
    [mpE(), d2data()],
    { requirement: 'Charm: no Str or Dex requirement; Hellfire Torch requires level 75', requiredStrength: 0, requiredDexterity: 0 },
  ),
  opt(
    'mid',
    'Annihilus',
    '+1 all skills, +10-20 attributes and +10-20 all resistances.',
    [mpE(), d2data()],
    { requirement: 'Charm: no Str or Dex requirement; Annihilus requires level 70', requiredStrength: 0, requiredDexterity: 0 },
  ),
  opt(
    'best',
    'Black Cleft or Renewed Black Cleft',
    'Sunders magic immunity for magic immune undead; pair it with magic pierce from Sling, Gheed\'s Wager or Hellwarden\'s Will.',
    [mpE(), d2data()],
    { requirement: 'Charm: no Str or Dex requirement; Black Cleft requires level 75', requiredStrength: 0, requiredDexterity: 0 },
  ),
  opt(
    'best',
    'FHR, life and resistance small charms',
    'Cap FHR and resistances and fill the rest with life.',
    [mpE(), d2data()],
    { requirement: 'Charm: no Str or Dex requirement', requiredStrength: 0, requiredDexterity: 0 },
  ),
])

const weaponSwap = slot('weapon-swap', 'Weapon swap', [
  opt(
    'budget',
    'Staff of Teleportation',
    'Shop Ormus between level 20 and 23 for Teleport charges until Enigma.',
    [scNm(3599), mpL(), d2data()],
    { base: 'Battle Staff', requirement: 'Battle Staff: no Str or Dex requirement; Teleport charges require level 24', requiredStrength: 0, requiredDexterity: 0 },
  ),
  opt(
    'mid',
    'Gull',
    '100% magic find on swap for boss kills.',
    [mpE(), d2data()],
    { base: 'Dagger', requirement: 'Dagger: no Str or Dex requirement; Gull requires level 4', requiredStrength: 0, requiredDexterity: 0 },
  ),
  opt(
    'mid',
    'Blade of Ali Baba',
    'Magic find per level and 2 sockets on a cheap swap weapon.',
    [mpE(), d2data()],
    { base: 'Tulwar', requirement: 'Tulwar: 70 Str / 42 Dex / level 25; Blade of Ali Baba requires level 35', requiredStrength: 70, requiredDexterity: 42 },
  ),
  opt(
    'best',
    'Call to Arms',
    'Battle Command and Battle Orders buffs on swap; pair with a Spirit or Lidless Wall off-hand.',
    [mpE(), d2data()],
    { base: 'War Scepter', runewordId: 'call-to-arms', sockets: 5, requirement: 'War Scepter: 55 Str; Call to Arms requires level 57', requiredStrength: 55 },
  ),
])

export const JEWELRY_GEAR: EndgameGearSlot[] = [gloves, belt, boots, amulet, rings, charms, weaponSwap]
