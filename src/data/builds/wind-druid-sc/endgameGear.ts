import type { EndgameGearOption, EndgameGearSlot, GearSlot, GearTier, SourceRef } from '../types'
import { baseRequirement, runewordRequirement } from '../itemRequirements'
import { uniqueSetRequirement } from '../uniqueSetRequirements'
import { findRunewordById } from '../../runes/runewords'
import { SOURCE, src, ts } from './sources'

const leveling = () => src(SOURCE.maxrollLeveling)
const endgame = () => src(SOURCE.maxrollWind)
const windGuide = (minutes: number, seconds: number) => src(SOURCE.windGuide, ts(minutes, seconds))
const normal = (minutes: number, seconds: number) => src(SOURCE.normal, ts(minutes, seconds))
const hell = (minutes: number, seconds: number) => src(SOURCE.hell, ts(minutes, seconds))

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
    itemLevel?: number
    requiredStrength?: number
    requiredDexterity?: number
  },
): EndgameGearOption {
  const sockets =
    extra?.sockets ?? (extra?.runewordId ? findRunewordById(extra.runewordId)?.sockets : undefined)
  const requirement = extra?.unique
    ? uniqueSetRequirement(extra.unique, extra.itemLevel)
    : extra?.requirement
      ? { requirement: extra.requirement }
      : extra?.runewordId
        ? runewordRequirement(extra.base, extra.runewordId, sockets)
        : extra?.base
          ? baseRequirement(extra.base, sockets, extra.itemLevel !== undefined ? { levelOverride: extra.itemLevel } : {})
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

const polearmRequirement =
  'Polearm bases: Colossus Voulge 210 Str / 55 Dex, Thresher 152 Str / 118 Dex, Cryptic Axe 165 Str / 103 Dex, Ogre Axe 195 Str / 75 Dex'

const weapon = slot('weapon', 'Weapon', [
  opt('budget', 'Spirit', '+2 skills, 25 to 35 FCR, FHR, life and mana in the cheapest sword base.', [leveling(), normal(106, 52), windGuide(8, 51)], { base: '4-socket Crystal Sword', runewordId: 'spirit' }),
  opt('budget', 'Suicide Branch', 'Cheap +1 skills and FCR wand when you have not found a Spirit sword base.', [endgame(), leveling()], { base: 'Burnt Wand', requirement: 'Burnt Wand base: 25 Str; Suicide Branch requires level 33', requiredStrength: 25 }),
  opt('mid', 'Wizardspike', 'FCR and all resistances, but it needs 75 Dexterity and level 61.', [endgame(), windGuide(4, 19)], { unique: 'Wizardspike' }),
  opt('mid', 'Spectral Shard', 'Cheap FCR and mana wand alternative; a Blade needs 51 Dexterity.', [endgame(), leveling()], { requirement: 'Blade base: 35 Str / 51 Dex; Spectral Shard requires level 25', requiredStrength: 35, requiredDexterity: 51 }),
  opt('best', 'Heart of the Oak', '+3 skills, 40 FCR and 30 to 40 all resistances; the endgame caster weapon.', [endgame(), windGuide(4, 49)], { base: 'Flail', runewordId: 'heart-of-the-oak' }),
])

const offhand = slot('offhand', 'Off-hand', [
  opt('budget', "Ancient's Pledge", '+43 cold and +48 fire, lightning and poison resistance in a cheap Kite Shield with no movement penalty.', [leveling(), windGuide(10, 44)], { base: '3-socket Kite Shield', runewordId: 'ancients-pledge' }),
  opt('budget', 'Rhyme', 'Cannot Be Frozen and 25 all resistances in any 2-socket shield.', [windGuide(11, 7), endgame()], { base: '2-socket Bone Shield', runewordId: 'rhyme' }),
  opt('mid', "Moser's Blessed Circle", 'Cheap all-resistance and block shield before you can wear a Spirit Monarch.', [endgame()], { base: 'Round Shield', requirement: 'Round Shield base: 53 Str; Moser\'s Blessed Circle requires level 31', requiredStrength: 53 }),
  opt('mid', 'Lidless Wall', '+1 skills, FCR and mana on a cheap unique shield.', [endgame(), leveling()], { unique: 'Lidless Wall' }),
  opt('mid', 'Splendor', 'Cheap +1 skills, FCR and mana in a 2-socket shield.', [leveling(), endgame()], { requirement: '2-socket shield base: Bone Shield 25 Str, Grim Shield 58 Str; Splendor requires level 37' }),
  opt('best', 'Spirit (Monarch)', '+2 skills, FCR, life, mana and resistances; needs 156 Strength and base level 54.', [leveling(), normal(95, 54), endgame()], { base: '4-socket Monarch', runewordId: 'spirit', requirement: 'Monarch base: 156 Str / level 54; Spirit requires level 25', requiredStrength: 156 }),
])

const helm = slot('helm', 'Helmet', [
  opt('budget', 'Lore', '+1 skills, lightning resistance and mana per kill on a cheap 2-socket helm or pelt.', [leveling(), windGuide(11, 59)], { base: '2-socket helm', runewordId: 'lore' }),
  opt('budget', 'Peasant Crown', 'Cheap +1 skills helm before Lore.', [endgame(), leveling()], { unique: 'Peasant Crown' }),
  opt('budget', 'Tarnhelm', 'Cheap +1 skills and magic find helm.', [endgame()], { unique: 'Tarnhelm' }),
  opt('mid', 'Rockstopper', 'Damage reduction and resistances on a cheap defensive helm.', [endgame()], { unique: 'Rockstopper' }),
  opt('best', 'Harlequin Crest', '+2 skills, life, mana, damage reduction and magic find on a Shako.', [endgame(), windGuide(5, 27)], { unique: 'Harlequin Crest' }),
  opt('best', "Jalal's Mane", '+2 Druid skills, 30 all resistances, 30 FHR and mana per kill.', [leveling(), windGuide(12, 19)], { base: 'Totemic Mask', requirement: 'Totemic Mask base: 65 Str; Jalal\'s Mane requires level 42', requiredStrength: 65 }),
  opt('best', "Nightwing's Veil", 'Cold damage boost for Hurricane, but it needs 192 Strength and level 67.', [endgame()], { base: 'Spired Helm', requirement: 'Spired Helm base: 192 Str; Nightwing\'s Veil requires level 67', requiredStrength: 192 }),
  opt('best', 'Crown of Ages', 'Top defensive helm with damage reduction, resistances and sockets; needs 174 Strength and level 82.', [endgame()], { unique: 'Crown of Ages' }),
])

const body = slot('body', 'Body armor', [
  opt('budget', 'Stealth', 'Faster Run/Walk, FCR, FHR and mana regen for two cheap runes.', [leveling(), normal(28, 15)], { base: '2-socket body armor', runewordId: 'stealth' }),
  opt('budget', 'Smoke', 'All resistances +50 for a Lum; the cheapest resistance fix.', [leveling(), endgame()], { base: '2-socket body armor', runewordId: 'smoke' }),
  opt('mid', 'Skin of the Vipermagi', '+1 skills, FCR and resistances; a cheap upgrade from Stealth.', [endgame()], { unique: 'Skin of the Vipermagi' }),
  opt('mid', "Skullder's Ire", '+1 skills and magic find; needs 97 Strength and level 42.', [endgame(), leveling()], { unique: "Skullder's Ire" }),
  opt('best', 'Enigma', 'Teleport, +2 skills, Strength per level and magic find; the biggest single upgrade.', [endgame(), windGuide(6, 19)], { base: 'Mage Plate', runewordId: 'enigma' }),
  opt('best', 'Rain', 'Cheaper 3-socket armor option from the guide gear list.', [endgame(), leveling()], { requirement: '3-socket armor base: Mage Plate 55 Str, Dusk Shroud 77 Str; Rain requires level 49' }),
  opt('best', 'Silks of the Victor', 'Cheap +1 skills unique armor, though heavy at 100 Strength.', [endgame()], { base: 'Ancient Armor', requirement: 'Ancient Armor base: 100 Str; Silks of the Victor requires level 28', requiredStrength: 100 }),
])

const gloves = slot('gloves', 'Gloves', [
  opt('budget', 'Bloodfist', 'Cheap early glove with life and FHR.', [endgame(), leveling()], { unique: 'Bloodfist' }),
  opt('mid', 'Magefist', '20 FCR makes this the core glove slot; needs 45 Strength and level 23.', [endgame(), windGuide(12, 46)], { unique: 'Magefist' }),
  opt('mid', 'Chance Guards', 'Magic find and gold while your resistances are covered elsewhere.', [endgame(), windGuide(7, 53)], { unique: 'Chance Guards' }),
  opt('best', "Trang-Oul's Claws", '20 FCR and cold resistance; needs 58 Strength and level 45.', [endgame(), windGuide(12, 46)], { unique: "Trang-Oul's Claws" }),
])

const belt = slot('belt', 'Belt', [
  opt('budget', 'Goldwrap', 'Cheap magic find belt with 45 Strength requirement.', [endgame(), windGuide(7, 53)], { unique: 'Goldwrap' }),
  opt('budget', 'String of Ears', 'Damage reduction, life leech and FHR for cheap safety.', [endgame()], { unique: 'String of Ears' }),
  opt('mid', "Verdungo's Hearty Cord", 'Vitality, FHR and damage reduction; needs 106 Strength and level 63.', [endgame()], { unique: "Verdungo's Hearty Cord" }),
  opt('mid', "Thundergod's Vigor", 'Lightning absorb and maximum lightning resistance for Souls; needs 110 Strength and level 47.', [endgame()], { base: 'War Belt', requirement: 'War Belt base: 110 Str; Thundergod\'s Vigor requires level 47', requiredStrength: 110 }),
  opt('best', 'Arachnid Mesh', '+1 skills, 20 FCR and mana; needs level 80.', [endgame(), windGuide(5, 12)], { unique: 'Arachnid Mesh' }),
  opt('best', 'Crafted caster belt', 'Crafted caster belt for FCR, life and resistances if Arachnid Mesh is out of reach.', [endgame(), leveling()], { requirement: 'Crafted caster belt: no Strength or Dexterity requirement.' }),
])

const boots = slot('boots', 'Boots', [
  opt('budget', "Hsarus' Iron Heel", 'Cheap Faster Run/Walk and cold resistance boots.', [endgame(), hell(0, 19)], { unique: "Hsarus' Iron Heel" }),
  opt('budget', "Natalya's Soul", 'Faster Run/Walk and cold and lightning resistance; needs 65 Strength and level 25.', [endgame()], { unique: "Natalya's Soul" }),
  opt('mid', 'Waterwalk', 'Life, Faster Run/Walk, fire resistance and cold absorb; needs 47 Strength and level 32.', [endgame()], { unique: 'Waterwalk' }),
  opt('mid', "Aldur's Advance", 'Life, Faster Run/Walk and fire resistance; needs 95 Strength and level 45.', [endgame()], { unique: "Aldur's Advance" }),
  opt('best', 'Sandstorm Trek', 'FHR, Strength, Vitality and maximum poison resistance; needs 91 Strength and level 64.', [endgame(), windGuide(6, 42)], { base: 'Scarabshell Boots', requirement: 'Scarabshell Boots base: 91 Str; Sandstorm Trek requires level 64', requiredStrength: 91 }),
  opt('best', 'War Traveler', 'Damage, Strength, Vitality and magic find; needs 95 Strength and level 42.', [endgame(), windGuide(7, 53)], { unique: 'War Traveler' }),
])

const amulet = slot('amulet', 'Amulet', [
  opt('budget', 'The Eye of Etlich', 'Cheap +1 skills amulet early on.', [endgame()], { requirement: 'No Strength or Dexterity requirement; The Eye of Etlich requires level 15' }),
  opt('budget', 'Rare +Druid skills amulet', 'A rare +Druid skills amulet with resistances or FCR.', [endgame(), leveling()], { requirement: 'Rare amulet: no Strength or Dexterity requirement.' }),
  opt('mid', 'Crafted caster amulet', 'Caster crafted amulet for FCR and +skills; a 19 FCR roll reaches the 163 FCR setup.', [endgame(), windGuide(7, 23)], { requirement: 'Crafted caster amulet: no Strength or Dexterity requirement.' }),
  opt('best', "Mara's Kaleidoscope", '+2 skills and 20 to 30 all resistances; needs level 67.', [endgame()], { unique: "Mara's Kaleidoscope" }),
  opt('best', 'Gaean amulet', '+3 Druid elemental skills amulet for maximum damage.', [endgame(), leveling()], { requirement: 'Magic amulet: no Strength or Dexterity requirement.' }),
])

const rings = slot('ring', 'Rings', [
  opt('budget', 'Nagelring', 'Cheap magic find ring early.', [windGuide(7, 53)], { requirement: 'Ring: no Strength or Dexterity requirement; Nagelring requires level 7' }),
  opt('budget', 'Resist rings', 'Fill fire, lightning or cold resistance gaps on any ring.', [leveling(), endgame()], { requirement: 'Ring: no Strength or Dexterity requirement.' }),
  opt('mid', 'Stone of Jordan', '+1 skills, mana and lightning damage; needs level 29.', [endgame()], { unique: 'Stone of Jordan' }),
  opt('mid', "Bul-Kathos' Wedding Band", '+1 skills, life and life steal; needs level 58.', [endgame()], { unique: "Bul-Kathos' Wedding Band" }),
  opt('best', 'Second Stone of Jordan or FCR ring', 'A second SoJ raises skills and mana, or a rare FCR ring fills the 163 FCR target.', [endgame(), windGuide(7, 23)], { requirement: 'Ring: no Strength or Dexterity requirement.' }),
])

const charms = slot('charms', 'Charms', [
  opt('budget', 'Resist small charms', 'Small charms with resistances and life plug gaps before Hell.', [endgame(), leveling()], { requirement: 'Charm: no Strength or Dexterity requirement.' }),
  opt('budget', "Gheed's Fortune", 'Magic find, gold and experience; needs level 62.', [endgame()], { unique: "Gheed's Fortune" }),
  opt('mid', 'Annihilus', '+1 skills, attributes, resistances and experience; needs level 70.', [endgame()], { unique: 'Annihilus' }),
  opt('mid', 'Druid Hellfire Torch', '+3 Druid skills and +3 attributes; needs level 75.', [endgame()], { unique: 'Hellfire Torch' }),
  opt('best', 'Bone Break', 'Sunders physical immunity so Tornado and mercenary Decrepify can finish physical immunes.', [endgame()], { requirement: 'Charm: no Strength or Dexterity requirement; Bone Break requires level 75' }),
  opt('best', 'Cold Rupture', 'Sunders cold immunity for Hurricane if you want it; physical Tornado does not need it.', [endgame()], { requirement: 'Charm: no Strength or Dexterity requirement; Cold Rupture requires level 75' }),
])

const weaponSwap = slot('weapon-swap', 'Weapon swap', [
  opt('budget', 'Staff of Teleportation', 'Only teleport source before Enigma; shop Ormus between level 20 and 23.', [leveling(), normal(63, 13)], { base: 'staff with Teleport charges' }),
  opt('mid', 'Harmony', 'Vigor aura on swap for Faster Run/Walk and mana.', [endgame()], { requirement: 'Harmony requires level 39; missile weapon base Strength and Dexterity vary.' }),
  opt('best', 'Call to Arms', 'Battle Orders and Battle Command on swap; pair it with a Spirit Monarch off-hand at 156 Strength and base level 54.', [endgame(), windGuide(4, 19)], { base: 'Flail', runewordId: 'call-to-arms' }),
])

const mercWeapon = slot('merc-weapon', 'Mercenary weapon', [
  opt('budget', 'Insight', 'Meditation aura solves mana while you level; a cheap first mercenary weapon.', [leveling(), endgame()], { requirement: `${polearmRequirement}; Insight requires level 27` }),
  opt('mid', 'Obedience', 'Crushing Blow and big damage for mid runes.', [endgame(), leveling()], { requirement: `${polearmRequirement}; Obedience requires level 41` }),
  opt('best', "The Reaper's Toll", 'Decrepify applies -50% enemy physical resistance and breaks most physical immunities.', [endgame(), windGuide(15, 13)], { base: 'Thresher', requirement: 'Thresher base: 152 Str / 118 Dex; The Reaper\'s Toll requires level 75', requiredStrength: 152, requiredDexterity: 118 }),
])

const mercArmor = slot('merc-armor', 'Mercenary armor', [
  opt('budget', 'Smoke', 'Cheap +50 all resistances for the mercenary.', [leveling(), endgame()], { base: '2-socket body armor', runewordId: 'smoke' }),
  opt('mid', 'Treachery', 'Fade resistances, IAS and survivability for the mercenary.', [endgame(), leveling()], { base: '3-socket body armor', runewordId: 'treachery' }),
  opt('mid', 'Duress', 'Crushing Blow, Open Wounds and resistances for the mercenary.', [endgame()], { base: '3-socket body armor', runewordId: 'duress' }),
  opt('best', 'Fortitude', 'Top mercenary armor with 300% enhanced damage and resistances.', [endgame()], { base: '4-socket body armor', runewordId: 'fortitude' }),
])

const mercHelm = slot('merc-helm', 'Mercenary helmet', [
  opt('budget', 'Bulwark', 'Cheap survivability helm runeword for the mercenary.', [endgame(), leveling()], { base: '3-socket helm', runewordId: 'bulwark' }),
  opt('mid', "Tal Rasha's Horadric Crest", 'Life, life steal and resistances; needs 55 Strength and level 66.', [endgame()], { unique: "Tal Rasha's Horadric Crest" }),
  opt('mid', 'Crown of Thieves', 'Life leech and fire resistance on a cheap helm; needs 103 Strength and level 49.', [endgame()], { base: 'Grand Crown', requirement: 'Grand Crown base: 103 Str; Crown of Thieves requires level 49', requiredStrength: 103 }),
  opt('mid', 'Vampire Gaze', 'Life and mana leech with damage reduction; needs 58 Strength and level 41.', [endgame()], { base: 'Grim Helm', requirement: 'Grim Helm base: 58 Str; Vampire Gaze requires level 41', requiredStrength: 58 }),
  opt('best', "Andariel's Visage", 'Life steal, attack speed and +2 skills; needs 102 Strength and level 83.', [endgame()], { unique: "Andariel's Visage" }),
  opt('best', "Guillaume's Face", 'Crushing Blow and Deadly Strike; pair with Treachery to reach the 75% IAS breakpoint.', [endgame()], { base: 'Winged Helm', requirement: 'Winged Helm base: 115 Str; Guillaume\'s Face requires level 34', requiredStrength: 115 }),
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
