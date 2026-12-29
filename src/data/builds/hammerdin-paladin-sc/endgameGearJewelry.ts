import type { EndgameGearOption, EndgameGearSlot, GearSlot, GearTier, SourceRef } from '../types'
import { SOURCE, src } from './sources'

const leveling = () => src(SOURCE.maxrollLeveling)
const endgame = () => src(SOURCE.maxrollHammerdin)
const guide = (at: number) => src(SOURCE.hammerGuide, at)
const paladinLv = (at: number) => src(SOURCE.paladinLeveling, at)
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

const gloves = slot('gloves', 'Gloves', [
  opt(
    'budget',
    'Bloodfist',
    '+40 life, 30% FHR and 10% IAS.',
    [leveling(), paladinLv(469), d2data()],
    { base: 'Heavy Gloves', requirement: 'Heavy Gloves: no Str or Dex requirement; Bloodfist requires level 9', requiredStrength: 0, requiredDexterity: 0 },
  ),
  opt(
    'budget',
    'Chance Guards',
    '25-40 magic find on a cheap glove slot.',
    [guide(1034), d2data()],
    { base: 'Chain Gloves', requirement: 'Chain Gloves: 25 Str; Chance Guards requires level 15', requiredStrength: 25 },
  ),
  opt(
    'budget',
    'Frostburn',
    '+40% maximum mana for hammer costs.',
    [guide(1037), d2data()],
    { base: 'Gauntlets', requirement: 'Gauntlets: 60 Str; Frostburn requires level 29', requiredStrength: 60 },
  ),
  opt(
    'mid',
    'Magefist',
    '20% FCR plus mana regen and helps hit the 75% or 125% breakpoint.',
    [leveling(), guide(1025), d2data()],
    { base: 'Light Gauntlets', requirement: 'Light Gauntlets: 45 Str; Magefist requires level 23', requiredStrength: 45 },
  ),
  opt(
    'mid',
    "Trang-Oul's Claws",
    '20% FCR and 30 cold resistance.',
    [guide(1025), endgame(), d2data()],
    {
      base: 'Heavy Bracers',
      requirement: "Heavy Bracers: 58 Str / level 25; Trang-Oul's Claws requires level 45",
      requiredStrength: 58,
    },
  ),
  opt(
    'best',
    'Rare FCR and resistance gloves',
    '20% FCR with resistances and life when Magefist or Trang-Oul\'s Claws leave gaps.',
    [endgame(), d2data()],
    {
      base: 'Light Gauntlets',
      requirement: 'Light Gauntlets 45 / Heavy Bracers 58 / Gauntlets 60 Str; rare gloves with 20% FCR',
      requiredStrength: 45,
    },
  ),
])

const belt = slot('belt', 'Belt', [
  opt(
    'budget',
    'Nightsmoke',
    '10 all resistances, 50% damage taken goes to mana and +20 mana.',
    [guide(849), d2data()],
    { base: 'Belt', requirement: 'Belt: 25 Str; Nightsmoke requires level 20', requiredStrength: 25 },
  ),
  opt(
    'budget',
    'Goldwrap',
    '30 magic find and 10% IAS.',
    [guide(853), d2data()],
    { base: 'Heavy Belt', requirement: 'Heavy Belt: 45 Str; Goldwrap requires level 27', requiredStrength: 45 },
  ),
  opt(
    'budget',
    'String of Ears',
    '10-15% damage reduction and 6-8% life steal.',
    [guide(850), d2data()],
    { base: 'Demonhide Sash', requirement: 'Demonhide Sash: 20 Str / level 24; String of Ears requires level 29', requiredStrength: 20 },
  ),
  opt(
    'budget',
    "Immortal King's Detail",
    '28 fire resistance, 31 lightning resistance and +25 Strength.',
    [endgame(), d2data()],
    { base: 'War Belt', requirement: "War Belt: 110 Str / level 25; Immortal King's Detail requires level 29", requiredStrength: 110 },
  ),
  opt(
    'budget',
    "Thundergod's Vigor",
    'Lightning absorb and max lightning resistance plus +20 Str/Vit for Burning Souls.',
    [guide(853), d2data()],
    { base: 'War Belt', requirement: "War Belt: 110 Str / level 25; Thundergod's Vigor requires level 47", requiredStrength: 110 },
  ),
  opt(
    'mid',
    "Verdungo's Hearty Cord",
    '30-40 Vitality, 10-15% damage reduction and 10% FHR.',
    [guide(861), d2data()],
    { base: 'Mithril Coil', requirement: "Mithril Coil: 106 Str / level 56; Verdungo's Hearty Cord requires level 63", requiredStrength: 106 },
  ),
  opt(
    'mid',
    'Rare life, resistance and FHR belt',
    'Life, resistances and FHR on a rare belt when unique belts are not ready.',
    [guide(864), d2data()],
    { requirement: 'Base varies: Belt 25 / Heavy Belt 45 / Mithril Coil 106 Str; rare belt with life, resistances and FHR' },
  ),
  opt(
    'best',
    'Arachnid Mesh',
    '+1 skills, 20% FCR, 5% maximum mana and slows target 10%.',
    [endgame(), guide(485), d2data()],
    { base: 'Spiderweb Sash', requirement: 'Spiderweb Sash: 50 Str; Arachnid Mesh requires level 80', requiredStrength: 50 },
  ),
  opt(
    'best',
    "Gheed's Wager",
    '10-20% FCR, FHR and FRW, 3-7 magic pierce and 5-15 all resistances.',
    [endgame(), d2data()],
    { base: 'Troll Belt', requirement: "Troll Belt: 151 Str / level 62; Gheed's Wager requires level 71", requiredStrength: 151 },
  ),
])

const boots = slot('boots', 'Boots', [
  opt(
    'budget',
    "Hsarus' Iron Heel",
    '20 FRW and 25 fire resistance on a low level set boot.',
    [guide(1050), d2data()],
    { base: 'Chain Boots', requirement: "Chain Boots: 30 Str; Hsarus' Iron Heel requires level 3", requiredStrength: 30 },
  ),
  opt(
    'budget',
    'Infernostride',
    '20 FRW, 30 fire resistance and 10 maximum fire resistance.',
    [guide(1057), d2data()],
    { base: 'Demonhide Boots', requirement: 'Demonhide Boots: 20 Str / level 24; Infernostride requires level 29', requiredStrength: 20 },
  ),
  opt(
    'mid',
    'Waterwalk',
    '20 FRW, +15 Dexterity, +45-65 life and 5 maximum fire resistance.',
    [guide(1050), d2data()],
    { base: 'Sharkskin Boots', requirement: 'Sharkskin Boots: 47 Str / level 25; Waterwalk requires level 32', requiredStrength: 47 },
  ),
  opt(
    'mid',
    "Natalya's Soul",
    '40 FRW plus cold and lightning resistance.',
    [guide(1056), d2data()],
    { base: 'Mesh Boots', requirement: "Mesh Boots: 65 Str / level 25; Natalya's Soul requires level 25", requiredStrength: 65 },
  ),
  opt(
    'mid',
    "Aldur's Advance",
    '40 FRW, 50 life and 40-50 fire resistance.',
    [guide(1056), d2data()],
    { base: 'Battle Boots', requirement: "Battle Boots: 95 Str / level 25; Aldur's Advance requires level 45", requiredStrength: 95 },
  ),
  opt(
    'best',
    'War Traveler',
    '25 FRW, +10 Str/Vit and 30-50 magic find.',
    [guide(1053), d2data()],
    { base: 'Battle Boots', requirement: 'Battle Boots: 95 Str / level 25; War Traveler requires level 42', requiredStrength: 95 },
  ),
  opt(
    'best',
    'Sandstorm Trek',
    '20 FRW, 20 FHR, +10-15 Str/Vit and poison resistance.',
    [endgame(), d2data()],
    { base: 'Scarabshell Boots', requirement: 'Scarabshell Boots: 91 Str / level 49; Sandstorm Trek requires level 64', requiredStrength: 91 },
  ),
  opt(
    'best',
    'Rare FRW and resistance boots',
    '30 FRW with resistances, life or FHR on a rare boot.',
    [endgame(), d2data()],
    { requirement: 'Base varies: Sharkskin Boots 47 / Battle Boots 95 / Scarabshell Boots 91 Str; rare boots with 30% FRW and resistances' },
  ),
])

export const JEWELRY_GEAR: EndgameGearSlot[] = [gloves, belt, boots]
