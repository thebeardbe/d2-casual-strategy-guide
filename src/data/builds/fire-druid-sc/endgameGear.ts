import type { EndgameGearOption, EndgameGearSlot, GearSlot, GearTier, SourceRef } from '../types'
import { baseRequirement, runewordRequirement } from '../itemRequirements'
import { uniqueSetRequirement } from '../uniqueSetRequirements'
import { findRunewordById } from '../../runes/runewords'
import { SOURCE, src, ts } from './sources'

const leveling = () => src(SOURCE.maxrollLeveling)
const endgame = () => src(SOURCE.maxrollFissure)
const fireGuide = (minutes: number, seconds: number) => src(SOURCE.fireGuide, ts(minutes, seconds))
const normal = (minutes: number, seconds: number) => src(SOURCE.scNormal, ts(minutes, seconds))
const nightmare = (minutes: number, seconds: number) =>
  src(SOURCE.scNightmare, ts(minutes, seconds))
const hell = (minutes: number, seconds: number) => src(SOURCE.scHell, ts(minutes, seconds))
const rotwHell = (minutes: number, seconds: number) => src(SOURCE.rotwHell, ts(minutes, seconds))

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
  const requirement = extra?.unique
    ? uniqueSetRequirement(extra.unique, extra.itemLevel)
    : extra?.requirement
      ? { requirement: extra.requirement }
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

const weapon = slot('weapon', 'Weapon', [
  opt('budget', 'Spirit', '+2 skills, 25 to 35 FCR, 55 FHR, life and mana in the cheapest sword base.', [leveling(), normal(146, 17), nightmare(12, 37)], { base: '4-socket Crystal Sword', runewordId: 'spirit' }),
  opt('budget', 'Leaf', '+3 fire skills for two cheap runes while you level before Spirit.', [leveling(), normal(53, 38), fireGuide(7, 53)], { base: 'Short Staff', runewordId: 'leaf' }),
  opt('budget', 'Suicide Branch', '+1 skills, 50 FCR and 40 life when you have not found a Spirit sword base.', [endgame(), fireGuide(8, 17)], { base: 'Burnt Wand', requirement: 'Burnt Wand base: 25 Str; Suicide Branch requires level 33', requiredStrength: 25 }),
  opt('mid', 'Hexfire', '+3 fire skills on a Shamshir, but it needs 58 Strength and 58 Dexterity.', [endgame()], { requirement: 'Shamshir base: 58 Str / 58 Dex; Hexfire requires level 33', requiredStrength: 58, requiredDexterity: 58 }),
  opt('mid', 'Earthshaker', '+3 elemental skills on a Maul, but it needs 100 Strength and level 43.', [endgame()], { requirement: 'Maul base: 100 Str / level 43; Earthshaker requires level 43', requiredStrength: 100 }),
  opt('best', 'Heart of the Oak', '+3 skills, 40 FCR and 30 to 40 all resistances; the endgame caster weapon.', [endgame(), fireGuide(5, 1)], { base: 'Flail', runewordId: 'heart-of-the-oak' }),
  opt('best', 'Fire facet Crystal Sword', 'A 6-socket Crystal Sword with 5/5 fire facets for maximum fire damage; Rainbow Facet needs level 49.', [endgame()], { base: 'Crystal Sword', requirement: 'Crystal Sword base: 43 Str; Rainbow Facet requires level 49', requiredStrength: 43 }),
  opt('best', 'Phoenix Phase Blade', '-28% enemy fire resistance and Redemption on a Phase Blade; needs 25 Strength and 136 Dexterity at level 54.', [endgame()], { base: 'Phase Blade', requirement: 'Phase Blade base: 25 Str / 136 Dex / level 54; Phoenix requires level 65', requiredStrength: 25, requiredDexterity: 136 }),
])

const offhand = slot('offhand', 'Off-hand', [
  opt('budget', "Ancient's Pledge", '+43 cold and +48 fire, lightning and poison resistance in a cheap Kite Shield with no movement penalty.', [leveling(), normal(117, 24), fireGuide(10, 44)], { base: '3-socket Kite Shield', runewordId: 'ancients-pledge' }),
  opt('budget', 'Rhyme', 'Cannot Be Frozen, 25 all resistances and 20% block in any 2-socket shield.', [fireGuide(11, 20), endgame()], { base: '2-socket Bone Shield', runewordId: 'rhyme' }),
  opt('mid', "Moser's Blessed Circle", '25 all resistances and two sockets on a cheap shield.', [fireGuide(11, 39), endgame()], { base: 'Round Shield', requirement: 'Round Shield base: 53 Str; Moser\'s Blessed Circle requires level 31', requiredStrength: 53 }),
  opt('mid', 'Lidless Wall', '+1 skills, 20 FCR and magic find on a cheap unique shield.', [endgame(), leveling()], { unique: 'Lidless Wall' }),
  opt('mid', 'Splendor', 'Cheap +1 skills, FCR and mana in a 2-socket shield.', [leveling(), endgame()], { requirement: 'Bone Shield base: 25 Str; Splendor requires level 37', requiredStrength: 25 }),
  opt('best', 'Spirit (Monarch)', '+2 skills, FCR, life, mana and resistances; needs 156 Strength and base level 54.', [leveling(), endgame()], { base: '4-socket Monarch', runewordId: 'spirit' }),
  opt('best', 'Phoenix (Monarch)', '-28% enemy fire resistance and Redemption; needs 156 Strength and base level 54.', [endgame()], { base: '4-socket Monarch', requirement: 'Monarch base: 156 Str / level 54; Phoenix requires level 65', requiredStrength: 156 }),
  opt('best', 'Gemmed Monarch', '4 Ist runes for magic find or 4 fire facets for damage; needs 156 Strength and base level 54.', [endgame()], { base: '4-socket Monarch', requirement: 'Monarch base: 156 Str / level 54; Ist requires level 51', requiredStrength: 156 }),
  opt('best', 'Stormshield', 'Hardcore-only survival shield with 35% damage reduction and maximum resistances.', [endgame()], { unique: 'Stormshield' }),
])

const helm = slot('helm', 'Helmet', [
  opt('budget', 'Lore', '+1 skills, lightning resistance and mana per kill in a cheap 2-socket helm or +Fissure Antlers.', [leveling(), nightmare(49, 43), endgame()], { base: '2-socket helm', runewordId: 'lore' }),
  opt('budget', 'Tarnhelm', 'Cheap +1 skills and magic find helm.', [fireGuide(12, 22), endgame()], { unique: 'Tarnhelm' }),
  opt('budget', 'Peasant Crown', 'Cheap +1 skills helm before Lore.', [endgame(), leveling()], { unique: 'Peasant Crown' }),
  opt('mid', "Jalal's Mane", '+2 Druid skills, 30 all resistances, 30 FHR and mana per kill.', [leveling(), fireGuide(12, 30), hell(2, 54)], { base: 'Totemic Mask', requirement: 'Totemic Mask base: 65 Str / level 41; Jalal\'s Mane requires level 42', requiredStrength: 65 }),
  opt('mid', 'Rare +skills pelt', 'A rare pelt with +Druid skills, resistances and life. Antlers need 24 Strength and level 12.', [endgame(), leveling()], { base: 'Antlers', requirement: 'Antlers base: 24 Str / level 12; rare pelts have no fixed level requirement', requiredStrength: 24 }),
  opt('best', 'Ravenlore', '+3 elemental skills, +7 Raven, -10% enemy fire resistance and +5% fire damage.', [endgame(), fireGuide(5, 35), nightmare(9, 55)], { base: 'Sky Spirit', requirement: 'Sky Spirit base: 113 Str / level 62; Ravenlore requires level 74', requiredStrength: 113 }),
  opt('best', 'Flickering Flame', '+3 fire skills, enemy fire resistance pierce and a Resist Fire aura in a 3-socket pelt or helm.', [endgame(), nightmare(8, 11)], { base: '3-socket helm', runewordId: 'flickering-flame' }),
  opt('best', 'Harlequin Crest', '+2 skills, life, mana, damage reduction and magic find on a Shako.', [endgame(), fireGuide(7, 12)], { unique: 'Harlequin Crest' }),
  opt('best', 'Rare Dream Spirit pelt', 'Dream Spirit base needs 118 Strength and level 66. Look for +3 Elemental, +3 Fissure and +3 Grizzly with two fire facets.', [endgame()], { base: 'Dream Spirit', requirement: 'Dream Spirit base: 118 Str / level 66; rare pelt', requiredStrength: 118 }),
  opt('best', 'Crown of Ages', 'Hardcore option with damage reduction, resistances and sockets; needs 174 Strength and level 82.', [endgame()], { unique: 'Crown of Ages' }),
])

const body = slot('body', 'Body armor', [
  opt('budget', 'Stealth', 'Faster Run/Walk, FCR, FHR and mana regen for two cheap runes.', [leveling(), normal(46, 33), endgame()], { base: '2-socket body armor', runewordId: 'stealth' }),
  opt('budget', 'Smoke', 'All resistances +50 for a Lum; the cheapest resistance fix.', [endgame(), leveling(), rotwHell(0, 47)], { base: '2-socket body armor', runewordId: 'smoke' }),
  opt('mid', 'Skin of the Vipermagi', '+1 skills, FCR and resistances; a cheap upgrade from Stealth.', [endgame()], { unique: 'Skin of the Vipermagi' }),
  opt('mid', "Que-Hegan's Wisdom", '+1 skills, 20 FCR and 30 FHR on a Mage Plate at 55 Strength and level 51.', [hell(2, 22), nightmare(141, 51)], { base: 'Mage Plate', requirement: 'Mage Plate base: 55 Str / level 25; Que-Hegan\'s Wisdom requires level 51', requiredStrength: 55 }),
  opt('best', 'Enigma', 'Teleport, +2 skills, Strength per level and magic find; the biggest single upgrade.', [endgame(), fireGuide(5, 1)], { base: 'Mage Plate', runewordId: 'enigma' }),
  opt('best', "Skullder's Ire", '+1 skills and magic find; needs 97 Strength and level 42.', [endgame(), leveling()], { unique: "Skullder's Ire" }),
  opt('best', 'Chains of Honor', 'Ubers armor with +2 skills, resistances and damage reduction; needs level 63.', [endgame()], { base: 'Dusk Shroud', requirement: 'Dusk Shroud base: 77 Str / level 49; Chains of Honor requires level 63', requiredStrength: 77 }),
  opt('best', 'Topaz Dusk Shroud', 'Budget magic find armor with perfect Topazes in a 4-socket Dusk Shroud.', [endgame()], { base: '4-socket Dusk Shroud', requirement: 'Dusk Shroud base: 77 Str / level 49; perfect Topaz requires level 18', requiredStrength: 77 }),
])

const gloves = slot('gloves', 'Gloves', [
  opt('budget', 'Bloodfist', 'Cheap early gloves with +40 life and 30 FHR.', [fireGuide(13, 8), normal(147, 22), endgame()], { unique: 'Bloodfist' }),
  opt('budget', 'Rare resistance gloves', 'Rare gloves with resistances fill gaps before Magefist.', [leveling(), endgame()], { requirement: 'Heavy Gloves base: 0 Str; rare gloves have no fixed level requirement', requiredStrength: 0 }),
  opt('mid', 'Magefist', '+1 fire skills and 20 FCR; the core glove slot at 45 Strength and level 23.', [endgame(), fireGuide(12, 56), leveling()], { unique: 'Magefist' }),
  opt('mid', "Trang-Oul's Claws", '20 FCR and cold resistance; needs 58 Strength and level 45.', [endgame(), fireGuide(12, 56)], { unique: "Trang-Oul's Claws" }),
  opt('mid', 'Chance Guards', 'Magic find and gold while your resistances are covered elsewhere.', [endgame(), fireGuide(6, 54)], { unique: 'Chance Guards' }),
  opt('best', 'Rare 20 FCR gloves', 'Rare gloves with 20 FCR, resistances and life beat Magefist at high gear levels.', [endgame()], { requirement: 'Gloves: 0 Str / 0 Dex requirement for rare gloves', requiredStrength: 0 }),
])

const belt = slot('belt', 'Belt', [
  opt('budget', 'Rare Sharkskin Belt', 'Starter planner belt with 10 FCR, resistances and Strength.', [endgame()], { base: 'Sharkskin Belt', requirement: 'Sharkskin Belt base: 20 Str / level 25; rare belt', requiredStrength: 20 }),
  opt('budget', 'Goldwrap', 'Cheap magic find belt with 45 Strength requirement.', [endgame(), fireGuide(9, 50)], { unique: 'Goldwrap' }),
  opt('budget', 'String of Ears', 'Damage reduction, life leech and FHR for cheap safety.', [endgame()], { unique: 'String of Ears' }),
  opt('mid', 'Crafted caster belt', 'Crafted belt with FCR, life and resistances if Arachnid Mesh is out of reach.', [endgame(), leveling()], { requirement: 'Belt: 0 Str / 0 Dex requirement for crafted caster belts', requiredStrength: 0 }),
  opt('mid', "Verdungo's Hearty Cord", 'Vitality, FHR and damage reduction; needs 106 Strength and level 63.', [endgame()], { unique: "Verdungo's Hearty Cord" }),
  opt('mid', "Thundergod's Vigor", 'Lightning absorb and maximum lightning resistance for Souls; needs 110 Strength and level 47.', [endgame()], { base: 'War Belt', requirement: 'War Belt base: 110 Str / level 25; Thundergod\'s Vigor requires level 47', requiredStrength: 110 }),
  opt('best', 'Arachnid Mesh', '+1 skills, 20 FCR and mana; needs level 80.', [endgame()], { unique: 'Arachnid Mesh' }),
])

const boots = slot('boots', 'Boots', [
  opt('budget', 'Rare 20 FRW boots', 'Starter planner Heavy Boots with 20 Faster Run/Walk and resistances.', [endgame()], { base: 'Heavy Boots', requirement: 'Heavy Boots base: 18 Str; rare boots', requiredStrength: 18 }),
  opt('budget', "Hsarus' Iron Heel", 'Cheap Faster Run/Walk and cold resistance boots.', [endgame(), leveling()], { unique: "Hsarus' Iron Heel" }),
  opt('budget', "Sander's Riprap", 'Cheap 40 Faster Run/Walk boots with 10 Strength and Dexterity; needs level 20.', [leveling(), fireGuide(13, 25)], { base: 'Heavy Boots', requirement: 'Heavy Boots base: 18 Str; Sander\'s Riprap requires level 20', requiredStrength: 18 }),
  opt('mid', "Natalya's Soul", 'Faster Run/Walk and cold and lightning resistance; needs 65 Strength and level 25.', [endgame()], { unique: "Natalya's Soul" }),
  opt('mid', 'Rare FRW resistance boots', 'Rare boots with 30 or 40 Faster Run/Walk and resistances are a cheap Hell fix.', [leveling()], { requirement: 'Heavy Boots base: 18 Str; rare boots', requiredStrength: 18 }),
  opt('best', 'War Traveler', 'Damage, Strength, Vitality and magic find; needs 95 Strength and level 42.', [endgame(), fireGuide(13, 25)], { unique: 'War Traveler' }),
  opt('best', "Aldur's Advance", '40 Faster Run/Walk, life and fire resistance; needs 95 Strength and level 45.', [endgame(), fireGuide(13, 25)], { unique: "Aldur's Advance" }),
  opt('best', 'Sandstorm Trek', 'FHR, Strength, Vitality and maximum poison resistance; needs 91 Strength and level 64.', [endgame()], { base: 'Scarabshell Boots', requirement: 'Scarabshell Boots base: 91 Str / level 49; Sandstorm Trek requires level 64', requiredStrength: 91 }),
])

const amulet = slot('amulet', 'Amulet', [
  opt('budget', 'Rare +2 Elemental / 10 FCR amulet', 'Starter planner amulet with +2 Elemental Skills and 10 FCR.', [endgame()], { requirement: 'Amulet: 0 Str / 0 Dex requirement', requiredStrength: 0 }),
  opt('budget', 'The Eye of Etlich', 'Cheap +1 skills amulet early on; needs level 15.', [endgame(), fireGuide(9, 24)], { requirement: 'Amulet: 0 Str / 0 Dex; The Eye of Etlich requires level 15', requiredStrength: 0 }),
  opt('mid', 'Crafted caster amulet', 'Caster crafted amulet for 10 to 20 FCR, +skills and resistances.', [nightmare(22, 1), hell(2, 26)], { requirement: 'Amulet: 0 Str / 0 Dex requirement for crafted caster amulets', requiredStrength: 0 }),
  opt('mid', 'Rare +2 Druid / 10 FCR amulet', 'Rare amulet with +2 Druid skills and 10 FCR plus resistances.', [nightmare(22, 1), hell(2, 26)], { requirement: 'Amulet: 0 Str / 0 Dex requirement', requiredStrength: 0 }),
  opt('best', "Mara's Kaleidoscope", '+2 all skills and 20 to 30 all resistances; needs level 67.', [endgame(), fireGuide(5, 32)], { unique: "Mara's Kaleidoscope" }),
  opt('best', 'Rare +2 Druid / 10 FCR / 20 res amulet', 'Planner Standard amulet with +2 Druid skills, 10 FCR, 20 all resistances and 35 magic find.', [endgame()], { requirement: 'Amulet: 0 Str / 0 Dex requirement', requiredStrength: 0 }),
  opt('best', 'Gaean Amulet of the Apprentice', '+3 elemental skills and 10 FCR for maximum damage.', [endgame(), leveling()], { requirement: 'Amulet: 0 Str / 0 Dex requirement', requiredStrength: 0 }),
])

const rings = slot('ring', 'Rings', [
  opt('budget', 'Two rare 10 FCR rings', 'Starter planner rings with 10 FCR each plus resistances.', [endgame()], { requirement: 'Ring: 0 Str / 0 Dex requirement', requiredStrength: 0 }),
  opt('budget', 'Nagelring', 'Cheap magic find ring early; needs level 7.', [endgame(), fireGuide(6, 57)], { requirement: 'Ring: 0 Str / 0 Dex; Nagelring requires level 7', requiredStrength: 0 }),
  opt('budget', 'Manald Heal', 'Cheap mana and life leech ring early; needs level 15.', [endgame(), fireGuide(6, 57)], { requirement: 'Ring: 0 Str / 0 Dex; Manald Heal requires level 15', requiredStrength: 0 }),
  opt('mid', 'Stone of Jordan', '+1 skills, mana and lightning damage; needs level 29.', [endgame()], { unique: 'Stone of Jordan' }),
  opt('mid', 'Rare FCR resistance ring', 'Rare 10 FCR ring with resistances fills gaps while you hunt for SoJs.', [nightmare(22, 1), hell(2, 26)], { requirement: 'Ring: 0 Str / 0 Dex requirement', requiredStrength: 0 }),
  opt('best', 'Stone of Jordan + rare FCR ring', 'SoJ plus a rare 10 FCR, 20 Strength, resistance and 25 magic find ring is the planner Standard setup.', [endgame()], { requirement: 'Ring: 0 Str / 0 Dex requirement', requiredStrength: 0 }),
  opt('best', 'Second Stone of Jordan', 'A second SoJ adds +1 skills and mana if your FCR is already capped.', [endgame()], { unique: 'Stone of Jordan' }),
])

const charms = slot('charms', 'Charms', [
  opt('budget', 'Resist grand and small charms', 'Grand charms with resistances or FHR and small charms with resistances and life plug gaps before Hell.', [endgame(), leveling()], { requirement: 'Charm: 0 Str / 0 Dex requirement', requiredStrength: 0 }),
  opt('budget', "Gheed's Fortune", 'Magic find, gold and experience; needs level 62.', [endgame()], { unique: "Gheed's Fortune" }),
  opt('mid', 'Elemental skillers', 'Grand charms with +1 Elemental Skills and life raise every fire skill and Oak Sage.', [endgame(), leveling()], { requirement: 'Charm: 0 Str / 0 Dex requirement', requiredStrength: 0 }),
  opt('mid', 'Annihilus', '+1 skills, attributes, resistances and experience; needs level 70.', [endgame()], { unique: 'Annihilus' }),
  opt('mid', 'Druid Hellfire Torch', '+3 Druid skills and +3 attributes; needs level 75.', [endgame()], { unique: 'Hellfire Torch' }),
  opt('best', 'Six Elemental skillers of vita', 'Six +1 Elemental Skills grand charms with 45 life are the planner Standard damage charms.', [endgame()], { requirement: 'Charm: 0 Str / 0 Dex requirement', requiredStrength: 0 }),
  opt('best', '5 all resistance / 7 magic find small charms', 'Small charms with 5 all resistances and 7 magic find fill the last slots.', [endgame()], { requirement: 'Charm: 0 Str / 0 Dex requirement', requiredStrength: 0 }),
  opt('best', 'Flame Rift sunder charm', 'Sunders fire immunity and sets fire immunes to 95% fire resistance; needs level 75.', [endgame()], { requirement: 'Charm: 0 Str / 0 Dex; Flame Rift requires level 75', requiredStrength: 0 }),
])

const weaponSwap = slot('weapon-swap', 'Weapon swap', [
  opt('budget', 'Staff of Teleportation', 'Only teleport source before Enigma; shop Ormus between level 20 and 23.', [leveling(), normal(63, 13), endgame()], { base: 'Battle Staff', requirement: 'Battle Staff base: 0 Str / 0 Dex; shop staves need level 24 for Teleport charges', requiredStrength: 0 }),
  opt('budget', 'Lower Resist wand', 'Wand with Lower Resist charges for fire immunes and resistant packs; recharge with gold or a chipped gem and Ort.', [endgame(), hell(13, 28)], { requirement: 'Wand base: 0 Str / 0 Dex requirement', requiredStrength: 0 }),
  opt('mid', "Naj's Puzzler", 'Teleport charges on a staff; needs 44 Strength, 37 Dexterity and level 78.', [endgame()], { requirement: 'Elder Staff base: 44 Str / 37 Dex / level 55; Naj\'s Puzzler requires level 78', requiredStrength: 44, requiredDexterity: 37 }),
  opt('best', 'Call to Arms', 'Battle Orders and Battle Command on swap; pair with a Spirit Monarch at 156 Strength.', [endgame()], { base: 'Crystal Sword', runewordId: 'call-to-arms' }),
])

const mercWeapon = slot('merc-weapon', 'Mercenary weapon', [
  opt('budget', 'Insight', 'Meditation aura solves mana while you level; a cheap first mercenary weapon.', [leveling(), endgame()], { base: 'Partizan', runewordId: 'insight' }),
  opt('mid', 'Obedience', 'Crushing Blow and big damage for mid runes in a polearm.', [endgame(), leveling()], { base: 'Thresher', runewordId: 'obedience' }),
  opt('mid', "The Reaper's Toll", 'Decrepify slows enemies and breaks physical immunes; needs 152 Strength and 118 Dexterity.', [endgame(), fireGuide(14, 4)], { base: 'Thresher', requirement: 'Thresher base: 152 Str / 118 Dex / level 53; The Reaper\'s Toll requires level 75', requiredStrength: 152, requiredDexterity: 118 }),
  opt('best', 'Infinity', 'Conviction lowers enemy fire resistance by 85% and defense; Giant Thresher needs 188 Strength and 140 Dexterity.', [endgame()], { base: 'Giant Thresher', requirement: 'Giant Thresher base: 188 Str / 140 Dex / level 66; Infinity requires level 63', requiredStrength: 188, requiredDexterity: 140 }),
])

const mercArmor = slot('merc-armor', 'Mercenary armor', [
  opt('budget', 'Smoke', 'Cheap +50 all resistances for the mercenary.', [leveling(), endgame()], { base: '2-socket body armor', runewordId: 'smoke' }),
  opt('mid', 'Treachery', 'Fade resistances, 45 increased attack speed and survivability for the mercenary.', [endgame(), leveling()], { base: '3-socket body armor', runewordId: 'treachery' }),
  opt('mid', 'Duress', 'Crushing Blow, Open Wounds and resistances for the mercenary.', [endgame()], { base: '3-socket body armor', runewordId: 'duress' }),
  opt('best', 'Fortitude', 'Top mercenary armor with 300% enhanced damage and resistances; planner uses ethereal Sacred Armor.', [endgame()], { requirement: 'Sacred Armor base: 232 Str / level 66; Fortitude requires level 59', requiredStrength: 232 }),
])

const mercHelm = slot('merc-helm', 'Mercenary helmet', [
  opt('budget', 'Bulwark', 'Cheap survivability helm runeword with life leech and damage reduction.', [endgame(), leveling()], { base: '3-socket helm', runewordId: 'bulwark' }),
  opt('mid', 'Cure', 'Cleansing aura and poison length reduction for the mercenary.', [endgame(), leveling()], { base: '3-socket helm', runewordId: 'cure' }),
  opt('mid', "Tal Rasha's Horadric Crest", 'Life, life steal and resistances; needs 55 Strength and level 66.', [endgame()], { unique: "Tal Rasha's Horadric Crest" }),
  opt('mid', 'Vampire Gaze', 'Life and mana leech with damage reduction; needs 58 Strength and level 41.', [endgame()], { base: 'Grim Helm', requirement: 'Grim Helm base: 58 Str / level 25; Vampire Gaze requires level 41', requiredStrength: 58 }),
  opt('best', "Andariel's Visage", 'Life steal, attack speed and +2 skills; needs 102 Strength and level 83.', [endgame()], { unique: "Andariel's Visage" }),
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
