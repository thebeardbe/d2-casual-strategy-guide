import type { EndgameGearOption, EndgameGearSlot, GearSlot, GearTier, SourceRef } from '../types'
import { SOURCE, src } from './sources'

const guide = (at: number) => src(SOURCE.smiterGuide, at)
const hcNormal = (at: number) => src(SOURCE.hcNormal, at)
const hcNm = (at: number) => src(SOURCE.hcNightmare, at)
const hcUbers = (at: number) => src(SOURCE.hcUbers, at)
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

const gloves = slot('gloves', 'Gloves', [
  opt(
    'budget',
    'Bloodfist',
    '+40 life, 30% FHR and 10% IAS on a cheap pair of gloves.',
    [guide(919), endgame(), d2data()],
    {
      base: 'Heavy Gloves',
      requirement: 'Heavy Gloves: no Str or Dex requirement; Bloodfist requires level 9',
      requiredStrength: 0,
      requiredDexterity: 0,
    },
  ),
  opt(
    'budget',
    "Death's Hand",
    'Pairs with Death\'s Guard for 30% IAS, 15 all resistances, Cannot Be Frozen and 50 poison resistance.',
    [hcNm(173), endgame(), d2data()],
    {
      base: 'Leather Gloves',
      requirement: "Leather Gloves: no Str or Dex requirement; Death's Hand requires level 6",
      requiredStrength: 0,
      requiredDexterity: 0,
    },
  ),
  opt(
    'budget',
    "Cleglaw's Pincers",
    'Slows target by 25% with knockback on a cheap set glove; the HC Normal run used it.',
    [hcNormal(14559), d2data()],
    {
      base: 'Chain Gloves',
      requirement: "Chain Gloves: 25 Str; Cleglaw's Pincers requires level 4",
      requiredStrength: 25,
    },
  ),
  opt(
    'budget',
    'Laying of Hands',
    'Only its 50 fire resistance and 20% IAS matter; its bonus damage to demons does not apply to Smite.',
    [guide(922), endgame(), d2data()],
    {
      base: 'Bramble Mitts',
      requirement: 'Bramble Mitts: 50 Str / level 42; Laying of Hands requires level 63',
      requiredStrength: 50,
    },
  ),
  opt(
    'budget',
    '20% IAS rare gloves',
    'Shopped or dropped gloves with 20% IAS make a big difference to Smite speed.',
    [guide(922), d2data()],
    {
      requirement: 'Any gloves: no Str or Dex requirement; 20% IAS rare gloves',
      requiredStrength: 0,
      requiredDexterity: 0,
    },
  ),
  opt(
    'mid',
    "Dracul's Grasp",
    '5-10% chance of level 10 Life Tap on striking, 25% Open Wounds, +10-15 Strength and 7-10% life steal.',
    [endgame(), guide(467), d2data()],
    {
      base: 'Vampirebone Gloves',
      requirement: "Vampirebone Gloves: 50 Str / level 47; Dracul's Grasp requires level 76",
      requiredStrength: 50,
    },
  ),
  opt(
    'best',
    'Blood Crafted Gloves',
    '5-10% Crushing Blow plus life and leech; listed by Maxroll to reach 95% Crushing Blow with Last Wish and Gore Rider.',
    [endgame(), d2data()],
    {
      requirement: 'Crafted Blood gloves: Heavy Gloves 0 / Sharkskin 20 / Vampirebone 50 Str; 5-10% Crushing Blow',
      requiredStrength: 0,
      requiredDexterity: 0,
    },
  ),
])

const belt = slot('belt', 'Belt', [
  opt(
    'budget',
    "Death's Guard",
    'Cannot Be Frozen and pairs with Death\'s Hand for 30% IAS, 15 all resistances and 50 poison resistance.',
    [hcNm(173), endgame(), d2data()],
    {
      base: 'Sash',
      requirement: "Sash: no Str or Dex requirement; Death's Guard requires level 6",
      requiredStrength: 0,
      requiredDexterity: 0,
    },
  ),
  opt(
    'budget',
    'Nightsmoke',
    '+10 all resistances, 50% damage taken goes to mana and +20 mana on a cheap belt.',
    [endgame(), d2data()],
    {
      base: 'Belt',
      requirement: 'Belt: 25 Str; Nightsmoke requires level 20',
      requiredStrength: 25,
    },
  ),
  opt(
    'budget',
    'Blood Crafted Belt',
    'Maxroll Starter belt with crafted life and resistances.',
    [endgame(), d2data()],
    {
      requirement: 'Crafted Blood belt: Belt 25 / Heavy Belt 45 / War Belt 110 Str; crafted life and resistances',
    },
  ),
  opt(
    'budget',
    'String of Ears',
    '10-15% damage reduction, 6-8% life steal and 10-15 magic damage reduction on a cheap belt.',
    [guide(837), endgame(), d2data()],
    {
      base: 'Demonhide Sash',
      requirement: 'Demonhide Sash: 20 Str / level 24; String of Ears requires level 29',
      requiredStrength: 20,
    },
  ),
  opt(
    'budget',
    'Goldwrap',
    '10% IAS and 30% magic find on a cheap belt.',
    [guide(854), d2data()],
    {
      base: 'Heavy Belt',
      requirement: 'Heavy Belt: 45 Str; Goldwrap requires level 27',
      requiredStrength: 45,
    },
  ),
  opt(
    'budget',
    "Nosferatu's Coil",
    '10% IAS, 10% slow, 5-7% life steal and +15 Strength on a cheap IAS belt.',
    [guide(854), d2data()],
    {
      base: 'Vampirefang Belt',
      requirement: "Vampirefang Belt: 50 Str / level 51; Nosferatu's Coil requires level 51",
      requiredStrength: 50,
    },
  ),
  opt(
    'mid',
    "Verdungo's Hearty Cord",
    '10-15% damage reduction, +30-40 Vitality and 10% FHR for big life and defense.',
    [guide(374), endgame(), d2data()],
    {
      base: 'Mithril Coil',
      requirement: "Mithril Coil: 106 Str / level 56; Verdungo's Hearty Cord requires level 63",
      requiredStrength: 106,
    },
  ),
  opt(
    'mid',
    "Trang-Oul's Girth",
    'Cannot Be Frozen, +66 life, +25-50 mana and 5 life replenish on a set belt.',
    [endgame(), d2data()],
    {
      base: 'Troll Belt',
      requirement: "Troll Belt: 151 Str with -40% requirements (~91) / level 62; Trang-Oul's Girth requires level 47",
      requiredStrength: 91,
    },
  ),
  opt(
    'best',
    "Thundergod's Vigor",
    '+10% maximum lightning resistance, +20 lightning absorb, +20 Strength and Vitality for Mephisto and Burning Souls.',
    [guide(378), guide(477), endgame(), d2data()],
    {
      base: 'War Belt',
      requirement: "War Belt: 110 Str / level 25; Thundergod's Vigor requires level 47",
      requiredStrength: 110,
    },
  ),
])

const boots = slot('boots', 'Boots', [
  opt(
    'budget',
    "Hsarus' Iron Heel",
    '20% FRW and +25 fire resistance on a level 3 set boot.',
    [guide(945), d2data()],
    {
      base: 'Chain Boots',
      requirement: "Chain Boots: 30 Str; Hsarus' Iron Heel requires level 3",
      requiredStrength: 30,
    },
  ),
  opt(
    'budget',
    'Waterwalk',
    '+15 Dexterity, +45-65 life, 20% FRW and +5% maximum fire resistance; the HC Ubers run used it.',
    [guide(945), hcUbers(3932), d2data()],
    {
      base: 'Sharkskin Boots',
      requirement: 'Sharkskin Boots: 47 Str / level 25; Waterwalk requires level 32',
      requiredStrength: 47,
    },
  ),
  opt(
    'budget',
    "Aldur's Advance",
    '40% FRW, +50 life and 40-50 fire resistance on a fast boot.',
    [endgame(), guide(945), d2data()],
    {
      base: 'Battle Boots',
      requirement: "Battle Boots: 95 Str / level 25; Aldur's Advance requires level 45",
      requiredStrength: 95,
    },
  ),
  opt(
    'budget',
    "Cow King's Hoofs",
    '30% FRW, +20 Dexterity and 25% magic find early on.',
    [hcNm(1123), hcUbers(3955), d2data()],
    {
      base: 'Heavy Boots',
      requirement: "Heavy Boots: 18 Str; Cow King's Hoofs requires level 13",
      requiredStrength: 18,
    },
  ),
  opt(
    'budget',
    'Rare boots',
    '30% FRW with resistances, life or FHR on a rare boot.',
    [guide(956), endgame(), d2data()],
    {
      requirement: 'Base varies: Sharkskin Boots 47 / Battle Boots 95 / Scarabshell Boots 91 Str; rare boots with 30% FRW and resistances',
    },
  ),
  opt(
    'mid',
    'Goblin Toe',
    '25% Crushing Blow, the highest Crushing Blow boots and MrLlama\'s preferred boot.',
    [guide(544), endgame(), d2data()],
    {
      base: 'Light Plated Boots',
      requirement: 'Light Plated Boots: 50 Str; Goblin Toe requires level 22',
      requiredStrength: 50,
    },
  ),
  opt(
    'mid',
    'Sandstorm Trek',
    '20% FRW, 20% FHR, +10-15 Strength and Vitality and 40-70 poison resistance.',
    [endgame(), d2data()],
    {
      base: 'Scarabshell Boots',
      requirement: 'Scarabshell Boots: 91 Str / level 49; Sandstorm Trek requires level 64',
      requiredStrength: 91,
    },
  ),
  opt(
    'best',
    'Gore Rider',
    '15% Crushing Blow, 10% Open Wounds, 15% Deadly Strike and 30% FRW; the Standard and High Investment boots.',
    [endgame(), d2data()],
    {
      base: 'War Boots',
      requirement: 'War Boots: 125 Str with -25% requirements (~94); Gore Rider requires level 47',
      requiredStrength: 94,
    },
  ),
])

export const EXTRA_GEAR: EndgameGearSlot[] = [gloves, belt, boots]
