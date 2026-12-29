import type { EndgameGearOption, EndgameGearSlot, GearSlot, GearTier, SourceRef } from '../types'
import { baseRequirement, runewordRequirement } from '../itemRequirements'
import { uniqueSetRequirement } from '../uniqueSetRequirements'
import { findRunewordById } from '../../runes/runewords'
import { SOURCE, src, ts } from './sources'

const guide = (minutes: number, seconds: number): SourceRef => src(SOURCE.kickGuide, ts(minutes, seconds))
const procsin = (minutes: number, seconds: number): SourceRef => src(SOURCE.procsin, ts(minutes, seconds))
const speedrun = (minutes: number, seconds: number): SourceRef => src(SOURCE.speedrun, ts(minutes, seconds))
const maxroll = (): SourceRef => src(SOURCE.maxrollKicksin)
const leveling = (): SourceRef => src(SOURCE.maxrollLeveling)
const d2data = (): SourceRef => src(SOURCE.d2data)

interface OptionExtra {
  base?: string
  runewordId?: string
  requirement?: string
  sockets?: number
  unique?: string | string[]
  itemLevel?: number
  requiredStrength?: number
  requiredDexterity?: number
}

function opt(
  tier: GearTier,
  item: string,
  why: string,
  sources: SourceRef[],
  extra?: OptionExtra,
): EndgameGearOption {
  const sockets =
    extra?.sockets ?? (extra?.runewordId ? findRunewordById(extra.runewordId)?.sockets : undefined)
  const requirement = extra?.requirement
    ? { requirement: extra.requirement }
    : extra?.unique
      ? uniqueSetRequirement(extra.unique, extra.itemLevel)
      : extra?.runewordId
        ? runewordRequirement(extra.base, extra.runewordId, sockets)
        : extra?.base
          ? baseRequirement(
              extra.base,
              sockets,
              extra.itemLevel !== undefined ? { levelOverride: extra.itemLevel } : {},
            )
          : { requirement: 'No Strength or Dexterity requirement.' }
  const requiredStrength = extra?.requiredStrength ?? requirement.requiredStrength
  const requiredDexterity = extra?.requiredDexterity ?? requirement.requiredDexterity
  return {
    tier,
    item,
    ...(extra?.base ? { base: extra.base } : {}),
    ...(extra?.runewordId ? { runewordId: extra.runewordId } : {}),
    ...(sockets !== undefined ? { sockets } : {}),
    why,
    requirement: requirement.requirement,
    ...(requiredStrength !== undefined ? { requiredStrength } : {}),
    ...(requiredDexterity !== undefined ? { requiredDexterity } : {}),
    sources,
  }
}

function slot(slotId: GearSlot, label: string, options: EndgameGearOption[]): EndgameGearSlot {
  return { slot: slotId, label, options }
}

const noReq = 'Ring: no Strength or Dexterity requirement.'
const noReqAmulet = 'Amulet: no Strength or Dexterity requirement.'
const noReqCharm = 'Charm: no Strength or Dexterity requirement.'

const weapon = slot('weapon', 'Weapon', [
  opt('budget', 'Black', '40% Crushing Blow and 15% IAS on a cheap 3-socket Flail; the budget kick weapon.', [maxroll(), guide(11, 33), d2data()], {
    base: 'Flail',
    sockets: 3,
    requirement: 'Flail: 41 Str / 35 Dex; Black requires level 35',
    requiredStrength: 41,
    requiredDexterity: 35,
  }),
  opt('mid', 'Wizardspike', 'Cheap resist and stat stick with faster cast rate before Stormlash.', [maxroll(), d2data()], { unique: 'Wizardspike' }),
  opt('best', 'Stormlash', 'Static Field procs, Crushing Blow and IAS; really an amazing kick weapon.', [guide(7, 9), maxroll(), d2data()], {
    base: 'Scourge',
    requirement: 'Scourge base: 125 Str / 77 Dex / level 57; Stormlash requires level 82',
    requiredStrength: 125,
    requiredDexterity: 77,
  }),
  opt('best', 'Beast', 'Maxroll gear-list option with Fanaticism for the party, but a heavy Berserker Axe stat cost.', [maxroll(), d2data()], {
    base: 'Berserker Axe',
    sockets: 5,
    requirement: 'Berserker Axe: 138 Str / 59 Dex / level 64; Beast requires level 63',
    requiredStrength: 138,
    requiredDexterity: 59,
  }),
  opt('best', 'Mosaic (dual-claw Standard)', 'Dual-claw Standard variant that keeps Tiger Strike and Cobra Strike charges up; disabled on Ladder in Season 16.', [maxroll(), d2data()], {
    base: 'Greater Talons',
    runewordId: 'mosaic',
    sockets: 3,
    requirement: 'Greater Talons: 79 Str / 79 Dex / level 37; Mosaic requires level 53',
    requiredStrength: 79,
    requiredDexterity: 79,
  }),
])

const offhand = slot('offhand', 'Shield or off-hand claw', [
  opt('budget', 'Sanctuary', '+20 all resistances, 20% FHR, 20% FBR and Slow Missiles; the Maxroll Budget shield.', [maxroll(), d2data()], {
    base: 'Troll Nest',
    sockets: 3,
    requirement: 'Troll Nest: 106 Str / level 57; Sanctuary requires level 49',
    requiredStrength: 106,
  }),
  opt('mid', "Moser's Blessed Circle", '25 all resistances and 25% block with two sockets on a cheaper shield.', [maxroll(), d2data()], {
    base: 'Round Shield',
    requirement: "Round Shield base: 53 Str / level 25; Moser's Blessed Circle requires level 31",
    requiredStrength: 53,
  }),
  opt('best', 'Stormshield', '35% damage reduction and 35% FBR; the more damage reduction alternative to Sanctuary, with a jewel optional.', [guide(7, 9), maxroll(), d2data()], { unique: 'Stormshield' }),
  opt('best', 'Mosaic Greater Talons (off-hand, Standard)', 'Second Mosaic claw for the dual-claw Standard variant; disabled on Ladder in Season 16.', [maxroll(), d2data()], {
    base: 'Greater Talons',
    runewordId: 'mosaic',
    sockets: 3,
    requirement: 'Greater Talons: 79 Str / 79 Dex / level 37; Mosaic requires level 53',
    requiredStrength: 79,
    requiredDexterity: 79,
  }),
])

const helm = slot('helm', 'Helmet', [
  opt('budget', 'Lore', '+1 skills and lightning resistance on a cheap 2-socket Cap or helm.', [leveling(), guide(14, 15), d2data()], {
    base: '2-socket helm',
    runewordId: 'lore',
    sockets: 2,
  }),
  opt('budget', 'Rockstopper', 'Resistances and damage reduction for cheap survivability.', [guide(14, 27), d2data()], { unique: 'Rockstopper' }),
  opt('mid', "Guillaume's Face", '35% Crushing Blow, 30% FHR and +15 Strength; socket a 15% IAS and 30% lightning res jewel if you have one.', [maxroll(), procsin(3, 47), d2data()], {
    base: 'Winged Helm',
    requirement: "Winged Helm base: 115 Str / level 25; Guillaume's Face requires level 34",
    requiredStrength: 115,
  }),
  opt('best', 'Crown of Ages', 'Damage reduction, resistances and sockets on a high-Strength helm.', [maxroll(), d2data()], { unique: 'Crown of Ages' }),
  opt('best', "Kira's Guardian", 'Cannot Be Frozen and high all resistances when your ring slot is busy.', [maxroll(), d2data()], {
    base: 'Tiara',
    requirement: "Tiara base: 0 Str / level 52; Kira's Guardian requires level 77",
    requiredStrength: 0,
  }),
])

const body = slot('body', 'Body armor', [
  opt('budget', 'Stealth', 'Faster run/walk, FHR and mana regen for two cheap runes.', [leveling(), guide(11, 48), d2data()], {
    base: '2-socket body armor',
    runewordId: 'stealth',
    sockets: 2,
  }),
  opt('budget', 'Smoke', 'All resistances on a cheap armor if Stealth leaves you short.', [leveling(), guide(12, 8), d2data()], {
    base: '2-socket body armor',
    runewordId: 'smoke',
    sockets: 2,
  }),
  opt('budget', 'The Spirit Shroud', 'Cannot Be Frozen body option while you wait for Duress or a Rhyme shield.', [guide(12, 19), d2data()], {
    base: 'Ghost Armor',
    requirement: 'Ghost Armor base: 38 Str / level 22; The Spirit Shroud requires level 28',
    requiredStrength: 38,
  }),
  opt('mid', "Duriel's Shell", 'Cannot Be Frozen body armor with Strength, life and resistances.', [maxroll(), guide(12, 19), d2data()], {
    base: 'Cuirass',
    requirement: "Cuirass base: 65 Str / level 25; Duriel's Shell requires level 41",
    requiredStrength: 65,
  }),
  opt('mid', 'Duress', '15% Crushing Blow, 33% Open Wounds, 20% FHR and resistances; the Budget body armor.', [guide(12, 12), maxroll(), d2data()], {
    base: 'Dusk Shroud',
    runewordId: 'duress',
    sockets: 3,
    requirement: 'Dusk Shroud: 77 Str / level 49; Duress requires level 47',
    requiredStrength: 77,
  }),
  opt('best', 'Chains of Honor', '+2 skills, resistances and damage reduction on a Dusk Shroud.', [guide(5, 20), maxroll(), d2data()], {
    base: 'Dusk Shroud',
    runewordId: 'chains-of-honor',
    sockets: 4,
    requirement: 'Dusk Shroud: 77 Str / level 49; Chains of Honor requires level 63',
    requiredStrength: 77,
  }),
  opt('best', 'Enigma', 'Teleport and +2 skills for the dual-claw Standard variant; Mosaic is disabled on Ladder in Season 16.', [maxroll(), d2data()], {
    base: 'Mage Plate',
    runewordId: 'enigma',
    sockets: 3,
  }),
])

const gloves = slot('gloves', 'Gloves', [
  opt('budget', 'Bloodfist', 'IAS, life and FHR on a cheap early glove.', [guide(14, 44), d2data()], { unique: 'Bloodfist' }),
  opt('budget', 'Shopped resistance gloves', '20 IAS plus fire and lightning resistance from Nightmare or Hell vendors.', [leveling(), maxroll(), d2data()], {
    base: 'Heavy Gloves',
    requirement: 'Heavy Gloves base: 0 Str / level 0',
    requiredStrength: 0,
  }),
  opt('mid', 'Blood crafted Heavy Gloves', 'The Maxroll Budget crafted pair has 20% IAS, +2 Martial Arts, 3% life leech, 10% Crushing Blow, 20 life and 30 fire and lightning resistance.', [maxroll(), d2data()], {
    base: 'Heavy Gloves',
    requirement: 'Heavy Gloves base: 0 Str / level 0; crafted item',
    requiredStrength: 0,
  }),
  opt('best', "Dracul's Grasp", 'Life Tap procs, 25% Open Wounds and +15 Strength; more sustain for Ubers.', [maxroll(), d2data()], {
    base: 'Vampirebone Gloves',
    requirement: "Vampirebone Gloves base: 50 Str / level 47; Dracul's Grasp requires level 76",
    requiredStrength: 50,
  }),
  opt('best', 'Laying of Hands', '20 IAS and 50 fire resistance; its 350% damage to demons does not apply to kicks.', [guide(7, 45), guide(8, 7), d2data()], { unique: 'Laying of Hands' }),
  opt('best', 'Magefist', '+1 fire skills and 20% FCR; not a kick damage glove but helps Teleport and casts.', [maxroll(), d2data()], { unique: 'Magefist' }),
])

const belt = slot('belt', 'Belt', [
  opt('budget', 'Shopped life and resistance belt', 'Vendor belts with life and resistances are cheap upgrades; a 3-row belt carries mana and rejuvenation potions.', [leveling(), d2data()], {
    requirement: 'Belt base: 25 Str / level 0',
    requiredStrength: 25,
  }),
  opt('budget', 'String of Ears', 'Damage reduction, life leech and FHR on a Demonhide Sash.', [guide(12, 53), d2data()], { unique: 'String of Ears' }),
  opt('mid', "Thundergod's Vigor", '+20 Strength, +20 Vitality, lightning resistance and absorb; the Budget planner belt.', [maxroll(), d2data()], {
    base: 'War Belt',
    requirement: "War Belt base: 110 Str / level 25; Thundergod's Vigor requires level 47",
    requiredStrength: 110,
  }),
  opt('best', "Verdungo's Hearty Cord", 'Damage reduction, vitality and FHR; a strong defensive belt.', [guide(8, 1), maxroll(), d2data()], { unique: "Verdungo's Hearty Cord" }),
  opt('best', 'Arachnid Mesh', '+1 skills, 20% FCR and mana; a belt upgrade when you want faster Teleport and casts.', [maxroll(), d2data()], { unique: 'Arachnid Mesh' }),
])

const boots = slot('boots', 'Boots', [
  opt('budget', 'Goblin Toe', '25% Crushing Blow for cheap; upgrade to Mirrored Boots when you have 163 Strength.', [maxroll(), d2data()], {
    base: 'Light Plated Boots',
    requirement: 'Light Plated Boots base: 50 Str / level 0; Goblin Toe requires level 22',
    requiredStrength: 50,
  }),
  opt('budget', 'Mirrored Boots (upgraded Goblin Toe)', 'Kick 50-145 with 25% Crushing Blow; the Maxroll Budget boots after the cube upgrade.', [maxroll(), d2data()], {
    base: 'Mirrored Boots',
    requirement: 'Mirrored Boots base: 163 Str / level 60; cube upgrade from Light Plated Boots',
    requiredStrength: 163,
  }),
  opt('mid', 'Gore Rider', 'Kick 39-80 with Crushing Blow, Open Wounds and 30% faster run/walk.', [guide(8, 14), maxroll(), d2data()], {
    base: 'War Boots',
    requirement: 'War Boots base: 125 Str / level 25; Gore Rider requires level 47',
    requiredStrength: 125,
  }),
  opt('best', 'Myrmidon Greaves (upgraded Gore Rider)', 'Kick 83-149 with 15% Crushing Blow, 10% Open Wounds and 30% faster run/walk; the endgame boots.', [maxroll(), guide(8, 19), d2data()], {
    base: 'Myrmidon Greaves',
    requirement: 'Myrmidon Greaves base: 208 Str / level 65; cube upgrade from War Boots',
    requiredStrength: 208,
  }),
])

const amulet = slot('amulet', 'Amulet', [
  opt('budget', 'Angelic Wings', 'Cheap life and light radius; pair with Angelic Halo for attack rating.', [maxroll(), d2data()], {
    requirement: 'Amulet: no Strength or Dexterity requirement; Angelic Wings requires level 12',
    requiredStrength: 0,
  }),
  opt('budget', 'Rare life and resistance amulet', 'Life, resistances and skills on a rare amulet while you wait for a target piece.', [maxroll(), d2data()], {
    requirement: noReqAmulet,
    requiredStrength: 0,
  }),
  opt('mid', "The Cat's Eye", '30% faster run/walk, 20 IAS and attack rating on a cheap amulet.', [maxroll(), d2data()], {
    requirement: "Amulet: no Strength or Dexterity requirement; The Cat's Eye requires level 50",
    requiredStrength: 0,
  }),
  opt('mid', "Highlord's Wrath", '+1 skills, 20% IAS and lightning resistance.', [guide(6, 38), guide(13, 14), d2data()], {
    requirement: "Amulet: no Strength or Dexterity requirement; Highlord's Wrath requires level 65",
    requiredStrength: 0,
  }),
  opt('best', "Mara's Kaleidoscope", '+2 skills and 20 to 30 all resistances; a clean upgrade.', [guide(6, 51), maxroll(), d2data()], { unique: "Mara's Kaleidoscope" }),
  opt('best', 'Metalgrid', '+350 attack rating and 25 to 35 all resistances; helps the attack rating bottleneck.', [maxroll(), d2data()], {
    requirement: 'Amulet: no Strength or Dexterity requirement; Metalgrid requires level 81',
    requiredStrength: 0,
  }),
])

const rings = slot('ring', 'Rings', [
  opt('budget', 'Angelic Halo', 'Cheap attack rating and life; pair with Angelic Wings for the attack rating bonus.', [maxroll(), d2data()], {
    requirement: 'Ring: no Strength or Dexterity requirement; Angelic Halo requires level 12',
    requiredStrength: 0,
  }),
  opt('budget', 'Rare resistance ring', 'Resistances, life and attack rating on a rare ring.', [maxroll(), d2data()], { requirement: noReq, requiredStrength: 0 }),
  opt('mid', 'Raven Frost', 'Cannot Be Frozen plus 20 Dexterity and 250 attack rating.', [maxroll(), d2data()], { unique: 'Raven Frost' }),
  opt('best', 'Stone of Jordan', '+1 skills and mana; use with Raven Frost.', [guide(7, 52), maxroll(), d2data()], { unique: 'Stone of Jordan' }),
  opt('best', 'Rare FCR and resistance ring', 'Faster cast rate, resistances and life for Teleport and casts.', [maxroll(), d2data()], { requirement: noReq, requiredStrength: 0 }),
  opt('best', 'Wisp Projector', 'Lightning absorb and Oak Sage charges; another endgame ring option.', [maxroll(), d2data()], {
    requirement: 'Ring: no Strength or Dexterity requirement; Wisp Projector requires level 76',
    requiredStrength: 0,
  }),
])

const charms = slot('charms', 'Charms', [
  opt('budget', 'Resist and life small charms', 'Fill resistance and life gaps while leveling and in early Hell.', [maxroll(), leveling(), d2data()], { requirement: noReqCharm, requiredStrength: 0 }),
  opt('mid', 'Martial Arts grand charms', '+1 Martial Arts with 45 life or 12 FHR; raises Dragon Talon attack rating.', [maxroll(), d2data()], { requirement: noReqCharm, requiredStrength: 0 }),
  opt('best', 'Hellfire Torch and Annihilus', '+skills, attributes and resistances.', [maxroll(), d2data()], { unique: ['Hellfire Torch', 'Annihilus'] }),
])

const weaponSwap = slot('weapon-swap', 'Weapon swap', [
  opt('budget', 'Wand of Life Tap', 'Cast Life Tap on bosses before engaging; your main life recovery until Dracul\'s Grasp.', [maxroll(), d2data()], {
    base: 'Wand',
    requirement: 'Wand: 0 Str / 0 Dex / level 0; Life Tap charges come from a shopped wand',
    requiredStrength: 0,
  }),
  opt('budget', 'Battle Staff of Teleportation', 'Teleport charges for escape and skipping walls; shop Ormus at levels 20-23.', [leveling(), maxroll(), d2data()], {
    base: 'staff with Teleport charges',
    requirement: 'Battle Staff: 0 Str / 0 Dex / level 0; Teleport charges on shop staves require level 24',
    requiredStrength: 0,
  }),
  opt('mid', 'Strength', 'Second 25% Crushing Blow source on the swap for cheap.', [guide(11, 22), speedrun(38, 2), d2data()], {
    base: 'Flail',
    runewordId: 'strength',
    sockets: 2,
  }),
  opt('best', 'Call to Arms', 'Battle Command and Battle Orders on the swap for more life and skills.', [maxroll(), d2data()], {
    base: 'Flail',
    runewordId: 'call-to-arms',
    sockets: 5,
  }),
  opt('best', 'Spirit Monarch', '+2 skills, mana and resistances on the swap; needs 156 Strength and level 54.', [maxroll(), d2data()], {
    base: '4-socket Monarch',
    runewordId: 'spirit',
    sockets: 4,
  }),
])

export const PLAYER_GEAR: EndgameGearSlot[] = [weapon, offhand, helm, body, gloves, belt, boots, amulet, rings, charms, weaponSwap]

export const MERC_GEAR: EndgameGearSlot[] = [
  slot('merc-weapon', 'Mercenary weapon', [
    opt('budget', 'Hexfire', 'Adds fire skills for Enchant and carries a +5/-5 fire jewel; the Act 3 mercenary does not attack with his sword.', [maxroll(), d2data()], {
      base: 'Shamshir',
      requirement: 'Shamshir base: 58 Str / 58 Dex / level 23; Hexfire requires level 33',
      requiredStrength: 58,
      requiredDexterity: 58,
    }),
    opt('budget', 'Insight', 'Cheap Meditation mana aura for an Act 2 mercenary fallback.', [guide(17, 10), d2data()], {
      base: '4-socket Bill',
      runewordId: 'insight',
      sockets: 4,
    }),
    opt('mid', 'Obedience', 'Cheap high damage for an Act 2 mercenary fallback.', [guide(17, 10), d2data()], {
      base: '5-socket Thresher',
      runewordId: 'obedience',
      sockets: 5,
    }),
    opt('best', 'Infinity', 'Conviction and mercenary damage for the older trap-heavy view; the 2021 guide used it on an Act 2 mercenary.', [guide(17, 10), d2data()], {
      base: '4-socket Thresher',
      runewordId: 'infinity',
      sockets: 4,
    }),
  ]),
  slot('merc-armor', 'Mercenary armor', [
    opt('budget', "Ormus' Robes", '+3 fire skills boosts Enchant on the Act 3 mercenary; the Maxroll planner armor.', [maxroll(), d2data()], {
      base: 'Dusk Shroud',
      requirement: "Dusk Shroud base: 77 Str / level 49; Ormus' Robes requires level 75",
      requiredStrength: 77,
    }),
    opt('budget', 'Smoke', 'Cheap resistances for the mercenary.', [guide(17, 10), d2data()], {
      base: '2-socket body armor',
      runewordId: 'smoke',
      sockets: 2,
    }),
    opt('mid', 'Treachery', 'Cheap IAS and Fade proc for an Act 2 mercenary fallback.', [guide(17, 10), d2data()], {
      base: '3-socket body armor',
      runewordId: 'treachery',
      sockets: 3,
    }),
    opt('best', 'Fortitude', '300% enhanced damage and resistances for the older Act 2 mercenary setup; use a Dusk Shroud base at 77 Strength and level 49.', [guide(17, 10), d2data()], {
      base: 'Dusk Shroud',
      runewordId: 'fortitude',
      sockets: 4,
      requirement: 'Dusk Shroud: 77 Str / level 49; Fortitude requires level 59',
      requiredStrength: 77,
    }),
  ]),
  slot('merc-helm', 'Mercenary helmet', [
    opt('budget', 'Flickering Flame', '+3 fire skills and fire resistance for the Enchant merc; the Maxroll planner helm.', [maxroll(), d2data()], {
      base: 'Diadem',
      runewordId: 'flickering-flame',
      sockets: 3,
      requirement: 'Diadem: 0 Str / level 64; Flickering Flame requires level 55',
      requiredStrength: 0,
    }),
    opt('mid', 'Rockstopper', 'Resistances and damage reduction on a cheap helm for an Act 2 mercenary.', [guide(17, 10), d2data()], { unique: 'Rockstopper' }),
    opt('mid', "Tal Rasha's Horadric Crest", 'Life, life steal and resistances on a cheap mercenary helm.', [guide(17, 10), d2data()], { unique: "Tal Rasha's Horadric Crest" }),
    opt('best', "Andariel's Visage", 'Life leech, IAS and +2 skills for an Act 2 mercenary; socket with a Ral rune for fire resistance.', [guide(17, 10), d2data()], { unique: "Andariel's Visage" }),
    opt('best', "Kira's Guardian", 'Cannot Be Frozen and high resistances for the mercenary.', [guide(17, 10), d2data()], {
      base: 'Tiara',
      requirement: "Tiara base: 0 Str / level 52; Kira's Guardian requires level 77",
      requiredStrength: 0,
    }),
  ]),
]
