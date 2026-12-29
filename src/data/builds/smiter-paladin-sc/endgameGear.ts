import type { EndgameGearOption, EndgameGearSlot, GearSlot, GearTier, SourceRef } from '../types'
import { SOURCE, src } from './sources'

const guide = (at: number) => src(SOURCE.smiterGuide, at)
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

const weapon = slot('weapon', 'Weapon', [
  opt(
    'budget',
    'Black',
    '40% Crushing Blow, 15% IAS, +120% enhanced damage and level 4 Corpse Explosion charges; the Maxroll Starter weapon.',
    [endgame(), guide(644), hcUbers(3771), d2data()],
    {
      base: '3-socket Flail',
      sockets: 3,
      requirement: 'Flail: 41 Str / 35 Dex; Black requires level 35',
      requiredStrength: 41,
      requiredDexterity: 35,
    },
  ),
  opt(
    'budget',
    'Crushflange',
    '33% Crushing Blow, +50 fire resistance, knockback and +15 Strength; the HC run used it through Ubers.',
    [hcNm(742), hcUbers(3771), d2data()],
    {
      base: 'Mace',
      requirement: 'Mace: 27 Str; Crushflange requires level 9',
      requiredStrength: 27,
    },
  ),
  opt(
    'budget',
    "The General's Tan Do Li Ga",
    'Slows target by 50% with 20% IAS and 5% mana steal; use it to slow-lock bosses.',
    [hcHell(13662), hcUbers(2054), d2data()],
    {
      base: 'Flail',
      requirement: "Flail: 41 Str / 35 Dex; The General's Tan Do Li Ga requires level 21",
      requiredStrength: 41,
      requiredDexterity: 35,
    },
  ),
  opt(
    'budget',
    'The Fetid Sprinkler',
    '+2 Paladin skills with 5% chance of level 1 Decrepify and 10% chance of level 1 Confusion on striking.',
    [hcHell(210), hcHell(728), d2data()],
    {
      base: 'Holy Water Sprinkler',
      requirement: 'Holy Water Sprinkler: 76 Str; The Fetid Sprinkler requires level 38',
      requiredStrength: 76,
    },
  ),
  opt(
    'budget',
    'The Gnasher',
    '20% Crushing Blow and 50% Open Wounds on a level 5 axe.',
    [guide(629), endgame(), d2data()],
    {
      base: 'Hand Axe',
      requirement: 'Hand Axe: no Str or Dex requirement; The Gnasher requires level 5',
      requiredStrength: 0,
      requiredDexterity: 0,
    },
  ),
  opt(
    'budget',
    'Strength',
    '25% Crushing Blow, +20 Strength and +10 Vitality on the cheapest Crushing Blow runeword.',
    [guide(629), d2data()],
    {
      base: '2-socket melee weapon',
      runewordId: 'strength',
      sockets: 2,
      requirement:
        '2-socket melee weapon: Mace 27 Str / Flail 41 Str and 35 Dex; Strength requires level 25',
    },
  ),
  opt(
    'budget',
    "Heaven's Light",
    '33% Crushing Blow, 20% IAS, +2-3 Paladin skills and 1-3 sockets; MrLlama\'s mid weapon if Grief is out of reach.',
    [guide(683), d2data()],
    {
      base: 'Mighty Scepter',
      requirement: "Mighty Scepter: 125 Str / 65 Dex / level 46; Heaven's Light requires level 61",
      requiredStrength: 125,
      requiredDexterity: 65,
    },
  ),
  opt(
    'mid',
    'Grief',
    'Damage +340-400 applies to Smite even though it does not show on the tooltip, plus 30-40% IAS and Ignore Target Defense.',
    [endgame(), guide(398), d2data()],
    {
      base: 'Phase Blade',
      runewordId: 'grief',
      sockets: 5,
      requirement: 'Phase Blade: 25 Str / 136 Dex / level 54; Grief requires level 59',
      requiredStrength: 25,
      requiredDexterity: 136,
    },
  ),
  opt(
    'mid',
    'Death',
    '50% Crushing Blow, 300-385% enhanced damage and indestructible on a Maxroll weapon option.',
    [endgame(), d2data()],
    {
      base: '5-socket Berserker Axe',
      sockets: 5,
      requirement: 'Berserker Axe: 138 Str / 59 Dex / level 64; Death requires level 55',
      requiredStrength: 138,
      requiredDexterity: 59,
    },
  ),
  opt(
    'mid',
    'Kingslayer',
    '30% IAS, 33% Crushing Blow and 25% Open Wounds on a Maxroll weapon option.',
    [endgame(), d2data()],
    {
      base: '4-socket Phase Blade',
      sockets: 4,
      requirement: 'Phase Blade: 25 Str / 136 Dex / level 54; Kingslayer requires level 53',
      requiredStrength: 25,
      requiredDexterity: 136,
    },
  ),
  opt(
    'mid',
    'Fleshripper',
    '25% Crushing Blow, 50% Open Wounds, 33% Deadly Strike, 20% slow and Prevent Monster Heal on a Maxroll weapon option.',
    [endgame(), d2data()],
    {
      base: 'Fanged Knife',
      requirement: 'Fanged Knife: 42 Str / 86 Dex / level 62; Fleshripper requires level 68',
      requiredStrength: 42,
      requiredDexterity: 86,
    },
  ),
  opt(
    'mid',
    'Wizardspike',
    '50% FCR and +75 all resistances on a Maxroll weapon option.',
    [endgame(), d2data()],
    {
      base: 'Bone Knife',
      requirement: 'Bone Knife: 38 Str / 75 Dex / level 43; Wizardspike requires level 61',
      requiredStrength: 38,
      requiredDexterity: 75,
    },
  ),
  opt(
    'best',
    'Last Wish',
    'Life Tap on striking, Fade, level 17 Might aura and Crushing Blow for the High Investment setup. The data file lists 40-50% Crushing Blow while the 2021 video says 65%.',
    [endgame(), guide(492), d2data()],
    {
      base: '6-socket Phase Blade',
      sockets: 6,
      requirement: 'Phase Blade: 25 Str / 136 Dex / level 54; Last Wish requires level 65',
      requiredStrength: 25,
      requiredDexterity: 136,
    },
  ),
])

const offhand = slot('offhand', 'Off-hand', [
  opt(
    'budget',
    "Ancient's Pledge",
    'Cheap +43-48 all resistances in a 3-socket paladin shield.',
    [endgame(), guide(861), d2data()],
    {
      base: '3-socket Paladin shield',
      runewordId: 'ancients-pledge',
      sockets: 3,
      requirement:
        "3-socket Paladin shield: Targe 16 / Rondache 26 / Heraldic 40 / Aerin 50 / Crown 65 Str; Ancient's Pledge requires level 21",
    },
  ),
  opt(
    'budget',
    'Gemmed Paladin shield (Perfect Diamonds)',
    'Four Perfect Diamonds stack resistances; the HC Hell run planned an ethereal shield with about 120 resistances.',
    [endgame(), hcHell(14001), hcUbers(3844), d2data()],
    {
      base: '4-socket Paladin shield',
      sockets: 4,
      requirement:
        '4-socket Paladin shield: Targe 16 / Rondache 26 / Heraldic 40 / Aerin 50 / Crown 65 Str; 4 Perfect Diamonds',
    },
  ),
  opt(
    'budget',
    'Rhyme Targe',
    'Cannot Be Frozen, +25 all resistances, +20% block, 20% FBR and 25% magic find on a cheap 2-socket shield.',
    [endgame(), guide(861), d2data()],
    {
      base: 'Targe',
      runewordId: 'rhyme',
      sockets: 2,
      requirement: 'Targe: 16 Str / level 3; Rhyme requires level 29',
      requiredStrength: 16,
    },
  ),
  opt(
    'mid',
    'Spirit',
    'Second Spirit with +2 all skills, 55% FHR, 25-35% FCR, +22 Vitality and +89-112 mana; the +2 raises Holy Shield and Fanaticism.',
    [hcNm(7539), hcNm(15686), d2data()],
    {
      base: '4-socket Paladin shield',
      runewordId: 'spirit',
      sockets: 4,
      requirement:
        '4-socket Paladin shield: Sacred Targe 86 / Sacred Rondache 109 / Royal Shield 114 / Zakarum Shield 142 / Vortex Shield 148 Str; Spirit requires level 25',
      requiredStrength: 86,
    },
  ),
  opt(
    'mid',
    'Sanctuary Sacred Targe',
    '+50-70 all resistances, +20% block, 20% FHR and +250 defense against missiles; the HC run\'s Mephisto shield.',
    [guide(874), hcUbers(3844), d2data()],
    {
      base: '3-socket Sacred Targe',
      sockets: 3,
      requirement: 'Sacred Targe: 86 Str / level 47; Sanctuary requires level 49',
      requiredStrength: 86,
    },
  ),
  opt(
    'mid',
    "Moser's Blessed Circle",
    '+25 all resistances, +25% block, 30% FBR and 2 sockets; two Perfect Diamonds gave the HC run 63 all resistances.',
    [hcHell(13954), d2data()],
    {
      base: 'Round Shield',
      requirement: "Round Shield: 53 Str / level 25; Moser's Blessed Circle requires level 31",
      requiredStrength: 53,
    },
  ),
  opt(
    'mid',
    'Herald of Zakarum',
    '+2 Paladin skills, +2 Combat skills, +30% block, 30% FBR, +20 Strength and Vitality and +50 all resistances; upgrade it for 46-46 Smite.',
    [guide(434), endgame(), d2data()],
    {
      base: 'Gilded Shield',
      requirement: 'Gilded Shield: 89 Str / level 38; Herald of Zakarum requires level 42',
      requiredStrength: 89,
    },
  ),
  opt(
    'best',
    'Exile',
    '15% Life Tap on striking, 13-16 Defiance aura, +30% FBR, 220-260% enhanced damage, freeze and repair durability on ethereal bases.',
    [endgame(), guide(443), d2data()],
    {
      base: '4-socket ethereal Vortex Shield',
      sockets: 4,
      requirement: 'Vortex Shield: 148 Str / level 66; Exile requires level 57',
      requiredStrength: 148,
    },
  ),
])

export const WEAPON_GEAR: EndgameGearSlot[] = [weapon, offhand]
