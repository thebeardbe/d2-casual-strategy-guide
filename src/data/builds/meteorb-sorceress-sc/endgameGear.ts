import type { EndgameGearOption, EndgameGearSlot, GearSlot, GearTier, SourceRef } from '../types'
import { SOURCE, src, ts } from './sources'
import { baseRequirement, runewordRequirement } from '../itemRequirements'
import { uniqueSetRequirement } from '../uniqueSetRequirements'
import { findRunewordById } from '../../runes/runewords'

const leveling = (): SourceRef => src(SOURCE.leveling)
const maxroll = (): SourceRef => src(SOURCE.meteorb)
const guide = (minutes: number, seconds: number): SourceRef =>
  src(SOURCE.mrllamaGuide, ts(minutes, seconds))
const fire = (minutes: number, seconds: number): SourceRef =>
  src(SOURCE.fireGuide, ts(minutes, seconds))
const nightmare = (minutes: number, seconds: number): SourceRef =>
  src(SOURCE.nightmare, ts(minutes, seconds))
const hell = (minutes: number, seconds: number): SourceRef =>
  src(SOURCE.hell, ts(minutes, seconds))
const d2data = (): SourceRef => src(SOURCE.d2data)

interface OptExtra {
  base?: string
  runewordId?: string
  sockets?: number
  requirement?: string
  requiredStrength?: number
  requiredDexterity?: number
  unique?: string | string[]
  itemLevel?: number
}

function opt(
  tier: GearTier,
  item: string,
  why: string,
  sources: SourceRef[],
  extra: OptExtra,
): EndgameGearOption {
  const sockets =
    extra.sockets ?? (extra.runewordId ? findRunewordById(extra.runewordId)?.sockets : undefined)
  let req: { requirement: string; requiredStrength?: number; requiredDexterity?: number }
  if (extra.requirement) {
    req = {
      requirement: extra.requirement,
      ...(extra.requiredStrength !== undefined ? { requiredStrength: extra.requiredStrength } : {}),
      ...(extra.requiredDexterity !== undefined ? { requiredDexterity: extra.requiredDexterity } : {}),
    }
  } else if (extra.unique) {
    req = uniqueSetRequirement(extra.unique, extra.itemLevel)
  } else if (extra.runewordId) {
    req = runewordRequirement(extra.base, extra.runewordId, sockets)
  } else if (extra.base) {
    req = baseRequirement(extra.base, sockets)
  } else {
    throw new Error(`Missing requirement for ${item}`)
  }
  return {
    tier,
    item,
    ...(extra.base ? { base: extra.base } : {}),
    ...(extra.runewordId ? { runewordId: extra.runewordId } : {}),
    ...(sockets !== undefined ? { sockets } : {}),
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
const noReqItem = { requiredStrength: 0, requiredDexterity: 0 }

const weapon = slot('weapon', 'Weapon', [
  opt('budget', 'Spirit', '+2 skills, mana, 25 to 35% FCR and 55% FHR; the cheap Softcore baseline. Broad Sword needs 48 Strength and Long Sword 55 Strength and 39 Dexterity.', [leveling(), guide(7, 42), nightmare(1, 0), nightmare(19, 56)], { base: '4-socket Crystal Sword', runewordId: 'spirit', requirement: 'Crystal Sword base: 43 Str / level 0; Spirit requires level 25', requiredStrength: 43 }),
  opt('budget', 'Spectral Shard', '50% FCR and 10 all res on a Blade, but it needs 51 Dexterity, 26 over base.', [guide(7, 49), d2data()], { base: 'Blade', requirement: 'Blade base: 35 Str / 51 Dex / level 0; Spectral Shard requires level 25', requiredStrength: 35, requiredDexterity: 51 }),
  opt('budget', 'Suicide Branch', '+1 skills, 50% FCR and 10 all res on a cheap wand.', [guide(7, 51), d2data()], { base: 'Burnt Wand', requirement: 'Burnt Wand base: 25 Str / level 19; Suicide Branch requires level 33', requiredStrength: 25 }),
  opt('budget', 'Wizardspike', '50% FCR and 75 all res, but it needs 75 Dexterity; MrLlama calls it the hardcore pick and softcore skips it.', [fire(8, 5), hell(16, 55), hell(17, 35), d2data()], { unique: 'Wizardspike' }),
  opt('mid', 'The Oculus', '+3 skills, 30% FCR, 20 all res and magic find; dangerous on Hardcore.', [guide(8, 3), nightmare(38, 30), d2data()], { base: 'Swirling Crystal', requirement: 'Swirling Crystal base: 0 Str / 0 Dex / level 37; The Oculus requires level 42', ...noReqItem }),
  opt('mid', 'Heart of the Oak', '+3 skills, 40% FCR and res; a staff base keeps Dexterity at 25, while a Flail needs 35 Dexterity.', [maxroll(), guide(5, 38), fire(5, 4), d2data()], { base: 'Battle Staff', runewordId: 'heart-of-the-oak', requirement: 'Battle Staff base: 0 Str / 0 Dex / level 0; Heart of the Oak requires level 55 (Flail base: 41 Str / 35 Dex)', ...noReqItem }),
  opt('mid', "Tal Rasha's Lidless Eye", '20% FCR and +1 sorceress skills, but only worth it with other Tal Rasha pieces.', [maxroll(), d2data()], { base: 'Swirling Crystal', requirement: "Swirling Crystal base: 0 Str / 0 Dex / level 37; Tal Rasha's Lidless Eye requires level 65", ...noReqItem }),
  opt('best', "Death's Fathom", '+3 skills, 20% FCR, +15 to 30% cold damage and 25 fire and lightning res.', [maxroll(), guide(8, 7), d2data()], { base: 'Dimensional Shard', requirement: "Dimensional Shard base: 0 Str / 0 Dex / level 66; Death's Fathom requires level 73", ...noReqItem }),
  opt('best', 'Obsession', '+4 skills, 65% FCR, 60% FHR and 60 to 70 all res on a 6-socket staff.', [maxroll(), d2data()], { base: 'Archon Staff', runewordId: 'obsession', requirement: 'Archon Staff base: 34 Str / level 66; Obsession requires level 69', requiredStrength: 34 }),
])

const offhand = slot('offhand', 'Shield', [
  opt('budget', "Ancient's Pledge", '43 cold res and 48 fire, lightning and poison res in a Kite Shield with no movement penalty.', [leveling(), guide(9, 38), fire(9, 53), fire(10, 10), d2data()], { base: '3-socket Kite Shield', runewordId: 'ancients-pledge', requirement: "Kite Shield base: 47 Str / level 0 (Large Shield 34 Str); Ancient's Pledge requires level 21", requiredStrength: 47 }),
  opt('budget', 'Rhyme', 'Cannot Be Frozen and 25 all res on a cheap shield; optional without a block target.', [maxroll(), guide(9, 46), d2data()], { base: '2-socket Bone Shield', runewordId: 'rhyme', requirement: 'Bone Shield base: 25 Str / level 0; Rhyme requires level 29', requiredStrength: 25 }),
  opt('mid', "Moser's Blessed Circle", '63 all res with two perfect diamonds on a Round Shield.', [guide(9, 57), d2data()], { base: 'Round Shield', requirement: "Round Shield base: 53 Str / level 25; Moser's Blessed Circle requires level 31", requiredStrength: 53 }),
  opt('best', 'Spirit Monarch', '+2 skills, FCR, FHR, Vitality and mana; the Monarch base costs 156 Strength and needs level 54.', [nightmare(4, 37), guide(6, 10), d2data()], { base: '4-socket Monarch', runewordId: 'spirit', requirement: 'Monarch base: 156 Str / level 54; Spirit requires level 25', requiredStrength: 156 }),
  opt('best', 'Stormshield', 'Damage reduction, cold and lightning res and block; a Hardcore pick only.', [maxroll(), d2data()], { unique: 'Stormshield' }),
])

const helm = slot('helm', 'Helmet', [
  opt('budget', 'Lore', '+1 skills, +10 Energy and 30% lightning res on a 2-socket helm.', [leveling(), guide(10, 22), fire(10, 36), d2data()], { base: '2-socket helm', runewordId: 'lore', requirement: '2-socket helm base varies: Cap 0, Skull Cap 15, Mask 23, Bone Helm 25, Helm 26, Crown 55 Str; Lore requires level 27' }),
  opt('budget', 'Gemmed Cap', '2-socket Cap with Ral for fire res or Tir for mana per kill; the base is white and needs no stats.', [guide(10, 10), leveling()], { base: '2-socket Cap' }),
  opt('budget', 'Tarnhelm', '+1 skills and magic find on a cheap Skull Cap.', [guide(10, 37), d2data()], { unique: 'Tarnhelm' }),
  opt('budget', 'Rockstopper', 'Resistances and damage reduction when survivability bites.', [guide(10, 41), d2data()], { unique: 'Rockstopper' }),
  opt('mid', 'Harlequin Crest', '+2 skills, life, mana, damage reduction and magic find.', [guide(5, 38), maxroll(), d2data()], { unique: 'Harlequin Crest' }),
  opt('mid', "Tal Rasha's Horadric Crest", 'Life, mana and all res on a Death Mask; also a mercenary helm.', [maxroll(), guide(12, 23), d2data()], { unique: "Tal Rasha's Horadric Crest" }),
  opt('mid', 'Rare Diadem', '+2 skills, FCR and resistances on a 0 Strength circlet base.', [maxroll(), d2data()], { base: 'Diadem' }),
  opt('best', 'Coven', '+1 skills, 20% FCR, magic find and Vitality on a 3-socket RotW helm.', [maxroll(), d2data()], { base: '3-socket helm', requirement: '3-socket helm base varies: Mask 23, Crown 55, Great Helm 63, Winged Helm 115 Str; Coven requires level 51' }),
  opt('best', 'Veil of Steel', 'High defense and Strength on a Spired Helm, at a 192 Strength cost.', [maxroll(), d2data()], { unique: 'Veil of Steel' }),
  opt('best', 'Crown of Ages', 'Damage reduction, resistances and sockets; a Hardcore option.', [maxroll(), d2data()], { unique: 'Crown of Ages' }),
])

const body = slot('body', 'Body armor', [
  opt('budget', 'Stealth', '25% FCR, 25% faster run/walk and 25% FHR for two cheap runes.', [leveling(), maxroll(), guide(8, 14), d2data()], { base: '2-socket body armor', runewordId: 'stealth', requirement: '2-socket body armor base varies: Quilted 12, Leather 15, Hard Leather 20, Studded 27 to Ring Mail 36 Str; Stealth requires level 17' }),
  opt('budget', 'Smoke', '50 all res and 20% FHR on a cheap 2-socket base.', [maxroll(), guide(8, 32), d2data()], { base: '2-socket body armor', runewordId: 'smoke', requirement: '2-socket body armor base varies: Quilted 12 to Ring Mail 36 Str; Smoke requires level 37' }),
  opt('mid', 'Skin of the Vipermagi', '+1 skills, 30% FCR and 20 to 35 all res.', [maxroll(), guide(8, 22), fire(8, 40), d2data()], { unique: 'Skin of the Vipermagi' }),
  opt('mid', "Que-Hegan's Wisdom", '+1 skills, 20% FCR, FHR and mana per kill on a Mage Plate.', [maxroll(), guide(8, 25), d2data()], { base: 'Mage Plate', requirement: "Mage Plate base: 55 Str / level 25; Que-Hegan's Wisdom requires level 51", requiredStrength: 55 }),
  opt('mid', "Skullder's Ire", '+1 skills and magic find for a Magic Find setup.', [maxroll(), d2data()], { unique: "Skullder's Ire" }),
  opt('best', 'Chains of Honor', '+2 skills, 65 all res and +20 Strength on a Dusk Shroud.', [maxroll(), guide(5, 38), d2data()], { base: '4-socket Dusk Shroud', runewordId: 'chains-of-honor', requirement: 'Dusk Shroud base: 77 Str / level 49; Chains of Honor requires level 63', requiredStrength: 77 }),
  opt('best', "Ormus' Robes", '+3 skills, 20% FCR and extra cold skill damage on a Dusk Shroud.', [maxroll(), d2data()], { base: 'Dusk Shroud', requirement: "Dusk Shroud base: 77 Str / level 49; Ormus' Robes requires level 75", requiredStrength: 77 }),
  opt('best', "Tal Rasha's Guardianship", "Full Tal's set body armor with 84 effective Strength after its -60% requirements.", [maxroll(), d2data()], { base: 'Lacquered Plate', requirement: "Lacquered Plate base: 208 Str / level 62, reduced 60% to 84 Str; Tal Rasha's Guardianship requires level 71", requiredStrength: 84 }),
])

const gloves = slot('gloves', 'Gloves', [
  opt('budget', 'Shopped resistance gloves', 'Heavy Gloves with resistances and life are cheap and need no stats.', [leveling(), maxroll()], { base: 'Heavy Gloves' }),
  opt('budget', 'Bloodfist', '40 life and 30% FHR on a cheap glove.', [maxroll(), d2data()], { unique: 'Bloodfist' }),
  opt('mid', 'Magefist', '20% FCR and +1 fire skills on Light Gauntlets.', [maxroll(), guide(5, 46), fire(11, 8), d2data()], { unique: 'Magefist' }),
  opt('mid', "Trang-Oul's Claws", '20% FCR and 30% cold res on Heavy Bracers.', [maxroll(), guide(10, 48), d2data()], { unique: "Trang-Oul's Claws" }),
  opt('mid', 'Chance Guards', 'Magic find and gold on cheap gloves.', [maxroll(), guide(7, 7), d2data()], { unique: 'Chance Guards' }),
  opt('best', 'Magic FCR gloves with resistances', '20% FCR plus resistances or stats on a magic glove; Light Gauntlets need 45 Strength.', [maxroll(), guide(10, 51)], { base: 'Light Gauntlets', requirement: 'Light Gauntlets base: 45 Str / level 0; magic gloves have no extra level requirement', requiredStrength: 45 }),
])

const belt = slot('belt', 'Belt', [
  opt('budget', 'Nightsmoke', 'Damage taken goes to mana, resistances and mana on a cheap belt.', [guide(9, 17), d2data()], { base: 'Belt', requirement: 'Belt base: 25 Str / level 0; Nightsmoke requires level 20', requiredStrength: 25 }),
  opt('budget', 'Goldwrap', 'Magic find belt on a Heavy Belt.', [guide(7, 9), maxroll(), d2data()], { unique: 'Goldwrap' }),
  opt('budget', 'Shopped life and resistance belt', 'Vendor belts with life, resistances, FHR and Strength.', [leveling(), guide(9, 26)], { base: 'Belt', requirement: 'Belt base: 25 Str / level 0; Heavy Belt needs 45 Str', requiredStrength: 25 }),
  opt('mid', 'Snowclash', 'Cold skill bonus belt option on a Battle Belt.', [maxroll(), d2data()], { base: 'Battle Belt', requirement: 'Battle Belt base: 88 Str / level 25; Snowclash requires level 42', requiredStrength: 88 }),
  opt('mid', "Tal Rasha's Fine-Spun Cloth", 'Resistances, magic find and life on a Mesh Belt; 47 effective Strength after -20% requirements.', [maxroll(), guide(6, 40), d2data()], { base: 'Mesh Belt', requirement: "Mesh Belt base: 58 Str / level 25, reduced 20% to 47 Str; Tal Rasha's Fine-Spun Cloth requires level 53", requiredStrength: 47 }),
  opt('mid', "Immortal King's Detail", 'Belt option on a War Belt at a high Strength cost.', [maxroll(), d2data()], { base: 'War Belt', requirement: "War Belt base: 110 Str / level 25; Immortal King's Detail requires level 29", requiredStrength: 110 }),
  opt('mid', "Gheed's Wager", 'RotW belt option on a 151 Strength Troll Belt.', [maxroll(), d2data()], { base: 'Troll Belt', requirement: "Troll Belt base: 151 Str / level 62; Gheed's Wager requires level 71", requiredStrength: 151 }),
  opt('mid', "Verdungo's Hearty Cord", 'Life, Vitality, FHR and damage reduction on a Mithril Coil.', [maxroll(), d2data()], { unique: "Verdungo's Hearty Cord" }),
  opt('best', 'Arachnid Mesh', '+1 skills, 20% FCR and mana; key endgame cast rate piece.', [maxroll(), guide(5, 43), d2data()], { unique: 'Arachnid Mesh' }),
])

const boots = slot('boots', 'Boots', [
  opt('budget', "Hsarus' Iron Heel", 'Faster run/walk and cheap resistances on Chain Boots.', [guide(11, 13), d2data()], { unique: "Hsarus' Iron Heel" }),
  opt('budget', 'Infernostride', 'Faster run/walk, fire res and gold on Demonhide Boots.', [guide(11, 15), d2data()], { base: 'Demonhide Boots', requirement: 'Demonhide Boots base: 20 Str / level 24; Infernostride requires level 29', requiredStrength: 20 }),
  opt('budget', 'Waterwalk', 'Faster run/walk, life, Dexterity and fire res on Sharkskin Boots.', [guide(11, 14), d2data()], { unique: 'Waterwalk' }),
  opt('budget', "Natalya's Soul", 'Faster run/walk with cold and lightning res on Mesh Boots.', [guide(11, 18), d2data()], { unique: "Natalya's Soul" }),
  opt('mid', 'War Traveler', 'Magic find boots for a Magic Find setup.', [guide(7, 5), maxroll(), d2data()], { unique: 'War Traveler' }),
  opt('mid', "Aldur's Advance", 'Run/walk, fire res and life; popular because Spirit gives no fire res.', [guide(11, 20), d2data()], { unique: "Aldur's Advance" }),
  opt('best', 'Sandstorm Trek', 'FHR, stats and poison res on Scarabshell Boots.', [maxroll(), d2data()], { unique: 'Sandstorm Trek' }),
  opt('best', 'Rare boots with res, life and FHR', 'Rare boots with res, life and FHR; any boot base works.', [maxroll()], { base: 'Heavy Boots' }),
])

const amulet = slot('amulet', 'Amulet', [
  opt('budget', 'The Eye of Etlich', '+1 skills and a small life leech on a cheap amulet.', [fire(9, 12), d2data()], { requirement: 'No Strength or Dexterity requirement; The Eye of Etlich requires level 15', ...noReqItem }),
  opt('budget', 'Telling of Beads', '+1 skills and all res on a cheap set amulet.', [guide(9, 2), fire(9, 13), d2data()], { requirement: 'No Strength or Dexterity requirement; Telling of Beads requires level 30', ...noReqItem }),
  opt('mid', "Highlord's Wrath", '+1 skills and lightning res.', [guide(8, 54), d2data()], { requirement: "No Strength or Dexterity requirement; Highlord's Wrath requires level 65", ...noReqItem }),
  opt('mid', "Seraph's Hymn", 'Skills and damage to demons and undead on a cheap amulet.', [fire(9, 10), d2data()], { requirement: "No Strength or Dexterity requirement; Seraph's Hymn requires level 65", ...noReqItem }),
  opt('mid', 'Caster Crafted Amulet', '+2 skills or FCR with resistances and life on a crafted amulet.', [maxroll()], { requirement: craftedReq, ...noReqItem }),
  opt('mid', 'Magic +2 Sorceress skills amulet with FCR', 'Skills and cast rate; one of the cheapest ways to finish 105% FCR.', [maxroll(), nightmare(72, 50)], { requirement: noReq, ...noReqItem }),
  opt('best', "Mara's Kaleidoscope", '+2 skills, 20 to 30 all res and stats.', [guide(5, 39), maxroll(), d2data()], { unique: "Mara's Kaleidoscope" }),
  opt('best', "Tal Rasha's Adjudication", "+2 Sorceress skills, lightning res, life and mana with other Tal Rasha pieces.", [maxroll(), guide(6, 44), d2data()], { requirement: "No Strength or Dexterity requirement; Tal Rasha's Adjudication requires level 67", ...noReqItem }),
])

const rings = slot('ring', 'Rings', [
  opt('budget', '10% FCR rare or magic ring', 'Cast rate and resistances on a cheap ring.', [leveling(), guide(9, 8)], { requirement: 'Ring: no Strength or Dexterity requirement.', ...noReqItem }),
  opt('budget', 'Nagelring', 'Magic find on a cheap ring.', [guide(7, 12), d2data()], { requirement: 'No Strength or Dexterity requirement; Nagelring requires level 7', ...noReqItem }),
  opt('mid', 'The Stone of Jordan', '+1 skills and a large mana pool.', [maxroll(), guide(5, 45), d2data()], { unique: 'Stone of Jordan' }),
  opt('mid', "Bul-Kathos' Wedding Band", '+1 skills, life and life leech.', [maxroll(), guide(5, 41), fire(5, 12), d2data()], { unique: "Bul-Kathos' Wedding Band" }),
  opt('mid', 'Dwarf Star', 'Fire absorb, life and gold on a cheap ring.', [maxroll(), d2data()], { requirement: 'No Strength or Dexterity requirement; Dwarf Star requires level 45', ...noReqItem }),
  opt('mid', 'Opalvein or Sling', '10% FCR with resistances or mana on D2R rings.', [maxroll(), d2data()], { requirement: 'No Strength or Dexterity requirement; Opalvein and Sling require level 50', ...noReqItem }),
  opt('best', 'Two Stone of Jordan', '+2 skills and double mana for the Standard setup.', [maxroll(), d2data()], { requirement: 'No Strength or Dexterity requirement; Stone of Jordan requires level 29', ...noReqItem }),
])

const charms = slot('charms', 'Charms', [
  opt('budget', 'Resist, life or mana small charms', 'Small charms fill resistance and life gaps while you level.', [maxroll(), hell(1, 4)], { requirement: 'Small charm: no Strength or Dexterity requirement.', ...noReqItem }),
  opt('mid', 'Cold skill grand charms of Vita', '+1 cold skills with life is the endgame damage charm; MrLlama prefers cold skillers over fire skillers.', [maxroll(), guide(6, 2)], { requirement: 'Grand charm: no Strength or Dexterity requirement.', ...noReqItem }),
  opt('mid', "Gheed's Fortune", 'Experience, gold and magic find on one charm.', [maxroll(), d2data()], { unique: "Gheed's Fortune" }),
  opt('best', 'Hellfire Torch', 'Sorceress torch adds skills, stats and resistances at level 75.', [maxroll(), fire(5, 56), d2data()], { unique: 'Hellfire Torch' }),
  opt('best', 'Annihilus', 'Skills, stats, resistances and experience at level 70.', [maxroll(), fire(5, 56), d2data()], { unique: 'Annihilus' }),
])

const weaponSwap = slot('weapon-swap', 'Weapon swap', [
  opt('budget', 'Wand of Lower Resistance', 'Lower Resist charges help on bosses and cold immunes; shop in Nightmare and recharge with a chipped gem and an Ort rune.', [maxroll(), nightmare(72, 35), hell(0, 55)], { base: 'Wand', requirement: 'Wand base: 0 Str / 0 Dex / level 0; charges have no level requirement', ...noReqItem }),
  opt('budget', 'Gull', '100% magic find on a 0 Strength dagger for the last hit.', [maxroll(), d2data()], { requirement: 'Dagger base: 0 Str / 0 Dex / level 0; Gull requires level 4', ...noReqItem }),
  opt('mid', 'Blade of Ali Baba', 'Magic find and gold on a Tulwar for a Magic Find swap, but it needs 42 Dexterity.', [maxroll(), d2data()], { base: 'Tulwar', requirement: 'Tulwar base: 70 Str / 42 Dex / level 25; Blade of Ali Baba requires level 35', requiredStrength: 70, requiredDexterity: 42 }),
  opt('mid', 'Call to Arms', 'Battle Command and Battle Orders on swap for more life and skills.', [maxroll(), guide(13, 11), d2data()], { base: '5-socket Crystal Sword', runewordId: 'call-to-arms', requirement: 'Crystal Sword base: 43 Str / level 0; Call to Arms requires level 57', requiredStrength: 43 }),
  opt('best', 'Call to Arms and Spirit Monarch', 'Call to Arms buffs plus a Spirit Monarch on swap for +2 skills once you have 156 Strength.', [maxroll(), d2data()], { requirement: 'Crystal Sword base: 43 Str / level 0; Call to Arms requires level 57; Monarch base: 156 Str / level 54; Spirit requires level 25', requiredStrength: 156 }),
])

export const PLAYER_GEAR: EndgameGearSlot[] = [weapon, offhand, helm, body, gloves, belt, boots, amulet, rings, charms, weaponSwap]

export const MERC_GEAR: EndgameGearSlot[] = [
  slot('merc-weapon', 'Mercenary weapon', [
    opt('budget', 'Insight', 'Meditation aura ends mana problems; Bill, Partizan or Halberd work early.', [maxroll(), leveling(), guide(12, 43)], { base: '4-socket Bill', runewordId: 'insight', requirement: 'Bill base: 95 Str / level 25; Insight requires level 27', requiredStrength: 95 }),
    opt('mid', 'Obedience', '40% crushing blow, stats and 20 to 30 all res; its -20% requirements ease the base.', [maxroll(), d2data()], { base: '5-socket Thresher', runewordId: 'obedience', requirement: 'Thresher base: 152 Str / 118 Dex / level 53; Obedience requires level 41 (requirements -20%)', requiredStrength: 152, requiredDexterity: 118 }),
    opt('mid', "The Reaper's Toll", 'Decrepify slows and breaks physical resistance; high damage and life leech.', [maxroll(), guide(12, 5), d2data()], { base: 'Thresher', requirement: "Thresher base: 152 Str / 118 Dex / level 53; The Reaper's Toll requires level 75", requiredStrength: 152, requiredDexterity: 118 }),
    opt('best', 'Infinity', 'Conviction pierces resistances and pairs with one Cold Mastery point; Giant Thresher needs 188 Str / 140 Dex / level 66.', [maxroll(), guide(11, 49), d2data()], { base: '4-socket Thresher', runewordId: 'infinity', requirement: 'Thresher base: 152 Str / 118 Dex / level 53; Infinity requires level 63', requiredStrength: 152, requiredDexterity: 118 }),
  ]),
  slot('merc-armor', 'Mercenary armor', [
    opt('budget', 'Smoke', '50 all res and 20% FHR on a cheap body armor.', [maxroll(), guide(8, 32)], { base: '2-socket body armor', runewordId: 'smoke', requirement: '2-socket body armor base varies: Quilted 12 to Ring Mail 36 Str; Smoke requires level 37' }),
    opt('budget', 'Hustle', 'Cheap run speed and attack speed bridge armor.', [maxroll(), d2data()], { base: '3-socket body armor', runewordId: 'hustle', requirement: '3-socket body armor base varies: Breast Plate 30, Ring Mail 36, Light Plate 41, Mage Plate 55 Str; Hustle requires level 39' }),
    opt('budget', 'Goldskin', 'All res and gold on a Full Plate Mail.', [maxroll(), guide(11, 55), d2data()], { base: 'Full Plate Mail', requirement: 'Full Plate Mail base: 80 Str / level 0; Goldskin requires level 28', requiredStrength: 80 }),
    opt('budget', 'Rockfleece', 'Cheap damage reduction and defense on a Field Plate.', [maxroll(), guide(11, 55), d2data()], { base: 'Field Plate', requirement: 'Field Plate base: 55 Str / level 0; Rockfleece requires level 28', requiredStrength: 55 }),
    opt('mid', 'Treachery', 'Fade procs, IAS and damage reduction for the mercenary.', [maxroll(), d2data()], { base: '3-socket body armor', runewordId: 'treachery', requirement: '3-socket body armor base varies: Breast Plate 30, Ring Mail 36, Light Plate 41, Mage Plate 55 Str; Treachery requires level 43' }),
    opt('mid', 'Duress', 'Crushing blow, Open Wounds and resistances for cheap.', [maxroll(), d2data()], { base: '3-socket body armor', runewordId: 'duress', requirement: '3-socket body armor base varies: Breast Plate 30, Ring Mail 36, Light Plate 41, Mage Plate 55 Str; Duress requires level 47' }),
    opt('mid', 'Shaftstop', 'Damage reduction and life on a Mesh Armor.', [maxroll(), guide(12, 5), d2data()], { base: 'Mesh Armor', requirement: 'Mesh Armor base: 92 Str / level 25; Shaftstop requires level 38', requiredStrength: 92 }),
    opt('mid', "Duriel's Shell", 'Cannot Be Frozen, resistances, life and Strength on a Cuirass.', [maxroll(), d2data()], { base: 'Cuirass', requirement: "Cuirass base: 65 Str / level 25; Duriel's Shell requires level 41", requiredStrength: 65 }),
    opt('best', 'Fortitude', '300% enhanced damage and resistances; the top mercenary armor.', [maxroll(), guide(11, 55), d2data()], { base: '4-socket body armor', runewordId: 'fortitude', requirement: '4-socket body armor base varies: Dusk Shroud 77, Wyrmhide 84, Scarab Husk 95, Archon Plate 103, Wire Fleece 111 Str; Fortitude requires level 59' }),
  ]),
  slot('merc-helm', 'Mercenary helmet', [
    opt('budget', 'Bulwark', 'Life leech, damage reduction, replenish life and Vitality from cheap runes.', [maxroll(), d2data()], { base: '3-socket Winged Helm', runewordId: 'bulwark', requirement: 'Winged Helm base: 115 Str / level 25; Bulwark requires level 35', requiredStrength: 115 }),
    opt('budget', 'Undead Crown', 'Life leech and undead defense on a Crown.', [maxroll(), guide(12, 23), d2data()], { base: 'Crown', requirement: 'Crown base: 55 Str / level 0; Undead Crown requires level 29', requiredStrength: 55 }),
    opt('mid', 'Rockstopper', 'Resistances, damage reduction and FHR on a cheap helm.', [maxroll(), d2data()], { unique: 'Rockstopper' }),
    opt('mid', "Tal Rasha's Horadric Crest", 'Life, mana, all res and life and mana leech on a Death Mask.', [maxroll(), guide(12, 23), d2data()], { unique: "Tal Rasha's Horadric Crest" }),
    opt('mid', 'Vampire Gaze', 'Damage reduction and dual leech on a Grim Helm.', [maxroll(), guide(12, 23), d2data()], { base: 'Grim Helm', requirement: 'Grim Helm base: 58 Str / level 25; Vampire Gaze requires level 41', requiredStrength: 58 }),
    opt('mid', 'Stealskull', 'Life and mana leech, IAS, FHR and magic find on a Casque.', [maxroll(), d2data()], { base: 'Casque', requirement: 'Casque base: 59 Str / level 25; Stealskull requires level 35', requiredStrength: 59 }),
    opt('mid', 'Crown of Thieves', 'Life leech, fire res and gold on a Grand Crown.', [maxroll(), guide(12, 23), d2data()], { base: 'Grand Crown', requirement: 'Grand Crown base: 103 Str / level 25; Crown of Thieves requires level 49', requiredStrength: 103 }),
    opt('mid', "Guillaume's Face", 'Crushing blow and deadly strike for the mercenary on a Winged Helm.', [maxroll(), d2data()], { base: 'Winged Helm', requirement: "Winged Helm base: 115 Str / level 25; Guillaume's Face requires level 34", requiredStrength: 115 }),
    opt('best', "Andariel's Visage", 'Life leech, IAS, +2 skills and poison res; socket a Ral rune for fire res.', [maxroll(), d2data()], { unique: "Andariel's Visage" }),
    opt('best', "Kira's Guardian", 'Cannot Be Frozen and 50 to 70 all res on a 0 Strength Tiara.', [maxroll(), d2data()], { base: 'Tiara', requirement: "Tiara base: 0 Str / 0 Dex / level 52; Kira's Guardian requires level 77", ...noReqItem }),
  ]),
]
