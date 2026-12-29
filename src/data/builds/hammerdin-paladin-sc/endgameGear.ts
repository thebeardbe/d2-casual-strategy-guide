import type { EndgameGearOption, EndgameGearSlot, GearSlot, GearTier, SourceRef } from '../types'
import { SOURCE, src } from './sources'
import { JEWELRY_GEAR } from './endgameGearJewelry'
import { EXTRA_GEAR } from './endgameGearExtras'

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
const weapon = slot('weapon', 'Weapon', [
  opt(
    'budget',
    'Spirit',
    '+2 skills, 25-35% FCR, 55% FHR, +22 Vitality and 89-112 mana in a cheap sword base.',
    [leveling(), paladinLv(636), d2data()],
    {
      base: 'Crystal Sword',
      runewordId: 'spirit',
      sockets: 4,
      requirement: 'Crystal Sword: 43 Str / Broad Sword: 48 Str / Long Sword: 55 Str and 39 Dex; Spirit requires level 25',
      requiredStrength: 43,
    },
  ),
  opt(
    'budget',
    'Suicide Branch',
    'Alternative Spirit weapon with +1 skills and 50% FCR.',
    [guide(804), d2data()],
    {
      base: 'Burnt Wand',
      requirement: 'Burnt Wand: 25 Str / level 19; Suicide Branch requires level 33',
      requiredStrength: 25,
    },
  ),
  opt(
    'budget',
    'Wizardspike',
    '50% FCR and +75 all resistances when you need resistance help before Heart of the Oak.',
    [guide(807), d2data()],
    {
      base: 'Bone Knife',
      requirement: 'Bone Knife: 38 Str / 75 Dex / level 43; Wizardspike requires level 61',
      requiredStrength: 38,
      requiredDexterity: 75,
    },
  ),
  opt(
    'mid',
    'Heart of the Oak',
    '+3 skills, 40% FCR, +15% maximum mana and 30-40 all resistances in a Flail.',
    [endgame(), d2data()],
    {
      base: 'Flail',
      runewordId: 'heart-of-the-oak',
      sockets: 4,
      requirement: 'Flail: 41 Str / 35 Dex; Heart of the Oak requires level 55',
      requiredStrength: 41,
      requiredDexterity: 35,
    },
  ),
  opt(
    'best',
    "Astreon's Iron Ward",
    '+2-4 Combat skills, 33% Crushing Blow and 80-240 magic damage on a Caduceus.',
    [endgame(), d2data()],
    {
      base: 'Caduceus',
      requirement: "Caduceus: 97 Str / 70 Dex / level 66; Astreon's Iron Ward requires level 60",
      requiredStrength: 97,
      requiredDexterity: 70,
    },
  ),
])

const offhand = slot('offhand', 'Off-hand', [
  opt(
    'budget',
    "Ancients' Pledge",
    'Cheap resistances in a 3-socket Paladin shield.',
    [leveling(), paladinLv(447), guide(926), d2data()],
    {
      base: '3-socket Paladin shield',
      runewordId: 'ancients-pledge',
      sockets: 3,
      requirement:
        "3-socket Paladin shield: Targe 16 / Rondache 26 / Heraldic 40 / Aerin 50 / Crown 65 Str; Ancients' Pledge requires level 21",
    },
  ),
  opt(
    'budget',
    'Rhyme',
    'Cannot Be Frozen, 25 all resistances, 20% block and 25 magic find in a 2-socket Paladin shield.',
    [guide(943), d2data()],
    {
      base: '2-socket Paladin shield',
      runewordId: 'rhyme',
      sockets: 2,
      requirement:
        '2-socket Paladin shield: Targe 16 / Rondache 26 / Heraldic 40 / Aerin 50 / Crown 65 Str; Rhyme requires level 29',
    },
  ),
  opt(
    'budget',
    "Moser's Blessed Circle",
    '+25 all resistances, +25% block and 2 sockets on a cheap unique shield.',
    [guide(918), d2data()],
    {
      base: 'Round Shield',
      requirement: "Round Shield: 53 Str / level 25; Moser's Blessed Circle requires level 31",
      requiredStrength: 53,
    },
  ),
  opt(
    'mid',
    'Spirit',
    'Second Spirit for skills, FCR, FHR and mana in an early Paladin shield base.',
    [leveling(), d2data()],
    {
      base: 'Akaran Targe',
      runewordId: 'spirit',
      sockets: 4,
      requirement:
        'Akaran Targe 44 Str / level 26, Akaran Rondache 59 Str / level 30, Protector Shield 69 Str / level 34; Spirit requires level 25',
      requiredStrength: 44,
    },
  ),
  opt(
    'best',
    'Spirit',
    'Recommended endgame Spirit base with low Strength, 30 block and Paladin resistances.',
    [endgame(), d2data()],
    {
      base: 'Sacred Targe',
      runewordId: 'spirit',
      sockets: 4,
      requirement: 'Sacred Targe: 86 Str / level 47; Spirit requires level 25',
      requiredStrength: 86,
    },
  ),
  opt(
    'best',
    'Herald of Zakarum',
    '+2 Paladin skills, +2 Combat skills, +30% block, +20 Str/Vit and +50 all resistances; it has no FCR.',
    [endgame(), guide(526), d2data()],
    {
      base: 'Gilded Shield',
      requirement: 'Gilded Shield: 89 Str / level 38; Herald of Zakarum requires level 42',
      requiredStrength: 89,
    },
  ),
  opt(
    'best',
    'Phoenix',
    'Redemption aura for sustain and corpse control plus 350-400% enhanced damage.',
    [endgame(), d2data()],
    {
      base: 'Sacred Targe',
      sockets: 4,
      requirement: 'Sacred Targe: 86 Str / level 47; Phoenix requires level 65',
      requiredStrength: 86,
    },
  ),
])

const helm = slot('helm', 'Helmet', [
  opt(
    'budget',
    'Lore',
    '+1 skills, +10 Energy and +2 mana per kill on a cheap 2-socket helm.',
    [leveling(), guide(1011), d2data()],
    {
      base: '2-socket helm',
      runewordId: 'lore',
      sockets: 2,
      requirement: '2-socket helm: Cap 0 / Skull Cap 15 / Helm 26 / Mask 23 Str; Lore requires level 27',
    },
  ),
  opt(
    'budget',
    'Tarnhelm',
    '+1 skills and 25-50 magic find.',
    [guide(1002), d2data()],
    { base: 'Skull Cap', requirement: 'Skull Cap: 15 Str; Tarnhelm requires level 15', requiredStrength: 15 },
  ),
  opt(
    'budget',
    'Peasant Crown',
    '+1 skills, +20 Vitality and Energy and 15 FRW.',
    [guide(1006), d2data()],
    { base: 'War Hat', requirement: 'War Hat: 20 Str / level 22; Peasant Crown requires level 28', requiredStrength: 20 },
  ),
  opt(
    'budget',
    'Rockstopper',
    'Resistances, 10% damage reduction, 30% FHR and +15 Vitality.',
    [guide(997), d2data()],
    { base: 'Sallet', requirement: 'Sallet: 43 Str / level 25; Rockstopper requires level 31', requiredStrength: 43 },
  ),
  opt(
    'mid',
    'Harlequin Crest',
    '+2 all skills, +2 attributes, 50 magic find, 10% damage reduction and life and mana per level.',
    [endgame(), leveling(), guide(489), d2data()],
    { base: 'Shako', requirement: 'Shako: 50 Str / level 43; Harlequin Crest requires level 62', requiredStrength: 50 },
  ),
  opt(
    'best',
    'Crown of Ages',
    '+1 skills, 20-30 all resistances, 30% FHR, 10-15% damage reduction and 1-2 sockets.',
    [endgame(), d2data()],
    { base: 'Corona', requirement: 'Corona: 174 Str / level 66; Crown of Ages requires level 82', requiredStrength: 174 },
  ),
  opt(
    'best',
    'Rare Diadem',
    '+2 Paladin or Combat skills with FCR and resistances on a 0 Strength circlet base.',
    [endgame(), d2data()],
    { base: 'Diadem', requirement: 'Diadem: 0 Str / level 64; rare Diadem with +2 Paladin or Combat skills and FCR', requiredStrength: 0 },
  ),
])

const body = slot('body', 'Body armor', [
  opt(
    'budget',
    'Stealth',
    '25% FCR, 25% FHR, 25% FRW and +6 Dexterity early.',
    [leveling(), guide(820), d2data()],
    {
      base: '2-socket body armor',
      runewordId: 'stealth',
      sockets: 2,
      requirement: '2-socket body armor: Quilted 12 / Leather 15 / Hard Leather 20 / Breast 30 Str; Stealth requires level 17',
    },
  ),
  opt(
    'budget',
    'Smoke',
    '+50 all resistances and 20% FHR if Skin of the Vipermagi is not found.',
    [paladinLv(618), d2data()],
    {
      base: '2-socket body armor',
      runewordId: 'smoke',
      sockets: 2,
      requirement: '2-socket body armor: Quilted 12 / Leather 15 / Hard Leather 20 / Breast 30 Str; Smoke requires level 37',
    },
  ),
  opt(
    'budget',
    'Skin of the Vipermagi',
    '+1 skills, 30% FCR and 20-35 all resistances.',
    [guide(826), paladinLv(627), d2data()],
    { base: 'Serpentskin Armor', requirement: 'Serpentskin Armor: 43 Str; Skin of the Vipermagi requires level 29', requiredStrength: 43 },
  ),
  opt(
    'mid',
    "Que-Hegan's Wisdom",
    '+1 skills, 20% FCR, 20% FHR, +15 Energy and magic damage reduction.',
    [guide(828), d2data()],
    { base: 'Mage Plate', requirement: "Mage Plate: 55 Str / level 25; Que-Hegan's Wisdom requires level 51", requiredStrength: 55 },
  ),
  opt(
    'mid',
    "Skullder's Ire",
    '+1 skills and magic find per level for farming.',
    [guide(838), d2data()],
    { base: 'Russet Armor', requirement: "Russet Armor: 97 Str / level 25; Skullder's Ire requires level 42", requiredStrength: 97 },
  ),
  opt(
    'best',
    'Enigma',
    '+2 skills, Teleport, 45 FRW, Strength and magic find per level and life per kill.',
    [endgame(), guide(449), d2data()],
    {
      base: 'Mage Plate',
      runewordId: 'enigma',
      sockets: 3,
      requirement:
        '3-socket body armor: Mage Plate 55 / Dusk Shroud 77 / Wyrmhide 84 / Archon Plate 103 Str; Enigma requires level 65',
      requiredStrength: 55,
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
  opt(
    'best',
    'Principle',
    '+2 Paladin skills and +100-150 life.',
    [endgame(), d2data()],
    {
      base: '3-socket body armor',
      sockets: 3,
      requirement: '3-socket body armor: Breast Plate 30 / Light Plate 41 / Mage Plate 55 Str; Principle requires level 53',
      requiredStrength: 30,
    },
  ),
])
const coreGear: EndgameGearSlot[] = [weapon, offhand, helm, body]

export const PLAYER_GEAR: EndgameGearSlot[] = [
  ...coreGear,
  ...JEWELRY_GEAR,
  ...EXTRA_GEAR,
]
