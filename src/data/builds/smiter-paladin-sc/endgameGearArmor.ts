import type { EndgameGearOption, EndgameGearSlot, GearSlot, GearTier, SourceRef } from '../types'
import { SOURCE, src } from './sources'

const guide = (at: number) => src(SOURCE.smiterGuide, at)
const hcNormal = (at: number) => src(SOURCE.hcNormal, at)
const hcNm = (at: number) => src(SOURCE.hcNightmare, at)
const hcHell = (at: number) => src(SOURCE.hcHell, at)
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

const helm = slot('helm', 'Helmet', [
  opt(
    'budget',
    'Lore',
    '+1 all skills and +10 Energy on a cheap 2-socket helm; usable as a prebuff.',
    [hcNm(3513), hcHell(14029), d2data()],
    {
      base: '2-socket helm',
      runewordId: 'lore',
      sockets: 2,
      requirement:
        '2-socket helm: Cap 0 / Skull Cap 15 / Mask 23 / Crown 55 / Great Helm 63 Str; Lore requires level 27',
    },
  ),
  opt(
    'budget',
    'Ral Ort helm',
    '+30 fire resistance and +30 lightning resistance on a budget 2-socket helm.',
    [hcHell(13908), d2data()],
    {
      base: '2-socket helm',
      sockets: 2,
      requirement:
        '2-socket helm: Cap 0 / Skull Cap 15 / Mask 23 / Crown 55 / Great Helm 63 Str; Ral and Ort runes require level 21',
    },
  ),
  opt(
    'budget',
    'Hearth, Ground, Temper or Bulwark',
    'Cheap resistance, absorb, life or Cannot Be Frozen helms from Shael Io plus Thul, Ort, Ral or Sol.',
    [endgame(), hcNm(12494), d2data()],
    {
      base: '3-socket helm',
      sockets: 3,
      requirement:
        '3-socket helm: Mask 23 / Crown 55 / Great Helm 63 / Winged Helm 115 Str; the runes require level 35',
    },
  ),
  opt(
    'budget',
    'Wisdom',
    'Cannot Be Frozen, 4-8% mana steal and 33% piercing attack on a Maxroll Starter helmet option.',
    [endgame(), d2data()],
    {
      base: '3-socket helm',
      runewordId: 'wisdom',
      sockets: 3,
      requirement:
        '3-socket helm: Mask 23 / Crown 55 / Great Helm 63 / Winged Helm 115 Str; Wisdom requires level 45',
    },
  ),
  opt(
    'budget',
    'Tarnhelm',
    '+1 all skills and 25-50% magic find on a cheap Skull Cap.',
    [hcHell(210), d2data()],
    {
      base: 'Skull Cap',
      requirement: 'Skull Cap: 15 Str; Tarnhelm requires level 15',
      requiredStrength: 15,
    },
  ),
  opt(
    'budget',
    "Tal Rasha's Horadric Crest",
    '+60 life, +15 all resistances and 10% life and mana steal; the HC Ubers run used Tal\'s mask.',
    [hcUbers(3791), d2data()],
    {
      base: 'Death Mask',
      requirement: "Death Mask: 55 Str / level 25; Tal Rasha's Horadric Crest requires level 66",
      requiredStrength: 55,
    },
  ),
  opt(
    'budget',
    'Rockstopper',
    '20-50 fire resistance, 20-40 lightning and cold resistance, 30% FHR, 10% damage reduction and +15 Vitality.',
    [guide(895), endgame(), d2data()],
    {
      base: 'Sallet',
      requirement: 'Sallet: 43 Str / level 25; Rockstopper requires level 31',
      requiredStrength: 43,
    },
  ),
  opt(
    'mid',
    "Guillaume's Face",
    '35% Crushing Blow, 15% Deadly Strike, 30% FHR and +15 Strength; the standard Smiter helm.',
    [endgame(), guide(420), d2data()],
    {
      base: 'Winged Helm',
      requirement: "Winged Helm: 115 Str / level 25; Guillaume's Face requires level 34",
      requiredStrength: 115,
    },
  ),
  opt(
    'mid',
    "Kira's Guardian",
    '+50-70 all resistances, Cannot Be Frozen and 20% FHR to over-stack Mephisto resistances.',
    [guide(519), endgame(), d2data()],
    {
      base: 'Tiara',
      requirement: "Tiara: no Str or Dex requirement / level 52; Kira's Guardian requires level 77",
      requiredStrength: 0,
      requiredDexterity: 0,
    },
  ),
  opt(
    'mid',
    'Harlequin Crest',
    '+2 all skills, +2 attributes, 50% magic find, 10% damage reduction and life and mana per level.',
    [endgame(), hcHell(6906), d2data()],
    {
      base: 'Shako',
      requirement: 'Shako: 50 Str / level 43; Harlequin Crest requires level 62',
      requiredStrength: 50,
    },
  ),
  opt(
    'best',
    'Crown of Ages',
    '+1 all skills, +20-30 all resistances, 30% FHR, 10-15% damage reduction and 1-2 sockets.',
    [endgame(), d2data()],
    {
      base: 'Corona',
      requirement: 'Corona: 174 Str / level 66; Crown of Ages requires level 82',
      requiredStrength: 174,
    },
  ),
  opt(
    'best',
    'Veil of Steel',
    '+2 all skills, +50 all resistances, +15 Strength and Vitality and 15-25% damage reduction; added to Maxroll in Season 16.',
    [endgame(), d2data()],
    {
      base: 'Spired Helm',
      requirement: 'Spired Helm: 192 Str / level 59; Veil of Steel requires level 73',
      requiredStrength: 192,
    },
  ),
])

const body = slot('body', 'Body armor', [
  opt(
    'budget',
    'Stealth',
    '25% FRW, 25% FHR, 25% FCR and +6 Dexterity for leveling.',
    [hcNormal(4064), endgame(), d2data()],
    {
      base: '2-socket body armor',
      runewordId: 'stealth',
      sockets: 2,
      requirement:
        '2-socket body armor: Quilted 12 / Leather 15 / Hard Leather 20 / Breast 30 Str; Stealth requires level 17',
    },
  ),
  opt(
    'budget',
    'Peace',
    'Temporary leveling armor from the HC run with its Valkyrie proc.',
    [hcNm(13334), hcNm(15265), d2data()],
    {
      base: '3-socket body armor',
      sockets: 3,
      requirement:
        '3-socket body armor: Breast Plate 30 / Light Plate 41 / Mage Plate 55 Str; Peace requires level 29',
    },
  ),
  opt(
    'budget',
    'Smoke',
    '+50 all resistances, 20% FHR and +250 defense against missiles on a cheap 2-socket armor.',
    [hcNm(14092), guide(745), d2data()],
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
    'Lionheart',
    '+15 Strength, +20 Vitality, +15 Dexterity, +30 all resistances and +50 life on a budget 3-socket armor.',
    [guide(745), hcHell(10552), hcUbers(3897), d2data()],
    {
      base: '3-socket body armor',
      sockets: 3,
      requirement:
        '3-socket body armor: Breast Plate 30 / Light Plate 41 / Mage Plate 55 Str; Lionheart requires level 41',
    },
  ),
  opt(
    'budget',
    'Hustle',
    '65% FRW, 40% IAS, 10 all resistances and an Evade oskill on a RotW-era armor option.',
    [endgame(), d2data()],
    {
      base: '3-socket body armor',
      runewordId: 'hustle',
      sockets: 3,
      requirement:
        '3-socket body armor: Breast Plate 30 / Light Plate 41 / Mage Plate 55 Str; Hustle requires level 39',
    },
  ),
  opt(
    'budget',
    "Duriel's Shell",
    'Cannot Be Frozen, +15 Strength, 50 cold resistance, 20 fire, lightning and poison resistance and life per level.',
    [guide(768), hcHell(6923), d2data()],
    {
      base: 'Cuirass',
      requirement: "Cuirass: 65 Str; Duriel's Shell requires level 41",
      requiredStrength: 65,
    },
  ),
  opt(
    'budget',
    'Guardian Angel',
    '+1 Paladin skills, +15% maximum resistances, 30% FBR and +20% block on a cheap unique armor.',
    [guide(745), endgame(), d2data()],
    {
      base: 'Templar Coat',
      requirement: 'Templar Coat: 118 Str; Guardian Angel requires level 45',
      requiredStrength: 118,
    },
  ),
  opt(
    'budget',
    'Rattlecage',
    '25% Crushing Blow on a cheap unique armor; the HC run used it for a while.',
    [guide(745), hcUbers(3955), d2data()],
    {
      base: 'Gothic Plate',
      requirement: 'Gothic Plate: 70 Str; Rattlecage requires level 29',
      requiredStrength: 70,
    },
  ),
  opt(
    'mid',
    'Duress',
    '15% Crushing Blow, 33% Open Wounds, 20% FHR and enhanced damage; the standard budget armor.',
    [guide(745), hcUbers(1923), d2data()],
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
    'Treachery',
    '45% IAS plus a Fade proc for 15% damage reduction and +60 all resistances; pre-proc Fade on the River of Flame fire.',
    [guide(1016), endgame(), d2data()],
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
    'Chains of Honor',
    '+2 all skills, +50 all resistances, 8% life steal and +20 Strength.',
    [guide(457), endgame(), d2data()],
    {
      base: '4-socket body armor',
      runewordId: 'chains-of-honor',
      sockets: 4,
      requirement:
        '4-socket body armor: Dusk Shroud 77 / Wyrmhide 84 / Archon Plate 103 / Wire Fleece 111 Str; Chains of Honor requires level 63',
    },
  ),
  opt(
    'best',
    'Enigma',
    '+2 all skills, Teleport, 45% FRW and Strength per character level on a Maxroll armor option.',
    [endgame(), d2data()],
    {
      base: '3-socket body armor',
      runewordId: 'enigma',
      sockets: 3,
      requirement:
        '3-socket body armor: Mage Plate 55 / Dusk Shroud 77 / Wyrmhide 84 / Archon Plate 103 Str; Enigma requires level 65',
    },
  ),
])

export const ARMOR_GEAR: EndgameGearSlot[] = [helm, body]
