import type { EndgameGearOption, EndgameGearSlot, GearSlot, GearTier, SourceRef } from '../types'
import { SOURCE, src } from './sources'
import { JEWELRY_GEAR } from './endgameGearExtras'

const mpE = () => src(SOURCE.maxrollEndgame)
const d2data = () => src(SOURCE.d2data)
const scNm = (at: number) => src(SOURCE.scNightmare, at)
const hcNormal = (at: number) => src(SOURCE.hcNormal, at)
const hcNm = (at: number) => src(SOURCE.hcNightmare, at)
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

const weapon = slot('weapon', 'Weapon', [
  opt(
    'budget',
    'Spirit',
    '+2 skills, 25-35% FCR, 55% FHR, +22 Vitality and 89-112 mana in a cheap sword base.',
    [mpE(), scNm(2683), hcNormal(7532), d2data()],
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
    '+1 skills, 50% FCR and 10 all resistances when you need cast rate before Heart of the Oak.',
    [mpE(), d2data()],
    {
      base: 'Burnt Wand',
      requirement: 'Burnt Wand: 25 Str / level 19; Suicide Branch requires level 33',
      requiredStrength: 25,
    },
  ),
  opt(
    'budget',
    'Wizardspike',
    '50% FCR, +75 all resistances and +15% maximum mana on a cheap unique knife.',
    [mpE(), d2data()],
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
    [mpE(), d2data()],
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
    'mid',
    'Hand of Blessed Light',
    '+2 Paladin skills, 130-160% enhanced damage, mana regen and two +skill staffmods.',
    [mpE(), d2data()],
    {
      base: 'Divine Scepter',
      requirement: 'Divine Scepter: 103 Str / level 25; Hand of Blessed Light requires level 42',
      requiredStrength: 103,
    },
  ),
  opt(
    'best',
    'Heart of the Oak',
    'Best main-hand for the Fist of the Heavens build: +3 skills, 40% FCR, mana and resistances.',
    [mpE(), d2data()],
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
    'Rose Branded War Scepter of the Apprentice',
    'Rare shopped Scepter with +2 Paladin skills and 20% FCR for endgame-focused farming; two Rainbow Facets or Ist runes go in sockets.',
    [mpE(), d2data()],
    {
      base: 'War Scepter',
      requirement: 'War Scepter: 55 Str; magic War Scepter with +2 Paladin skills and 20% FCR',
      requiredStrength: 55,
    },
  ),
  opt(
    'best',
    "Heaven's Light",
    'Tri-Brid weapon with +2 Paladin skills, 33% Crushing Blow and 20% IAS; add a Shael.',
    [mpE(), d2data()],
    {
      base: 'Mighty Scepter',
      requirement: "Mighty Scepter: 125 Str / 65 Dex / level 46; Heaven's Light requires level 61",
      requiredStrength: 125,
      requiredDexterity: 65,
    },
  ),
  opt(
    'best',
    "Astreon's Iron Ward",
    'Tri-Brid weapon with +2-4 Combat skills, 33% Crushing Blow, 80-240 magic damage and 10% IAS.',
    [mpE(), d2data()],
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
    [scNm(136), d2data()],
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
    'Spirit',
    'First Spirit in an early 4-socket Paladin shield for skills, FCR, FHR, mana and resistances.',
    [hcNm(81), hcNm(97), hcNm(3479), d2data()],
    {
      base: 'Heraldic Shield',
      runewordId: 'spirit',
      sockets: 4,
      requirement:
        'Heraldic Shield 40 / Akaran Targe 44 / Akaran Rondache 59 / Protector Shield 69 Str; Spirit requires level 25',
      requiredStrength: 40,
    },
  ),
  opt(
    'mid',
    'Spirit',
    'Second Spirit in a Sacred Targe for low Strength, 30 block and Paladin resistances.',
    [mpE(), d2data()],
    {
      base: 'Sacred Targe',
      runewordId: 'spirit',
      sockets: 4,
      requirement: 'Sacred Targe: 86 Str / level 47; Spirit requires level 25',
      requiredStrength: 86,
    },
  ),
  opt(
    'mid',
    'Herald of Zakarum',
    '+2 Paladin skills, +2 Combat skills, +30% block and 30 block, +20 Str and Vit and +50 all resistances; it has no FCR.',
    [mpE(), d2data()],
    {
      base: 'Gilded Shield',
      requirement: 'Gilded Shield: 89 Str / level 38; Herald of Zakarum requires level 42',
      requiredStrength: 89,
    },
  ),
  opt(
    'best',
    'Spirit Sacred Targe',
    'Recommended endgame Spirit base with low Strength, 30 block and Paladin resistances; use the highest resistances you find.',
    [mpE(), d2data()],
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
    'Best no-FCR shield and the Tri-Brid or 125% FCR swap option at 89 Strength and level 42.',
    [mpE(), d2data()],
    {
      base: 'Gilded Shield',
      requirement: 'Gilded Shield: 89 Str / level 38; Herald of Zakarum requires level 42',
      requiredStrength: 89,
    },
  ),
])

const helm = slot('helm', 'Helmet', [
  opt(
    'budget',
    'Lore',
    '+1 skills, +10 Energy and +2 mana per kill on a cheap 2-socket helm.',
    [mpE(), hcHell(8762), d2data()],
    {
      base: '2-socket helm',
      runewordId: 'lore',
      sockets: 2,
      requirement: '2-socket helm: Cap 0 / Skull Cap 15 / Helm 26 / Mask 23 Str; Lore requires level 27',
    },
  ),
  opt(
    'budget',
    'Peasant Crown',
    '+1 skills, +20 Vitality and Energy and 15 FRW.',
    [mpE(), d2data()],
    { base: 'War Hat', requirement: 'War Hat: 20 Str / level 22; Peasant Crown requires level 28', requiredStrength: 20 },
  ),
  opt(
    'budget',
    'Rockstopper',
    'Resistances, 10% damage reduction and 30% FHR on a cheap unique helm.',
    [mpE(), d2data()],
    { base: 'Sallet', requirement: 'Sallet: 43 Str / level 25; Rockstopper requires level 31', requiredStrength: 43 },
  ),
  opt(
    'budget',
    'Mask with 3 Perfect Topazes',
    'Magic find helm for boss kills and farming swaps.',
    [mpE(), d2data()],
    { base: 'Mask', requirement: 'Mask: 23 Str; 3-socket Mask with 3 Perfect Topazes', requiredStrength: 23 },
  ),
  opt(
    'mid',
    'Harlequin Crest',
    '+2 all skills, +2 attributes, 50 magic find, 10% damage reduction and life and mana per level.',
    [mpE(), d2data()],
    { base: 'Shako', requirement: 'Shako: 50 Str / level 43; Harlequin Crest requires level 62', requiredStrength: 50 },
  ),
  opt(
    'best',
    "Griffon's Eye",
    '+1 skills, 25% FCR, +10-15% lightning damage and -15-20% enemy lightning resistance with a Rainbow Facet.',
    [mpE(), d2data()],
    { base: 'Diadem', requirement: "Diadem: 0 Str / level 64; Griffon's Eye requires level 76", requiredStrength: 0 },
  ),
  opt(
    'best',
    'Crown of Ages',
    '+1 skills, 20-30 all resistances, 30% FHR, 10-15% damage reduction and 1-2 sockets.',
    [mpE(), d2data()],
    { base: 'Corona', requirement: 'Corona: 174 Str / level 66; Crown of Ages requires level 82', requiredStrength: 174 },
  ),
  opt(
    'best',
    'Rare Diadem',
    '+2 Paladin or Combat skills with FCR and resistances on a 0 Strength circlet base.',
    [mpE(), d2data()],
    {
      base: 'Diadem',
      requirement: 'Diadem: 0 Str / level 64; rare Diadem with +2 Paladin or Combat skills and FCR',
      requiredStrength: 0,
    },
  ),
])

const body = slot('body', 'Body armor', [
  opt(
    'budget',
    'Stealth',
    '25% FCR, 25% FHR, 25% FRW and +6 Dexterity early.',
    [hcNormal(179), hcNormal(1538), d2data()],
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
    '+50 all resistances and 20% FHR for cheap survivability.',
    [hcNm(3547), hcNm(3560), d2data()],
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
    [mpE(), d2data()],
    { base: 'Serpentskin Armor', requirement: 'Serpentskin Armor: 43 Str / level 24; Skin of the Vipermagi requires level 29', requiredStrength: 43 },
  ),
  opt(
    'mid',
    "Skullder's Ire",
    '+1 skills and magic find per level for farming runs.',
    [mpE(), d2data()],
    { base: 'Russet Armor', requirement: "Russet Armor: 97 Str / level 25; Skullder's Ire requires level 42", requiredStrength: 97 },
  ),
  opt(
    'mid',
    'Principle',
    '+2 Paladin skills, +100-150 life and 100% Holy Bolt on hit in a 3-socket armor.',
    [mpE(), d2data()],
    {
      base: '3-socket body armor',
      sockets: 3,
      requirement: '3-socket body armor: Breast Plate 30 / Light Plate 41 / Mage Plate 55 Str; Principle requires level 53',
      requiredStrength: 30,
    },
  ),
  opt(
    'best',
    'Enigma',
    '+2 skills, Teleport, 45 FRW, Strength and magic find per level and life per kill.',
    [mpE(), d2data()],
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
    'Gothic Plate with 4 Perfect Topazes',
    'Magic find body armor swap for boss kills and farming.',
    [mpE(), d2data()],
    { base: 'Gothic Plate', requirement: 'Gothic Plate: 70 Str; 4-socket Gothic Plate with 4 Perfect Topazes', requiredStrength: 70 },
  ),
])

export const PLAYER_GEAR: EndgameGearSlot[] = [weapon, offhand, helm, body, ...JEWELRY_GEAR]
