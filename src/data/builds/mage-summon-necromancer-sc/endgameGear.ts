import type { EndgameGearOption, EndgameGearSlot, GearSlot, GearTier, SourceRef } from '../types'
import { SOURCE, src, ms, hms } from './sources'

const normal = (at: number) => src(SOURCE.mlNormal, at)
const nm = (at: number) => src(SOURCE.mlNm, at)
const hell = (at: number) => src(SOURCE.mlHell, at)
const leveling = () => src(SOURCE.mrLeveling)
const summoner = () => src(SOURCE.mrSummoner)
const d2data = () => src(SOURCE.d2data)

function opt(
  tier: GearTier,
  item: string,
  why: string,
  requirement: string,
  sources: SourceRef[],
  extra?: {
    base?: string
    runewordId?: string
    sockets?: number
    requiredStrength?: number
    requiredDexterity?: number
  },
): EndgameGearOption {
  return {
    tier,
    item,
    ...(extra?.base ? { base: extra.base } : {}),
    ...(extra?.runewordId ? { runewordId: extra.runewordId } : {}),
    ...(extra?.sockets !== undefined ? { sockets: extra.sockets } : {}),
    why,
    requirement,
    ...(extra?.requiredStrength !== undefined ? { requiredStrength: extra.requiredStrength } : {}),
    ...(extra?.requiredDexterity !== undefined ? { requiredDexterity: extra.requiredDexterity } : {}),
    sources,
  }
}

function slot(slotId: GearSlot, label: string, options: EndgameGearOption[]): EndgameGearSlot {
  return { slot: slotId, label, options }
}

const weapon = slot('weapon', 'Weapon', [
  opt('budget', 'Spirit', '+2 all skills, mana, FHR and FCR on a cheap sword base; the default level 75 weapon.', 'Crystal Sword 43 Str, Broad Sword 48 Str or Long Sword 55 Str / 39 Dex; 4 sockets; Spirit requires level 25', [leveling(), nm(hms(1, 29, 16)), hell(hms(4, 29, 34))], { base: '4-socket Crystal Sword', runewordId: 'spirit', sockets: 4, requiredStrength: 43 }),
  opt('budget', 'White', '+4 Skeleton Mastery and Poison and Bone skills; only beats Spirit in a base with +Skeletal Mage or +Skeleton Mastery.', 'Bone Wand 0 Str / level 0; 0 or 2 sockets; White requires level 35', [normal(hms(2, 37, 24)), d2data()], { base: 'Bone Wand', sockets: 2, requiredStrength: 0 }),
  opt('budget', '+3 Skeletal Mage wand', 'A magic wand with +3 Raise Skeletal Mage is a cheap stopgap while you hunt runes.', 'Wand 0 Str / level 0 or Bone Wand 0 Str / level 0; 1 to 2 sockets; magic affix', [normal(ms(30, 33)), leveling(), d2data()], { base: 'Wand', requiredStrength: 0 }),
  opt('mid', 'Heart of the Oak', '+3 all skills, 40% FCR and 30-40 all resistances; costs 10 Dexterity over base.', 'Flail 41 Str / 35 Dex / level 0; 4 sockets; Heart of the Oak requires level 55', [nm(hms(3, 23, 32)), summoner()], { base: 'Flail', runewordId: 'heart-of-the-oak', sockets: 4, requiredStrength: 41, requiredDexterity: 35 }),
  opt('best', 'Arm of King Leoric', 'Best mage wand: +3 Skeleton Mastery, +3 Raise Skeleton, +2 Raise Skeletal Mage, +2 Summoning tab and +2 Poison and Bone tab.', 'Tomb Wand 25 Str / level 25; Arm of King Leoric requires level 36', [nm(hms(2, 14, 39)), summoner(), d2data()], { base: 'Tomb Wand', requiredStrength: 25 }),
])

const offhand = slot('offhand', 'Shield or necromancer head', [
  opt('budget', '+skills necromancer head', 'Look for +Skeletal Mage, +Skeleton Mastery or +Summon Resist on any head; heads have 2 sockets max.', 'Preserved Head 12 Str / level 3, Zombie Head 14 Str / level 6, Unraveller Head 18 Str / level 12, Gargoyle Head 20 Str / level 15 or Demon Head 25 Str / level 18', [hell(hms(4, 30, 5)), leveling(), d2data()], { base: 'Preserved Head', requiredStrength: 12 }),
  opt('budget', 'Rhyme', 'Cannot Be Frozen, 25 all resistances, 25% magic find and 20% block on a cheap 2-socket head.', 'Any 2-socket necromancer head (Preserved Head 12 Str to Demon Head 25 Str) or Bone Shield 25 Str; Shael + Eth; Rhyme requires level 29', [leveling(), d2data()], { base: '2-socket necromancer head', runewordId: 'rhyme', sockets: 2, requiredStrength: 12 }),
  opt('mid', 'Splendor', '+1 all skills, 10% FCR, 20% faster block rate and 20% magic find on a 2-socket head.', 'Any 2-socket necromancer head (Preserved Head 12 Str to Demon Head 25 Str); Eth + Lum; Splendor requires level 37', [nm(hms(1, 26, 44)), d2data()], { base: '2-socket necromancer head', sockets: 2, requiredStrength: 12 }),
  opt('mid', "Trang-Oul's Wing", '+2 Poison and Bone tab is not a mage skill, but 25 Strength, 15 Dexterity and resistances help gear and survivability.', 'Cantor Trophy 50 Str / level 36; Trang-Oul\'s Wing requires level 54', [summoner(), d2data()], { base: 'Cantor Trophy', requiredStrength: 50 }),
  opt('best', 'Homunculus', '+2 necromancer skills, +2 curses tab for Lower Resist, 40 all resistances, 33% block and 5 mana per kill.', 'Heirophant Trophy 58 Str / level 40; Homunculus requires level 42', [summoner(), d2data()], { base: 'Heirophant Trophy', requiredStrength: 58 }),
  opt('best', 'Spirit Monarch', '+2 skills, 25-35 FCR and 55 FHR, but a 156 Strength Monarch costs 141 stat points.', 'Monarch 156 Str / level 54; 4 sockets; Spirit requires level 25', [summoner(), d2data()], { base: '4-socket Monarch', runewordId: 'spirit', sockets: 4, requiredStrength: 156 }),
  opt('best', 'Boneflame', '+2 to 3 all skills, 20-30 all resistances and a random aura; the best raw +skills head.', 'Succubus Skull 95 Str / level 60; Boneflame requires level 72', [summoner(), d2data()], { base: 'Succubus Skull', requiredStrength: 95 }),
])

const helm = slot('helm', 'Helmet', [
  opt('budget', 'Lore', '+1 all skills, 10 Energy, 30 lightning resist, 7 damage reduction and 2 mana per kill.', 'Cap 0 Str, Skull Cap 15 Str, Mask 23 Str, Bone Helm 25 Str or Helm 26 Str; 2 sockets; Lore requires level 27', [leveling(), nm(ms(41, 26)), d2data()], { base: '2-socket Cap', runewordId: 'lore', sockets: 2, requiredStrength: 0 }),
  opt('budget', 'Tarnhelm', '+1 all skills and 25-50% magic find on a cheap Skull Cap.', 'Skull Cap 15 Str / level 0; Tarnhelm requires level 15', [d2data()], { base: 'Skull Cap', requiredStrength: 15 }),
  opt('mid', 'Wormskull', '+1 necromancer skills, 5% life steal, 10 mana and 25 poison resistance; Lore is still better for mages.', 'Bone Helm 25 Str / level 0; Wormskull requires level 21', [nm(ms(39, 35)), d2data()], { base: 'Bone Helm', requiredStrength: 25 }),
  opt('best', 'Harlequin Crest', '+2 all skills, 50% magic find, +2 attributes, life and mana per level and 10% damage reduction.', 'Shako 50 Str / level 43; Harlequin Crest requires level 62', [hell(ms(59, 10)), d2data()], { base: 'Shako', requiredStrength: 50 }),
])

const body = slot('body', 'Body armor', [
  opt('budget', 'Stealth', '25 FCR, 25 FHR, 25 faster run/walk and mana regeneration for two cheap runes.', 'Quilted 12 Str, Leather 15 Str, Hard Leather 20 Str, Studded 27 Str, Breast Plate 30 Str or Ring Mail 36 Str; 2 sockets; Stealth requires level 17', [leveling(), normal(hms(4, 41, 39)), d2data()], { base: '2-socket body armor', runewordId: 'stealth', sockets: 2, requiredStrength: 12 }),
  opt('mid', 'Bone', '+2 necromancer skills and 100-150 mana on a 3-socket body armor.', 'Breast Plate 30 Str, Light Plate 41 Str, Mage Plate 55 Str / level 25 or Dusk Shroud 77 Str / level 49; 3 sockets; Bone requires level 47', [nm(hms(3, 23, 42)), d2data()], { base: '3-socket Mage Plate', sockets: 3, requiredStrength: 55 }),
  opt('mid', 'Skin of the Vipermagi', '+1 all skills, 30 FCR and 20-35 all resistances on a Serpentskin Armor.', 'Serpentskin Armor 43 Str / level 24; Skin of the Vipermagi requires level 29', [summoner(), d2data()], { base: 'Serpentskin Armor', requiredStrength: 43 }),
  opt('mid', "Trang-Oul's Scales", '+2 Summoning skills, -40% requirements and 40 faster run/walk; 140 Strength becomes 84 effective.', 'Chaos Armor 140 Str / level 25 with -40% requirements; Trang-Oul\'s Scales requires level 49', [summoner(), d2data()], { base: 'Chaos Armor', requiredStrength: 140 }),
  opt('best', 'Enigma', '+2 all skills, Teleport for the whole pack, +45 faster run/walk, Strength per level and magic find per level.', 'Mage Plate 55 Str / level 25, Dusk Shroud 77 Str / level 49 or Archon Plate 103 Str / level 63; 3 sockets; Enigma requires level 65', [hell(hms(2, 22, 46)), summoner(), d2data()], { base: '3-socket Mage Plate', runewordId: 'enigma', sockets: 3, requiredStrength: 55 }),
])

const gloves = slot('gloves', 'Gloves', [
  opt('budget', 'Rare resistance gloves', 'Rare gloves with fire and cold resistance plus magic find carry the early slots.', 'Heavy Gloves 0 Str or Chain Gloves 25 Str; no unique requirement; rare item', [hell(hms(4, 30, 40)), d2data()], { base: 'Heavy Gloves', requiredStrength: 0 }),
  opt('budget', 'Chance Guards', '25-40% magic find and extra gold on cheap Chain Gloves.', 'Chain Gloves 25 Str / level 0; Chance Guards requires level 15', [d2data()], { base: 'Chain Gloves', requiredStrength: 25 }),
  opt('mid', 'Magefist', '+1 fire skills and 20% FCR with mana regeneration on Light Gauntlets.', 'Light Gauntlets 45 Str / level 0; Magefist requires level 23', [d2data()], { base: 'Light Gauntlets', requiredStrength: 45 }),
  opt('mid', "Trang-Oul's Claws", '+2 Curses tab raises Lower Resist, plus 20% FCR and 30 cold resistance.', 'Heavy Bracers 58 Str / level 25; Trang-Oul\'s Claws requires level 45', [summoner(), d2data()], { base: 'Heavy Bracers', requiredStrength: 58 }),
  opt('best', 'Laying of Hands', '50 fire resistance, 20 increased attack speed and 350% damage to demons.', 'Bramble Mitts 50 Str / level 42; Laying of Hands requires level 63', [hell(hms(1, 37, 17)), d2data()], { base: 'Bramble Mitts', requiredStrength: 50 }),
])

const belt = slot('belt', 'Belt', [
  opt('budget', 'Rare resistance belt', 'A rare belt with lightning and fire resistance plus life is enough until a unique drops.', 'Light Belt 0 Str, Belt 25 Str or Heavy Belt 45 Str; rare item', [hell(hms(4, 31, 47)), d2data()], { base: 'Belt', requiredStrength: 25 }),
  opt('mid', 'String of Ears', '10-15% damage reduction, 10-15 magic damage reduction and 6-8% life steal on a low-Strength sash.', 'Demonhide Sash 20 Str / level 24; String of Ears requires level 29', [summoner(), d2data()], { base: 'Demonhide Sash', requiredStrength: 20 }),
  opt('mid', 'Goldwrap', '30% magic find, 10 increased attack speed and 50-80% extra gold.', 'Heavy Belt 45 Str / level 0; Goldwrap requires level 27', [d2data()], { base: 'Heavy Belt', requiredStrength: 45 }),
  opt('mid', "Trang-Oul's Girth", 'Cannot Be Frozen, 66 life and 25-50 mana; no +skills.', 'Troll Belt 151 Str / level 62; Trang-Oul\'s Girth requires level 47', [summoner(), d2data()], { base: 'Troll Belt', requiredStrength: 151 }),
  opt('best', 'Arachnid Mesh', '+1 all skills, 20% FCR and 5% maximum mana; the best caster belt at level 80.', 'Spiderweb Sash 50 Str / level 46; Arachnid Mesh requires level 80', [summoner(), d2data()], { base: 'Spiderweb Sash', requiredStrength: 50 }),
])

const boots = slot('boots', 'Boots', [
  opt('budget', 'Tri-resistance rare boots', 'Tri-resistance boots with life and faster hit recovery beat faster run/walk when resistances are short.', 'Heavy Boots 18 Str, Chain Boots 30 Str or Light Plated Boots 50 Str; rare item', [hell(hms(4, 30, 56)), d2data()], { base: 'Heavy Boots', requiredStrength: 18 }),
  opt('mid', 'Silkweave', '30 faster run/walk, 5 mana per kill and 10% maximum mana on Mesh Boots.', 'Mesh Boots 65 Str / level 25; Silkweave requires level 36', [summoner(), d2data()], { base: 'Mesh Boots', requiredStrength: 65 }),
  opt('mid', "Natalya's Soul", 'Faster run/walk with cold and lightning resistance on a cheap set boot.', 'Mesh Boots 65 Str / level 25; Natalya\'s Soul requires level 25', [summoner(), d2data()], { base: 'Mesh Boots', requiredStrength: 65 }),
  opt('best', 'Marrowwalk', '+1 to 2 Skeleton Mastery is a full hidden missile level per point, plus Strength, half freeze and 20 faster run/walk.', 'Boneweave Boots 118 Str / level 54; Marrowwalk requires level 66', [summoner(), d2data()], { base: 'Boneweave Boots', requiredStrength: 118 }),
  opt('best', 'Sandstorm Trek', '20 FHR, 20 faster run/walk, 10-15 Strength, 10-15 Vitality and 40-70 poison resistance.', 'Scarabshell Boots 91 Str / level 49; Sandstorm Trek requires level 64', [d2data()], { base: 'Scarabshell Boots', requiredStrength: 91 }),
])

const amulet = slot('amulet', 'Amulet', [
  opt('budget', 'Prismatic or rare resistance amulet', 'A rare or magic amulet with all resistances, life and +skills fills the slot cheaply.', 'Amulet: no Strength or Dexterity requirement; rare or magic item', [hell(hms(4, 29, 53)), leveling()]),
  opt('budget', 'The Eye of Etlich', '+1 skills, cold damage and life leech on a low-level unique amulet.', 'Amulet: no Strength or Dexterity requirement; The Eye of Etlich requires level 15', [leveling(), d2data()]),
  opt('mid', 'Rare +skills amulet', 'A rare amulet with +Necromancer or +Summoning skills, resistances and life.', 'Amulet: no Strength or Dexterity requirement; rare item', [summoner(), normal(hms(2, 2, 41))]),
  opt('best', "Mara's Kaleidoscope", '+2 all skills, 20-30 all resistances and +5 to all attributes.', 'Amulet: no Strength or Dexterity requirement; Mara\'s Kaleidoscope requires level 67', [d2data()]),
])

const rings = slot('ring', 'Rings', [
  opt('budget', 'Nagelring', 'Magic find, attack rating and small lightning resistance on a level 7 ring.', 'Ring: no Strength or Dexterity requirement; Nagelring requires level 7', [normal(hms(2, 2, 41)), d2data()]),
  opt('budget', 'Resistance or FCR rare ring', '10% FCR or dual resistances with life for cheap.', 'Ring: no Strength or Dexterity requirement; rare item', [normal(hms(2, 2, 41)), hell(hms(4, 31, 27))]),
  opt('mid', 'Manald Heal', 'Mana steal and mana regeneration on a cheap ring.', 'Ring: no Strength or Dexterity requirement; Manald Heal requires level 15', [hell(hms(4, 31, 47)), d2data()]),
  opt('best', 'The Stone of Jordan', '+1 all skills, +20 mana and +25% maximum mana.', 'Ring: no Strength or Dexterity requirement; The Stone of Jordan requires level 29', [d2data()]),
  opt('best', "Bul-Kathos' Wedding Band", '+1 all skills and life on a high-level ring.', 'Ring: no Strength or Dexterity requirement; Bul-Kathos\' Wedding Band requires level 58', [summoner(), d2data()]),
])

const charms = slot('charms', 'Charms', [
  opt('budget', 'Resistance and life small charms', 'Small charms with fire, cold, lightning and life fill the gaps to 75% before Hell.', 'Charms: no Strength or Dexterity requirement', [hell(hms(4, 31, 27)), leveling()]),
  opt('mid', '+1 Summoning skill grand charms', 'A +1 Summoning grand charm raises Raise Skeletal Mage and Skeleton Mastery together; one with 45 life is a big find.', 'Grand Charm: no Strength or Dexterity requirement', [nm(ms(38, 54)), summoner()]),
  opt('budget', "Gheed's Fortune", 'Experience, extra gold and magic find on one charm.', 'Charm: no Strength or Dexterity requirement; Gheed\'s Fortune requires level 62', [summoner(), d2data()]),
  opt('best', 'Hellfire Torch, Annihilus and sunder charms', 'Torch and Annihilus add skills, resistances and stats; Bone Break and Flame Rift break immunities for your mages too.', 'Hellfire Torch requires level 75; Annihilus requires level 70; Bone Break and Flame Rift require level 75', [normal(hms(4, 31, 16)), nm(ms(17, 43)), summoner(), d2data()]),
])

const weaponSwap = slot('weapon-swap', 'Weapon swap', [
  opt('budget', 'Staff of Teleportation', 'Teleport charges gather the pack, pull it out of trouble and set up Tele-stomping.', 'Gnarled Staff 0 Str / level 0, Long Staff 0 Str / level 0 or Battle Staff 0 Str / level 0; Teleport charges require level 24', [normal(hms(2, 31, 51)), leveling(), d2data()], { base: 'staff with Teleport charges', requiredStrength: 0 }),
  opt('mid', 'Call to Arms', 'Battle Orders and Battle Command on swap raise life and mana for you and the mages.', 'Crystal Sword 43 Str / level 0; 5 sockets; Call to Arms requires level 57', [summoner(), d2data()], { base: '5-socket Crystal Sword', runewordId: 'call-to-arms', sockets: 5, requiredStrength: 43 }),
  opt('best', 'Call to Arms plus Spirit Monarch', 'Battle Orders from Call to Arms plus +2 skills from a Spirit Monarch on swap.', 'Crystal Sword 43 Str / level 0; 5 sockets; Call to Arms requires level 57. Monarch 156 Str / level 54; 4 sockets; Spirit requires level 25', [summoner(), d2data()], { base: '5-socket Crystal Sword and 4-socket Monarch', runewordId: 'call-to-arms', sockets: 5, requiredStrength: 43 }),
])

export const PLAYER_GEAR: EndgameGearSlot[] = [weapon, offhand, helm, body, gloves, belt, boots, amulet, rings, charms, weaponSwap]
