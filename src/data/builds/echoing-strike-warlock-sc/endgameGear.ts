import type { EndgameGearOption, EndgameGearSlot, GearSlot, GearTier, SourceRef } from '../types'
import { baseRequirement, runewordRequirement } from '../itemRequirements'
import { uniqueSetRequirement } from '../uniqueSetRequirements'
import { findRunewordById } from '../../runes/runewords'
import { SOURCE, src, ts } from './sources'

const endgame = () => src(SOURCE.maxrollEndgame)
const planner = () => src(SOURCE.maxrollPlanner)
const maxrollNewItems = () => src(SOURCE.maxrollNewItems)
const icyPhysical = () => src(SOURCE.icyPhysical)
const icyPhysicalGear = () => src(SOURCE.icyPhysicalGear)
const icyHexPurge = () => src(SOURCE.icyHexPurge)
const icyHexPurgeGear = () => src(SOURCE.icyHexPurgeGear)
const normal = (at: number) => src(SOURCE.normal, at)
const nightmare = (at: number) => src(SOURCE.nightmare, at)
const hell = (at: number) => src(SOURCE.hell, at)
const d2data = () => src(SOURCE.d2data)

function opt(
  tier: GearTier,
  item: string,
  why: string,
  sources: SourceRef[],
  extra?: {
    base?: string
    runewordId?: string
    requirement?: string
    sockets?: number
    unique?: string | string[]
    requiredStrength?: number
    requiredDexterity?: number
  },
): EndgameGearOption {
  const sockets =
    extra?.sockets ?? (extra?.runewordId ? findRunewordById(extra.runewordId)?.sockets : undefined)
  const requirement = extra?.unique
    ? uniqueSetRequirement(extra.unique)
    : extra?.requirement
      ? { requirement: extra.requirement }
      : extra?.runewordId
        ? runewordRequirement(extra.base, extra.runewordId, sockets)
        : extra?.base
          ? baseRequirement(extra.base, sockets)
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

const weapon = slot('weapon', 'Weapon', [
  opt('budget', 'Spirit', '35% Faster Cast Rate, +2 skills, mana and resistances in a cheap sword base. Maxroll uses this as the Starter weapon.', [planner(), endgame(), icyPhysicalGear()], { base: '4-socket Crystal Sword', runewordId: 'spirit', sockets: 4 }),
  opt('budget', 'Insight', '35% Faster Cast Rate and Meditation make self-wielding Insight a strong damage and mana package while you level.', [normal(ts(110, 17)), nightmare(ts(39, 0)), icyPhysicalGear()], { base: '4-socket Bill', runewordId: 'insight', sockets: 4 }),
  opt('mid', 'Ethereal Steeldriver (upped)', 'Echoing Strike never loses durability, so an ethereal Steeldriver upped to Martel de Fer is a huge slow two-hander with free leech.', [nightmare(ts(90, 0)), nightmare(ts(92, 21)), hell(ts(65, 14))], { base: 'Great Maul', requirement: 'Great Maul base: 99 Str / level 0; unique requires level 29', requiredStrength: 99 }),
  opt('mid', 'Obedience', 'High weapon damage and crushing blow for mid runes on a polearm before the endgame dagger.', [icyPhysicalGear(), endgame()], { base: '5-socket Thresher', runewordId: 'obedience', sockets: 5 }),
  opt('best', 'Void', '+2 all skills, 40% Faster Cast Rate, 10% to 15% magic skill damage, attributes and Decrepify charges. Maxroll uses a 3-socket Kriss or Legend Spike.', [maxrollNewItems(), planner(), endgame()], { base: '3-socket Kriss', requirement: 'Kriss base: 45 Dex / level 0; Void requires level 69', requiredDexterity: 45 }),
])

const offhand = slot('offhand', 'Book or shield', [
  opt('budget', "Ancients' Pledge", '43 to 48 all resistances in a 3-socket Kite Shield with no movement penalty.', [normal(ts(142, 6)), normal(ts(142, 39)), icyPhysicalGear()], { base: '3-socket Kite Shield', runewordId: 'ancients-pledge', sockets: 3 }),
  opt('budget', 'Rhyme', 'Cannot Be Frozen, 25 all resistances and block in a cheap 2-socket Book or shield.', [icyPhysicalGear(), nightmare(ts(3, 25))], { base: '2-socket Grimoire', runewordId: 'rhyme', sockets: 2, requirement: 'Grimoire base: 25 Str / level 18; Rhyme requires level 29', requiredStrength: 25 }),
  opt('mid', 'Splendor (Book)', '+1 skills, Faster Cast Rate and mana in a 2-socket Book before a unique Book.', [icyPhysicalGear(), endgame()], { base: '2-socket Grimoire', sockets: 2, requirement: 'Grimoire base: 25 Str / level 18; Splendor requires level 37', requiredStrength: 25 }),
  opt('mid', 'Lidless Wall', '+1 skills, Faster Cast Rate and mana on a cheap unique Grim Shield.', [endgame(), planner()], { unique: 'Lidless Wall' }),
  opt('best', "Ars Dul'Mephistos", '20% to 30% Faster Cast Rate, +2 Warlock skills, enemy magic resistance pierce and magic find. The top Book for the Standard setup.', [maxrollNewItems(), planner(), icyHexPurgeGear()], { base: 'Occult Tome', requirement: 'Occult Tome base: 82 Str / level 49; unique requires level 78', requiredStrength: 82 }),
])

const helm = slot('helm', 'Helmet', [
  opt('budget', 'Lore', '+1 all skills and lightning resistance on a cheap 2-socket Skull Cap.', [icyPhysicalGear(), planner()], { base: '2-socket Skull Cap', runewordId: 'lore', sockets: 2 }),
  opt('budget', 'Peasant Crown', 'Cheap +1 skills, Faster Run/Walk and attributes on a War Hat.', [planner(), d2data()], { unique: 'Peasant Crown' }),
  opt('mid', 'Rare Diadem with skills and FCR', 'A rare Diadem with +2 Warlock skills, Faster Cast Rate, resistances and Strength; Diadem has no Strength requirement.', [planner(), icyPhysicalGear()], { base: 'Diadem', requirement: 'Diadem base: no Strength or Dexterity requirement / level 64; rare affixes need level 64' }),
  opt('best', 'Harlequin Crest', '+2 all skills, life, mana, damage reduction and magic find. Maxroll uses it on the Magic Find setup.', [planner(), endgame(), d2data()], { unique: 'Harlequin Crest' }),
  opt('best', "Hellwarden's Will", '+1 all skills, 20% Faster Cast Rate, enemy magic and fire resistance pierce and mana after each kill.', [maxrollNewItems(), icyHexPurgeGear(), icyPhysicalGear()], { base: 'Death Mask', requirement: 'Death Mask base: 55 Str / level 25; unique requires level 50', requiredStrength: 55 }),
  opt('best', 'Crown of Ages', '30 all resistances and damage reduction with sockets; heavy at 174 Strength, so plan Strength from Enigma and charms.', [endgame(), icyPhysicalGear()], { unique: 'Crown of Ages' }),
])

const body = slot('body', 'Body armor', [
  opt('budget', 'Stealth', 'Faster run/walk, 25% Faster Cast Rate and Faster Hit Recovery for two cheap runes.', [normal(ts(35, 22)), icyPhysicalGear()], { base: '2-socket Hard Leather Armor', runewordId: 'stealth', sockets: 2 }),
  opt('budget', 'Smoke', 'Nef and Lum give +50 all resistances, the cheapest resistance fix when Stealth is not enough.', [icyPhysicalGear(), endgame()], { base: '2-socket body armor', runewordId: 'smoke', sockets: 2 }),
  opt('mid', 'Skin of the Vipermagi', '+1 skills, Faster Cast Rate and resistances on a cheap unique armor.', [endgame(), icyPhysicalGear()], { unique: 'Skin of the Vipermagi' }),
  opt('best', 'Enigma', 'Teleport, +2 all skills, Strength per level and magic find. The biggest quality of life upgrade for farming and positioning.', [endgame(), planner(), icyPhysicalGear()], { base: 'Mage Plate', runewordId: 'enigma' }),
])

const gloves = slot('gloves', 'Gloves', [
  opt('budget', 'Magefist', '20% Faster Cast Rate and mana on a cheap unique glove.', [endgame(), icyPhysicalGear()], { unique: 'Magefist' }),
  opt('budget', 'Bloodfist', 'Life, Faster Hit Recovery and minimum damage for a cheap early glove.', [planner(), d2data()], { unique: 'Bloodfist' }),
  opt('mid', 'Rare or crafted gloves with resists', 'Rare or crafted gloves with resistances, mana, Faster Cast Rate or magic find fill the slot until Trang-Oul\'s Claws.', [planner(), icyPhysicalGear()], { requirement: 'Gloves: no Strength or Dexterity requirement.' }),
  opt('best', "Trang-Oul's Claws", '20% Faster Cast Rate, +2 skill tab, 30 cold resistance and 25% poison skill damage.', [planner(), endgame(), d2data()], { unique: "Trang-Oul's Claws" }),
])

const belt = slot('belt', 'Belt', [
  opt('budget', 'String of Ears', 'Damage reduction, life leech and Faster Hit Recovery for cheap safety.', [icyPhysicalGear(), d2data()], { unique: 'String of Ears' }),
  opt('budget', 'Goldwrap', 'Cheap magic find and gold belt; switch out once you need Faster Cast Rate.', [endgame(), icyPhysicalGear()], { unique: 'Goldwrap' }),
  opt('mid', 'Crafted caster belt', 'A crafted Sharkskin Belt adds 5% to 10% Faster Cast Rate, Faster Hit Recovery and resistances.', [planner(), endgame()], { base: 'Sharkskin Belt', requirement: 'Sharkskin Belt base: 20 Str / level 25; crafted belt', requiredStrength: 20 }),
  opt('mid', "Gheed's Wager", '10% to 20% Faster Run/Walk, Faster Cast Rate and Faster Hit Recovery, enemy magic resistance pierce and fire resistance.', [maxrollNewItems(), icyHexPurgeGear()], { base: 'Troll Belt', requirement: 'Troll Belt base: 151 Str / level 62; unique requires level 71', requiredStrength: 151 }),
  opt('best', 'Arachnid Mesh', '+1 all skills, 20% Faster Cast Rate and maximum mana; the top caster belt.', [planner(), endgame(), icyHexPurgeGear()], { unique: 'Arachnid Mesh' }),
])

const boots = slot('boots', 'Boots', [
  opt('budget', 'Treads of Cthon', '30% faster run/walk and extra life on a cheap Chain Boots unique.', [icyPhysicalGear(), planner()], { base: 'Chain Boots', requirement: 'Chain Boots base: 30 Str / level 0; unique requires level 15', requiredStrength: 30 }),
  opt('mid', 'Waterwalk', 'Faster run/walk, life, fire resistance and cold absorb on a cheap unique boot.', [endgame(), icyPhysicalGear()], { unique: 'Waterwalk' }),
  opt('mid', "Aldur's Advance", 'High faster run/walk, life and fire resistance.', [endgame(), planner()], { unique: "Aldur's Advance" }),
  opt('best', 'Wraithstep', '+1 Warlock skill tab, 30 faster run/walk, 20 Faster Hit Recovery and +15 Dexterity and Energy on Mirrored Boots.', [maxrollNewItems(), planner(), endgame()], { base: 'Mirrored Boots', requirement: 'Mirrored Boots base: 163 Str / level 60; unique requires level 67', requiredStrength: 163 }),
  opt('best', 'War Traveler', 'Magic find, damage and attributes for the Magic Find setup.', [planner(), endgame()], { unique: 'War Traveler' }),
])

const amulet = slot('amulet', 'Amulet', [
  opt('budget', 'The Eye of Etlich', 'Cheap +1 skills, life and cold damage amulet early on.', [icyPhysicalGear(), endgame()], { requirement: 'Amulet: no Strength or Dexterity requirement; unique requires level 15' }),
  opt('budget', 'Entropy Locket', '5% to 10% Faster Cast Rate, magic skill damage and lightning resistance.', [maxrollNewItems(), planner()], { requirement: 'Amulet: no Strength or Dexterity requirement; unique requires level 54' }),
  opt('mid', 'Rare +2 Warlock skills amulet', 'A rare +2 Warlock skills amulet with resistances, life or Faster Cast Rate fills the slot until Mara\'s.', [planner(), icyPhysicalGear()], { requirement: 'Amulet: no Strength or Dexterity requirement.' }),
  opt('best', "Mara's Kaleidoscope", '+2 all skills and 20 to 30 all resistances, the top all-round amulet.', [planner(), endgame(), d2data()], { unique: "Mara's Kaleidoscope" }),
  opt('best', 'Rare +3 Warlock skills amulet', 'A rare +3 Warlock skill tab amulet for maximum damage when resistances are already capped.', [icyPhysical(), icyPhysicalGear()], { requirement: 'Amulet: no Strength or Dexterity requirement.' }),
])

const rings = slot('ring', 'Rings', [
  opt('budget', 'Rare resistance ring', 'Life and resistance rings fill gaps while you level; keep cold, fire and lightning swaps.', [normal(ts(53, 40)), icyPhysicalGear()], { requirement: 'Ring: no Strength or Dexterity requirement.' }),
  opt('mid', 'Rare 10% Faster Cast Rate ring', '10% Faster Cast Rate rings with resistances or Attack Rating push you to the 30%, 75% and 125% breakpoints.', [nightmare(ts(93, 47)), hell(ts(1, 35)), endgame()], { requirement: 'Ring: no Strength or Dexterity requirement.' }),
  opt('mid', 'Raven Frost', 'Cannot Be Frozen plus Dexterity and Attack Rating; Icy Veins calls out one source of Cannot Be Frozen.', [icyPhysicalGear(), d2data()], { unique: 'Raven Frost' }),
  opt('best', 'Sling', '10% Faster Cast Rate, enemy magic resistance pierce and magic find for the Hex Purge hybrid.', [maxrollNewItems(), planner(), icyHexPurge()], { requirement: 'Ring: no Strength or Dexterity requirement; unique requires level 50' }),
  opt('best', 'Opalvein', '10% Faster Cast Rate, resistances and life and mana after each kill.', [maxrollNewItems(), planner(), d2data()], { requirement: 'Ring: no Strength or Dexterity requirement; unique requires level 50' }),
])

const charms = slot('charms', 'Charms', [
  opt('budget', 'Life and resistance small charms', 'Shimmering and life small charms fill resistance and life gaps before Hell.', [planner(), icyPhysicalGear()], { requirement: 'Charm: no Strength or Dexterity requirement.' }),
  opt('mid', 'Warlock skiller Grand Charms', 'Warlock skiller Grand Charms with life boost your main damage skills.', [planner(), icyPhysicalGear()], { requirement: 'Charm: no Strength or Dexterity requirement.' }),
  opt('mid', "Gheed's Fortune", 'Experience, gold and magic find on one charm.', [planner(), endgame()], { unique: "Gheed's Fortune" }),
  opt('best', 'Hellfire Torch', 'A Warlock Hellfire Torch adds +3 skills, attributes and resistances.', [planner(), endgame()], { unique: 'Hellfire Torch' }),
  opt('best', 'Annihilus', '+1 all skills, attributes, resistances and experience.', [planner(), endgame()], { unique: 'Annihilus' }),
  opt('best', 'Black Cleft (Magic Sunder)', 'Sunders Magic Immunes for the Hex Purge hybrid. Use a physical sunder charm instead if you stay on the physical tree.', [endgame(), icyHexPurgeGear(), icyPhysicalGear()], { requirement: 'Charm: no Strength or Dexterity requirement; Magic Sunder charm requires level 75' }),
])

const weaponSwap = slot('weapon-swap', 'Weapon swap', [
  opt('budget', 'Staff of Teleportation', 'Teleport charges before Enigma for walls and danger; repair with an Ort rune and chipped gem.', [normal(ts(81, 38)), normal(ts(82, 59)), hell(ts(1, 45))], { base: 'staff with Teleport charges' }),
  opt('mid', 'Call to Arms', 'Battle Command and Battle Orders on swap for more skills, life and mana.', [planner(), endgame()], { base: 'Crystal Sword', runewordId: 'call-to-arms' }),
  opt('best', 'Spirit Monarch (swap shield)', '+2 skills, Faster Cast Rate, mana and resistances on swap, paired with Call to Arms.', [planner(), endgame(), d2data()], { base: '4-socket Monarch', runewordId: 'spirit', sockets: 4 }),
])

const mercWeapon = slot('merc-weapon', 'Mercenary weapon', [
  opt('budget', 'Insight', 'Meditation aura and solid damage for cheap; a Partizan is the classic early base.', [planner(), endgame()], { base: '4-socket Partizan', runewordId: 'insight', sockets: 4 }),
  opt('mid', 'Obedience', 'Crushing blow and high damage for mid runes on a 5-socket Thresher.', [icyPhysicalGear(), endgame()], { base: '5-socket Thresher', runewordId: 'obedience', sockets: 5 }),
  opt('best', 'Insight (Giant Thresher)', 'Ethereal Giant Thresher Insight is the Maxroll planner mercenary weapon, giving Meditation and high damage.', [planner(), endgame(), d2data()], { base: '4-socket Giant Thresher', runewordId: 'insight', sockets: 4 }),
])

const mercArmor = slot('merc-armor', 'Mercenary armor', [
  opt('budget', 'Smoke', 'Cheap +50 all resistances for the mercenary.', [endgame(), icyPhysicalGear()], { base: '2-socket body armor', runewordId: 'smoke', sockets: 2 }),
  opt('mid', 'Treachery', 'Fade resistances and attack speed keep the mercenary alive.', [endgame(), icyPhysicalGear()], { base: '3-socket body armor', runewordId: 'treachery', sockets: 3 }),
  opt('best', 'Chains of Honor', 'High damage, life leech, resistances and skills for the mercenary on an ethereal Archon Plate.', [planner(), endgame()], { base: 'Archon Plate', runewordId: 'chains-of-honor' }),
  opt('best', 'Fortitude', '300% enhanced damage and resistances for the mercenary; Icy Veins lists an ethereal Fortitude.', [icyPhysicalGear(), endgame()], { base: '4-socket Sacred Armor', requirement: '4-socket Sacred Armor base: 232 Str / level 66; Fortitude requires level 59', requiredStrength: 232 }),
])

const mercHelm = slot('merc-helm', 'Mercenary helmet', [
  opt('budget', 'Bulwark', 'Cheap life, damage reduction and life steal helm for the mercenary.', [planner(), endgame()], { base: '3-socket Crown', runewordId: 'bulwark', sockets: 3 }),
  opt('mid', 'Rockstopper', 'Cheap resistances, life steal and damage reduction on a Sallet.', [endgame(), icyPhysicalGear()], { unique: 'Rockstopper' }),
  opt('best', 'Cure', 'Cleansing aura strips poison and curses off you both, with poison resistance and life.', [planner(), endgame()], { base: '3-socket Grand Crown', runewordId: 'cure', sockets: 3, requirement: '3-socket Grand Crown base: 103 Str / level 25; Cure requires level 35', requiredStrength: 103 }),
  opt('best', "Andariel's Visage", 'Life steal, attack speed and +2 skills for the mercenary; socket a Ral rune for fire resistance.', [icyPhysicalGear(), endgame()], { unique: "Andariel's Visage" }),
])

export const PLAYER_GEAR: EndgameGearSlot[] = [
  weapon,
  offhand,
  helm,
  body,
  gloves,
  belt,
  boots,
  amulet,
  rings,
  charms,
  weaponSwap,
]

export const MERC_GEAR: EndgameGearSlot[] = [mercWeapon, mercArmor, mercHelm]
