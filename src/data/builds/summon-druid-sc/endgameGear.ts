import type {
  EndgameGearOption,
  EndgameGearSlot,
  GearSlot,
  GearTier,
  SourceRef,
} from '../types'
import { SOURCE, src, ts } from './sources'
import { baseRequirement, runewordRequirement } from '../itemRequirements'
import { uniqueSetRequirement } from '../uniqueSetRequirements'

const endgame = () => src(SOURCE.mrSummon)
const leveling = () => src(SOURCE.mrLeveling)
const guide = (minutes: number, seconds: number) => src(SOURCE.mlGuide, ts(minutes, seconds))
const normal = (minutes: number, seconds: number) => src(SOURCE.mlNormal, ts(minutes, seconds))
const nightmare = (minutes: number, seconds: number) => src(SOURCE.mlNightmare, ts(minutes, seconds))
const hell = (minutes: number, seconds: number) => src(SOURCE.mlHell, ts(minutes, seconds))
const runeLevels = () => src(SOURCE.runeLevels)
const d2data = () => src(SOURCE.d2data)

interface OptExtra {
  base?: string
  runewordId?: string
  sockets?: number
  unique?: string | string[]
  itemLevel?: number
  requirement?: string
  requiredStrength?: number
  requiredDexterity?: number
}

function opt(
  tier: GearTier,
  item: string,
  why: string,
  sources: SourceRef[],
  extra?: OptExtra,
): EndgameGearOption {
  let req: { requirement: string; requiredStrength?: number; requiredDexterity?: number }
  if (extra?.requirement) {
    req = {
      requirement: extra.requirement,
      ...(extra.requiredStrength !== undefined ? { requiredStrength: extra.requiredStrength } : {}),
      ...(extra.requiredDexterity !== undefined ? { requiredDexterity: extra.requiredDexterity } : {}),
    }
  } else if (extra?.unique) {
    req = uniqueSetRequirement(extra.unique, extra.itemLevel)
  } else if (extra?.runewordId) {
    req = runewordRequirement(extra.base, extra.runewordId, extra.sockets)
  } else if (extra?.base) {
    req = baseRequirement(
      extra.base,
      extra.sockets,
      extra.itemLevel !== undefined ? { levelOverride: extra.itemLevel } : {},
    )
  } else {
    req = { requirement: 'No Strength or Dexterity requirement.' }
  }
  return {
    tier,
    item,
    ...(extra?.base ? { base: extra.base } : {}),
    ...(extra?.runewordId ? { runewordId: extra.runewordId } : {}),
    ...(extra?.sockets !== undefined ? { sockets: extra.sockets } : {}),
    why,
    requirement: req.requirement,
    ...(req.requiredStrength !== undefined ? { requiredStrength: req.requiredStrength } : {}),
    ...(req.requiredDexterity !== undefined ? { requiredDexterity: req.requiredDexterity } : {}),
    sources,
  }
}

function slot(slotId: GearSlot, label: string, options: EndgameGearOption[]): EndgameGearSlot {
  return { slot: slotId, label, options }
}

const noReq = 'No Strength or Dexterity requirement.'
const craftedReq = 'Crafted item: no Strength or Dexterity requirement.'

const weapon = slot('weapon', 'Weapon', [
  opt('budget', 'Spirit', 'Cheap baseline with +2 skills, mana, resistances and FCR; Crystal needs 43 Str, Broad 48 and Long 55 Str / 39 Dex, and Long is fastest at extra stat cost.', [endgame(), leveling(), hell(5, 56), d2data()], { base: '4-socket Crystal Sword', runewordId: 'spirit', sockets: 4 }),
  opt('budget', 'Suicide Branch', 'Cheap +1 skills wand with 50% FCR and maximum mana; a Burnt Wand needs 25 Strength.', [endgame(), d2data()], { base: 'Burnt Wand', requirement: 'Burnt Wand base: 25 Str / level 19; Suicide Branch requires level 33', requiredStrength: 25 }),
  opt('budget', "Aldur's Rhythm", 'Budget +skills option on the Maxroll weapon list; Jagged Star needs 74 Strength.', [endgame(), d2data()], { base: 'Jagged Star', requirement: "Jagged Star base: 74 Str / level 25; Aldur's Rhythm requires level 42", requiredStrength: 74 }),
  opt('budget', 'Gull', 'Magic find and gold on a cheap dagger while the pets do the damage.', [endgame(), d2data()], { base: 'Dagger', requirement: 'Dagger base: no Strength or Dexterity requirement; Gull requires level 4', requiredStrength: 0, requiredDexterity: 0 }),
  opt('mid', 'Heart of the Oak', '+3 all skills, 40% FCR and resistances on a Flail; the Flail needs 35 Dexterity, which is 15 points over base.', [endgame(), leveling(), d2data()], { base: 'Flail', runewordId: 'heart-of-the-oak', sockets: 4 }),
  opt('mid', 'Wizardspike', 'FCR, all resistances and mana on a cheap wand; also pairs with Spirit Monarch for the 163% FCR swap and needs 75 Dexterity.', [endgame(), d2data()], { unique: 'Wizardspike' }),
  opt('best', 'Beast', 'Level 9 Fanaticism aura for the pets and the top damage weapon; a War Scepter needs 55 Str, while a Berserker Axe needs 138 Str / 59 Dex at base level 64.', [endgame(), guide(7, 32), runeLevels(), d2data()], { base: 'War Scepter', requirement: 'War Scepter base: 55 Str / level 0; Berserker Axe 138 Str / 59 Dex / level 64; Beast requires level 63', requiredStrength: 55 }),
  opt('best', 'Gemmed Crystal Sword (6x Ist)', 'High magic find weapon option; a Crystal Sword needs 43 Strength and 6 sockets for 6 Ist runes.', [endgame(), d2data()], { base: 'Crystal Sword', requirement: 'Crystal Sword base: 43 Str / level 0; 6 sockets for 6 Ist runes', requiredStrength: 43 }),
  opt('best', 'Blade of Ali Baba', 'Magic find weapon option on a Tulwar; 70 Strength and 42 Dexterity.', [endgame(), d2data()], { base: 'Tulwar', requirement: 'Tulwar base: 70 Str / 42 Dex / level 25; Blade of Ali Baba requires level 35', requiredStrength: 70, requiredDexterity: 42 }),
])

const offhand = slot('offhand', 'Shield', [
  opt('budget', "Ancient's Pledge", '43 to 48 all resistances in a Kite Shield with no movement penalty; a Large Shield (34 Str) is the lower Strength base.', [leveling(), normal(102, 10), d2data()], { base: '3-socket Kite Shield', runewordId: 'ancients-pledge', sockets: 3 }),
  opt('budget', 'Rhyme', 'Cannot Be Frozen, 25 all resistances and magic find in a cheap shield; optional because Softcore has no block target.', [endgame(), runeLevels(), d2data()], { base: '2-socket Bone Shield', runewordId: 'rhyme', sockets: 2 }),
  opt('budget', 'Splendor', '+1 skills and FCR on a cheap 2-socket shield before Spirit Monarch.', [endgame(), runeLevels(), d2data()], { base: '2-socket Bone Shield', requirement: '2-socket shield base: Bone Shield 25 Str, Grim Shield 58 Str / level 25, Heater 77 Str / level 43; Splendor requires level 37' }),
  opt('mid', 'Sanctuary', 'Resistances and Cannot Be Frozen on a 3-socket Monarch; the 156 Strength cost is the same as Spirit.', [endgame(), runeLevels(), d2data()], { base: '3-socket Monarch', requirement: '3-socket Monarch base: 156 Str / level 54; Sanctuary requires level 49', requiredStrength: 156 }),
  opt('best', 'Spirit Monarch', '+2 skills, FCR, mana and resistances; the Standard off-hand, and the Monarch base needs 156 Strength at level 54.', [endgame(), leveling(), d2data()], { base: '4-socket Monarch', runewordId: 'spirit', sockets: 4, requirement: 'Monarch base: 156 Str / level 54; Spirit runes require level 25', requiredStrength: 156 }),
  opt('best', 'Stormshield', '35% damage reduction and 60 cold resistance for Hardcore and Ubers; 156 Strength and level 73.', [endgame(), d2data()], { unique: 'Stormshield' }),
])

const weaponSwap = slot('weapon-swap', 'Weapon swap', [
  opt('budget', 'Staff of Teleportation', 'Teleport charges for escape and repositioning before Enigma; shop Ormus at level 20-23 and repair with an Ort rune and chipped gem.', [leveling(), normal(67, 51), d2data()], { base: 'staff with Teleport charges' }),
  opt('mid', "Naj's Puzzler", 'Teleport charges and +skills on a staff before Enigma; Elder Staff needs 44 Strength and 37 Dexterity and the item requires level 78.', [endgame(), d2data()], { base: 'Elder Staff', requirement: "Elder Staff base: 44 Str / 37 Dex; Naj's Puzzler requires level 78", requiredStrength: 44, requiredDexterity: 37 }),
  opt('best', 'Call to Arms', 'Battle Command and Battle Orders on swap for more life and skills; a Flail needs 41 Str / 35 Dex and the runeword needs level 57.', [endgame(), guide(17, 14), runeLevels(), d2data()], { base: 'Flail', runewordId: 'call-to-arms', sockets: 5 }),
  opt('best', 'Wizardspike', 'Paired with Spirit Monarch for the 163% FCR weapon swap when Barbarian Battle Orders are available; needs 75 Dexterity.', [endgame(), d2data()], { unique: 'Wizardspike' }),
])

const helm = slot('helm', 'Helmet', [
  opt('budget', 'Lore', '+1 all skills and lightning resistance on a cheap 2-socket Cap or helm.', [leveling(), normal(120, 9), d2data()], { base: '2-socket helm', runewordId: 'lore', sockets: 2 }),
  opt('budget', 'Tarnhelm or Peasant Crown', 'Cheap +skills and mana or magic find while you wait for Lore or a pelt.', [endgame(), d2data()], { unique: ['Tarnhelm', 'Peasant Crown'] }),
  opt('budget', 'Gemmed Wolf Head (3x Perfect Topaz)', 'Magic find budget helm with 3 Perfect Topazes; a Wolf Head needs 16 Strength at level 3.', [endgame(), d2data()], { base: 'Wolf Head', requirement: 'Wolf Head base: 16 Str / level 3; 3 sockets for 3 Perfect Topazes', requiredStrength: 16 }),
  opt('mid', "Jalal's Mane", '+2 Druid skills, 30% FHR and 30 all resistances on a Totemic Mask that needs 65 Strength.', [endgame(), leveling(), d2data()], { base: 'Totemic Mask', requirement: "Totemic Mask base: 65 Str / level 41; Jalal's Mane requires level 42", requiredStrength: 65 }),
  opt('mid', "Aldur's Stony Gaze", 'Druid pelt option on the Maxroll list; a Hunter\'s Guise needs 56 Strength at level 36.', [endgame(), d2data()], { base: "Hunter's Guise", requirement: "Hunter's Guise base: 56 Str / level 29; Aldur's Stony Gaze requires level 36", requiredStrength: 56 }),
  opt('mid', 'Magic or rare pelt with +summoning skills', 'Look for +Summoning skills, +Grizzly, +Dire Wolf, +Raven or +Heart of Wolverine on any pelt base.', [endgame(), d2data()], { requirement: 'Druid pelt base varies: Wolf Head 16, Hawk Helm 20, Antlers 24, Hunter\'s Guise 56, Totemic Mask 65, Sky Spirit 113 and Dream Spirit 118 Str' }),
  opt('best', 'Metamorphosis', 'RotW helm with Mark of the Bear and Mark of the Wolf plus shapeshifting skills; needs level 67.', [endgame(), runeLevels(), d2data()], { base: '3-socket helm', runewordId: 'metamorphosis', sockets: 3 }),
  opt('best', 'Harlequin Crest', '+2 all skills, 50% magic find and damage reduction; Shako needs 50 Strength and the item requires level 62.', [endgame(), d2data()], { unique: 'Harlequin Crest' }),
  opt('best', 'Ravenlore', '+3 elemental skills, +7 Raven and all resistances on a Sky Spirit; 113 Strength and level 74.', [endgame(), d2data()], { base: 'Sky Spirit', requirement: 'Sky Spirit base: 113 Str / level 62; Ravenlore requires level 74', requiredStrength: 113 }),
  opt('best', 'Crown of Ages', '+1 skills, damage reduction, resistances and sockets on a Corona; 174 Strength and level 82, above the level 75 target.', [endgame(), d2data()], { unique: 'Crown of Ages' }),
  opt('best', 'Veil of Steel', 'High Strength helm option on the Maxroll list; a Spired Helm needs 192 Strength and the item requires level 73.', [endgame(), d2data()], { unique: 'Veil of Steel' }),
])

const body = slot('body', 'Body armor', [
  opt('budget', 'Stealth', 'Faster run/walk, FCR and FHR for two cheap runes; weak by Hell but fine until an upgrade drops.', [leveling(), hell(5, 56), d2data()], { base: '2-socket body armor', runewordId: 'stealth', sockets: 2 }),
  opt('budget', 'Silks of the Victor', 'Budget armor option from Maxroll\'s list; an Ancient Armor needs 100 Strength and the item requires level 28.', [endgame(), d2data()], { base: 'Ancient Armor', requirement: 'Ancient Armor base: 100 Str / level 0; Silks of the Victor requires level 28', requiredStrength: 100 }),
  opt('budget', 'Gemmed Dusk Shroud (4x Perfect Topaz)', 'Magic find budget armor; a Dusk Shroud needs 77 Strength at level 49 and 4 sockets.', [endgame(), d2data()], { base: 'Dusk Shroud', requirement: 'Dusk Shroud base: 77 Str / level 49; 4 sockets for 4 Perfect Topazes', requiredStrength: 77 }),
  opt('mid', 'Rain', '+2 Druid skills on a cheap 3-socket armor; the Nightmare video calls Rain one of the few armors worth making.', [endgame(), nightmare(62, 20), runeLevels(), d2data()], { base: '3-socket body armor', requirement: '3-socket body armor base: Breast Plate 30, Ring Mail 36, Light Plate 41, Mage Plate 55 Str; Rain requires level 49' }),
  opt('mid', 'Skin of the Vipermagi', '+1 skills, resistances and FCR on a cheap armor upgrade from Stealth.', [endgame(), d2data()], { unique: 'Skin of the Vipermagi' }),
  opt('mid', 'Treachery', 'Mercenary IAS and Fade; on you it is mainly a Fade pre-buff before Ubers.', [endgame(), d2data()], { base: '3-socket body armor', runewordId: 'treachery', sockets: 3 }),
  opt('mid', 'Wealth', 'Magic find armor option on a 3-socket body armor; Breast Plate is the lowest Strength base at 30.', [endgame(), runeLevels(), d2data()], { base: '3-socket body armor', requirement: '3-socket body armor base: Breast Plate 30, Ring Mail 36, Light Plate 41, Mage Plate 55 Str; Wealth requires level 43' }),
  opt('mid', "Skullder's Ire", '+1 skills and magic find; a Russet Armor needs 97 Strength and the item requires level 42.', [endgame(), d2data()], { unique: "Skullder's Ire" }),
  opt('best', 'Enigma', 'Teleport, +2 skills, Strength and faster run/walk; a Mage Plate needs 55 Strength and the runeword needs level 65.', [endgame(), runeLevels(), d2data()], { base: 'Mage Plate', runewordId: 'enigma', sockets: 3 }),
  opt('best', "Arkaine's Valor", '+2 skills on a Balrog Skin; 165 Strength and level 85, above the level 75 target.', [endgame(), d2data()], { base: 'Balrog Skin', requirement: "Balrog Skin base: 165 Str / level 57; Arkaine's Valor requires level 85", requiredStrength: 165 }),
  opt('best', "Aldur's Deception", '+2 Druid skills on a Shadow Plate, but 230 Strength and level 76 put it above the level 75 target.', [endgame(), d2data()], { base: 'Shadow Plate', requirement: "Shadow Plate base: 230 Str / level 64; Aldur's Deception requires level 76", requiredStrength: 230 }),
])

const gloves = slot('gloves', 'Gloves', [
  opt('budget', 'Chance Guards', 'Magic find and gold on cheap Chain Gloves that need 25 Strength.', [endgame(), d2data()], { unique: 'Chance Guards' }),
  opt('budget', 'Magic or rare gloves with life and resists', 'Vendor gloves with life, resistances and FCR are cheap upgrades; Nightmare vendors are a good source.', [endgame(), leveling(), nightmare(59, 56)], { requirement: noReq }),
  opt('mid', 'Magefist', '20% FCR and mana regen; the +1 fire skills is minor here. Light Gauntlets need 45 Strength.', [endgame(), d2data()], { unique: 'Magefist' }),
  opt('mid', 'Rare gloves', 'Look for 20% FCR with life, resistances and Strength. No fixed base requirement.', [endgame()], { requirement: noReq }),
  opt('best', "Trang-Oul's Claws", '20% FCR and +25% poison skill damage; the FCR is the useful line here and Heavy Bracers need 58 Strength.', [endgame(), d2data()], { unique: "Trang-Oul's Claws" }),
  opt('best', 'Rare 20% FCR gloves', 'Endgame rare gloves with 20% FCR plus life, resistances and attributes. No fixed base requirement.', [endgame()], { requirement: noReq }),
])

const belt = slot('belt', 'Belt', [
  opt('budget', 'Magic belt with life', 'Vendor belts with life and resistances are cheap upgrades; the base Belt needs 25 Strength.', [endgame(), leveling()], { requirement: 'Belt base: 25 Str / level 0', requiredStrength: 25 }),
  opt('budget', 'String of Ears', 'Damage reduction, life leech and FHR on Demonhide Sash; 20 Strength and level 29.', [endgame(), d2data()], { unique: 'String of Ears' }),
  opt('mid', 'Goldwrap', 'IAS and magic find on Heavy Belt; 45 Strength and level 27.', [endgame(), d2data()], { unique: 'Goldwrap' }),
  opt('mid', "Verdungo's Hearty Cord", 'Life, Vitality, FHR and damage reduction on Mithril Coil; 106 Strength and level 63.', [endgame(), d2data()], { unique: "Verdungo's Hearty Cord" }),
  opt('mid', 'Caster crafted belt', 'Craft for FCR, life, mana and resistances. No fixed base requirement.', [endgame()], { requirement: craftedReq }),
  opt('best', 'Arachnid Mesh', '+1 skills, 20% FCR and mana on Spiderweb Sash; 50 Strength and level 80, above the level 75 target.', [endgame(), d2data()], { unique: 'Arachnid Mesh' }),
  opt('best', "Thundergod's Vigor", 'Lightning absorb and maximum lightning resistance for Burning Souls; War Belt needs 110 Strength and the item requires level 47.', [endgame(), d2data()], { base: 'War Belt', requirement: "War Belt base: 110 Str / level 25; Thundergod's Vigor requires level 47", requiredStrength: 110 }),
  opt('best', "Gheed's Wager", 'Magic find and gold belt option on the Maxroll list; Troll Belt needs 151 Strength and the item requires level 71.', [endgame(), d2data()], { base: 'Troll Belt', requirement: "Troll Belt base: 151 Str / level 62; Gheed's Wager requires level 71", requiredStrength: 151 }),
])

const boots = slot('boots', 'Boots', [
  opt('budget', 'Magic or rare FRW boots', 'Boots are resistance carriers; chase cold, fire and lightning resistance with 30% faster run/walk on Heavy Boots at 18 Strength.', [endgame(), hell(5, 56), d2data()], { base: 'Heavy Boots', requirement: 'Heavy Boots base: 18 Str / level 0', requiredStrength: 18 }),
  opt('budget', "Hsarus' Iron Heel", 'Faster run/walk and resistances on Chain Boots; 30 Strength and level 3.', [endgame(), d2data()], { unique: "Hsarus' Iron Heel" }),
  opt('mid', 'Waterwalk', 'Faster run/walk, life, fire resistance and cold absorb on Sharkskin Boots; 47 Strength and level 32.', [endgame(), d2data()], { unique: 'Waterwalk' }),
  opt('mid', "Natalya's Soul", 'Faster run/walk with cold and lightning resistance on Mesh Boots; 65 Strength and level 25.', [endgame(), d2data()], { unique: "Natalya's Soul" }),
  opt('mid', "Aldur's Advance", 'High faster run/walk, life and fire resistance on Battle Boots; 95 Strength and level 45.', [endgame(), d2data()], { unique: "Aldur's Advance" }),
  opt('best', 'War Traveler', 'Magic find, damage and stats on Battle Boots; 95 Strength and level 42.', [endgame(), d2data()], { unique: 'War Traveler' }),
  opt('best', 'Sandstorm Trek', 'FHR, Strength, Vitality and poison resistance on Scarabshell Boots; 91 Strength and level 64.', [endgame(), d2data()], { unique: 'Sandstorm Trek' }),
])

const amulet = slot('amulet', 'Amulet', [
  opt('budget', 'Magic amulet with +Druid or +Summoning skills', 'Cheap +skills while you wait for a rare or unique amulet. No fixed base requirement.', [endgame(), leveling()], { requirement: noReq }),
  opt('budget', "Keeper's Amulet of the Whale", '+Summoning skills and big life on a shopped magic amulet. No fixed base requirement.', [endgame()], { requirement: noReq }),
  opt('mid', "Mara's Kaleidoscope", '+2 skills and 20 to 30 all resistances; the item requires level 67.', [endgame(), d2data()], { unique: "Mara's Kaleidoscope" }),
  opt('mid', 'Caster crafted amulet', 'Craft for +skills, FCR, life, mana and resistances. No fixed base requirement.', [endgame()], { requirement: craftedReq }),
  opt('best', 'Caster crafted amulet with +skills and FCR', 'The high FCR option for Enigma Teleport plus life and resistances. No fixed base requirement.', [endgame()], { requirement: craftedReq }),
  opt('best', 'Metalgrid', 'High defense, attack rating and resistances; the item requires level 81, above the level 75 target.', [endgame(), d2data()], { requirement: 'Amulet: no Strength or Dexterity requirement; Metalgrid requires level 81' }),
  opt('best', "Keeper's Amulet of Teleportation", '+Summoning skills and Teleport charges on swap before Enigma. No fixed base requirement.', [endgame()], { requirement: noReq }),
])

const rings = slot('ring', 'Rings', [
  opt('budget', 'Rare ring with life, resistances and Strength', 'Cheap resistance and life fix while you wait for unique rings. No fixed base requirement.', [endgame(), leveling()], { requirement: noReq }),
  opt('budget', 'Nagelring', 'Magic find on a cheap ring; the item requires level 7.', [endgame(), d2data()], { requirement: 'Ring: no Strength or Dexterity requirement; Nagelring requires level 7' }),
  opt('mid', 'The Stone of Jordan', '+1 skills and mana; the item requires level 29.', [endgame(), d2data()], { unique: 'Stone of Jordan' }),
  opt('mid', 'Rare ring', 'Look for life, resistances and FCR. No fixed base requirement.', [endgame()], { requirement: noReq }),
  opt('mid', 'Dwarf Star', 'Fire absorb and life; the item requires level 45.', [endgame(), d2data()], { requirement: 'Ring: no Strength or Dexterity requirement; Dwarf Star requires level 45' }),
  opt('best', "Stone of Jordan or Bul-Kathos' Wedding Band", '+1 skills on either ring; Stone of Jordan adds mana and Bul-Kathos\' Wedding Band adds life.', [endgame(), d2data()], { unique: ['Stone of Jordan', "Bul-Kathos' Wedding Band"] }),
  opt('best', 'Wisp Projector', 'Lightning absorb and utility on the high-end ring list; the item requires level 76.', [endgame(), d2data()], { requirement: 'Ring: no Strength or Dexterity requirement; Wisp Projector requires level 76' }),
  opt('best', 'Opalvein or Sling', 'RotW ring options on the Maxroll list; both require level 50.', [endgame(), d2data()], { requirement: 'Ring: no Strength or Dexterity requirement; Opalvein and Sling require level 50' }),
  opt('best', 'Fortuitous Ring of Fortune', 'Magic find ring for the Magic Find variant. No fixed base requirement.', [endgame()], { requirement: noReq }),
])

const charms = slot('charms', 'Charms', [
  opt('budget', "Trainer's Grand Charms of Vita, Balance or Inertia", '+Summoning skills plus life, FHR or faster run/walk. No fixed base requirement.', [endgame(), guide(8, 54)], { requirement: noReq }),
  opt('budget', 'Life and resistance small charms', 'Shimmering small charms of Vita, Ruby small charms and resistance charms fill life and resistance gaps. No fixed base requirement.', [endgame(), leveling()], { requirement: noReq }),
  opt('mid', "+1 Summoning skill grand charms and Shimmering charms", "Trainer's skillers plus resistance grand charms carry the mid-game resistances and pet damage. No fixed base requirement.", [endgame(), guide(8, 54)], { requirement: noReq }),
  opt('best', 'Bone Break', 'Sunders Physical Immune monsters to 95% physical resistance so Decrepify can break them; the item requires level 75.', [endgame(), d2data()], { requirement: 'Charm: no Strength or Dexterity requirement; Bone Break requires level 75' }),
  opt('best', "Gheed's Fortune", 'Magic find, gold and vendor prices on one charm; the item requires level 62.', [endgame(), d2data()], { unique: "Gheed's Fortune" }),
  opt('best', 'Hellfire Torch', '+3 Druid skills and +20 all resistances; the charm requires level 75.', [endgame(), d2data()], { unique: 'Hellfire Torch' }),
  opt('best', 'Annihilus', '+1 all skills, +20 all resistances and +10 attributes; the charm requires level 70.', [endgame(), d2data()], { unique: 'Annihilus' }),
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
