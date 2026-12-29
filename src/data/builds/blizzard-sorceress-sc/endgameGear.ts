import type { EndgameGearOption, EndgameGearSlot, GearSlot, GearTier, SourceRef } from '../types'
import { SOURCE, src, ts } from './sources'
import { baseRequirement, runewordRequirement } from '../itemRequirements'
import { uniqueSetRequirement } from '../uniqueSetRequirements'
import { findRunewordById } from '../../runes/runewords'

const leveling = (): SourceRef => src(SOURCE.maxrollLeveling)
const maxroll = (): SourceRef => src(SOURCE.maxrollBlizzard)
const guide = (minutes: number, seconds: number): SourceRef =>
  src(SOURCE.blizzardGuide, ts(minutes, seconds))
const nightmare = (minutes: number, seconds: number): SourceRef =>
  src(SOURCE.nightmare, ts(minutes, seconds))
const hell = (minutes: number, seconds: number): SourceRef =>
  src(SOURCE.hell, ts(minutes, seconds))
const rotwNormal = (minutes: number, seconds: number): SourceRef =>
  src(SOURCE.rotwNormal, ts(minutes, seconds))
const rotwNightmare = (minutes: number, seconds: number): SourceRef =>
  src(SOURCE.rotwNightmare, ts(minutes, seconds))
const rotwHell = (minutes: number, seconds: number): SourceRef =>
  src(SOURCE.rotwHell, ts(minutes, seconds))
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

const craftedReq = 'Crafted item: no Strength or Dexterity requirement.'

const weapon = slot('weapon', 'Weapon', [
  opt('budget', 'Spirit', '+2 skills, mana, FCR and FHR; the cheap Softcore baseline.', [leveling(), guide(10, 54)], { base: '4-socket Crystal Sword', runewordId: 'spirit' }),
  opt('budget', 'Spectral Shard', '50% FCR and 10 all res on a Blade base, but needs 51 Dexterity.', [guide(11, 5), d2data()], { base: 'Blade', requirement: 'Blade base: 35 Str / 51 Dex / level 0; Spectral Shard requires level 25', requiredStrength: 35, requiredDexterity: 51 }),
  opt('budget', 'Suicide Branch', '+1 skills, 50% FCR, 10 all res and 40 life on a cheap wand.', [guide(11, 10), d2data()], { base: 'Burnt Wand', requirement: 'Burnt Wand base: 25 Str / level 19; Suicide Branch requires level 33', requiredStrength: 25 }),
  opt('mid', 'The Oculus', '+3 skills, 30% FCR, 20 all res and magic find; dangerous on Hardcore.', [guide(8, 45), maxroll(), d2data()], { base: 'Swirling Crystal', requirement: 'No Strength or Dexterity requirement; The Oculus requires level 42', requiredStrength: 0, requiredDexterity: 0 }),
  opt('mid', 'Heart of the Oak', '+3 skills, 40% FCR and resistances on a Flail base.', [maxroll(), d2data()], { base: 'Flail', runewordId: 'heart-of-the-oak' }),
  opt('best', "Death's Fathom", '+3 skills, 20% FCR and +15 to 30% cold damage; best in slot weapon.', [maxroll(), guide(7, 29), d2data()], { base: 'Dimensional Shard', requirement: "Dimensional Shard base: no Strength or Dexterity requirement / level 66; Death's Fathom requires level 73", requiredStrength: 0, requiredDexterity: 0 }),
  opt('best', 'Obsession', '+4 skills, 65% FCR, 60% FHR and 60 to 70 all res on a 6-socket staff.', [maxroll(), d2data()], { base: 'Archon Staff', runewordId: 'obsession', requirement: '6-socket Archon Staff base: 34 Str / level 66; Obsession requires level 69', requiredStrength: 34 }),
])

const offhand = slot('offhand', 'Shield', [
  opt('budget', "Ancient's Pledge", '43 to 48 all res in a Kite Shield with no movement penalty.', [leveling(), guide(12, 41)], { base: '3-socket Kite Shield', runewordId: 'ancients-pledge' }),
  opt('budget', 'Rhyme', 'Cannot Be Frozen and 25 all res on a cheap shield; optional without a block target.', [maxroll(), guide(13, 1)], { base: '2-socket Bone Shield', runewordId: 'rhyme' }),
  opt('mid', "Moser's Blessed Circle", '63 all res with two perfect diamonds and 25% block on a Round Shield.', [nightmare(107, 4), d2data()], { base: 'Round Shield', requirement: "Round Shield base: 53 Str / level 25; Moser's Blessed Circle requires level 31", requiredStrength: 53 }),
  opt('mid', 'Lidless Wall', '+1 skills, 20% FCR and mana when resistances are already covered.', [maxroll(), d2data()], { unique: 'Lidless Wall' }),
  opt('best', 'Spirit Monarch', '+2 skills, FCR, FHR and mana; Monarch base costs 156 Strength.', [guide(6, 10), rotwNightmare(16, 33), d2data()], { base: '4-socket Monarch', runewordId: 'spirit', requirement: 'Monarch base: 156 Str / level 54; Spirit runes require level 25', requiredStrength: 156 }),
  opt('best', 'Stormshield', 'Damage reduction, cold and lightning res and 35% block; a Hardcore block pick.', [maxroll(), d2data()], { unique: 'Stormshield' }),
])

const helm = slot('helm', 'Helmet', [
  opt('budget', 'Lore', '+1 skills, +10 Energy and 30% lightning res on a 2-socket helm.', [leveling(), guide(13, 21)], { base: '2-socket helm', runewordId: 'lore' }),
  opt('budget', '3-socket helm with 15 all res jewel and perfect ruby or Ort', 'Cheap resistances while you wait for a skill helm.', [hell(80, 30), d2data()], { base: '3-socket helm' }),
  opt('budget', 'Rockstopper', 'Lightning, fire and cold res with 10% damage reduction and 30% FHR.', [maxroll(), d2data()], { unique: 'Rockstopper' }),
  opt('mid', 'Harlequin Crest', '+2 skills, life, mana, damage reduction and 50% magic find.', [maxroll(), guide(9, 22), d2data()], { unique: 'Harlequin Crest' }),
  opt('mid', 'Rare Diadem', '+2 skills, FCR and resistances on a 0 Strength circlet base.', [maxroll(), d2data()], { base: 'Diadem' }),
  opt('best', "Nightwing's Veil", '+2 skills, +8 to 15% cold damage and half freeze; -50% requirements.', [maxroll(), guide(7, 32), d2data()], { base: 'Spired Helm', requirement: "Spired Helm base: 192 Str / level 59, reduced 50% to 96 Str; Nightwing's Veil requires level 67", requiredStrength: 96 }),
  opt('best', 'Crown of Ages', 'Damage reduction, 20 to 30 all res and sockets at a high Strength cost.', [maxroll(), d2data()], { unique: 'Crown of Ages' }),
])

const body = slot('body', 'Body armor', [
  opt('budget', 'Stealth', '25% FCR, 25% faster run/walk and 25% FHR for two cheap runes.', [leveling(), maxroll()], { base: '2-socket body armor', runewordId: 'stealth' }),
  opt('budget', 'Smoke', '50 all res and 20% FHR on a cheap 2-socket base.', [maxroll(), guide(11, 35)], { base: '2-socket body armor', runewordId: 'smoke' }),
  opt('budget', 'Heavenly Garb', '+1 skills, 10 all res, mana regen and +15 Energy on a Light Plate.', [guide(11, 48), d2data()], { base: 'Light Plate', requirement: 'Light Plate base: 41 Str / level 0; Heavenly Garb requires level 29', requiredStrength: 41 }),
  opt('mid', 'Skin of the Vipermagi', '+1 skills, 30% FCR and 20 to 35 all res on a cheap armor upgrade.', [maxroll(), guide(11, 48), d2data()], { unique: 'Skin of the Vipermagi' }),
  opt('mid', "Skullder's Ire", '+1 skills and magic find for a Magic Find setup.', [maxroll(), d2data()], { unique: "Skullder's Ire" }),
  opt('mid', "Que-Hegan's Wisdom", '+1 skills, 20% FCR, FHR and mana per kill on a Mage Plate.', [maxroll(), d2data()], { base: 'Mage Plate', requirement: "Mage Plate base: 55 Str / level 25; Que-Hegan's Wisdom requires level 51", requiredStrength: 55 }),
  opt('best', 'Chains of Honor', '+2 skills, 65 all res and Strength on a Dusk Shroud.', [maxroll(), guide(7, 36), d2data()], { base: '4-socket Dusk Shroud', runewordId: 'chains-of-honor', requirement: 'Dusk Shroud base: 77 Str / level 49; Chains of Honor requires level 63', requiredStrength: 77 }),
  opt('best', "Ormus' Robes", '+3 skills, 20% FCR and extra cold skill damage on a Dusk Shroud.', [maxroll(), d2data()], { base: 'Dusk Shroud', requirement: "Dusk Shroud base: 77 Str / level 49; Ormus' Robes requires level 75", requiredStrength: 77 }),
])

const gloves = slot('gloves', 'Gloves', [
  opt('budget', 'Shopped resistance gloves', 'Heavy Gloves with resistances and life are cheap and need no stats.', [maxroll(), hell(1, 50)], { base: 'Heavy Gloves' }),
  opt('budget', 'Bloodfist', '40 life, 30% FHR and 10% IAS on a cheap glove.', [maxroll(), guide(14, 18), d2data()], { unique: 'Bloodfist' }),
  opt('mid', 'Magefist', '20% FCR and +1 fire skills on Light Gauntlets.', [maxroll(), guide(14, 3), d2data()], { unique: 'Magefist' }),
  opt('mid', 'Chance Guards', '25 to 40% magic find and gold on cheap gloves.', [maxroll(), d2data()], { unique: 'Chance Guards' }),
  opt('best', "Trang-Oul's Claws", '20% FCR and 30% cold res on Heavy Bracers.', [maxroll(), guide(7, 46), d2data()], { unique: "Trang-Oul's Claws" }),
  opt('best', 'Magic FCR gloves with resistances', '20% FCR plus resistances or stats on a magic glove; Light Gauntlets need 45 Strength.', [guide(14, 11), maxroll()], { base: 'Light Gauntlets', requirement: 'Light Gauntlets base: 45 Str / level 0; magic gloves have no extra level requirement', requiredStrength: 45 }),
])

const belt = slot('belt', 'Belt', [
  opt('budget', 'Nightsmoke', '10 all res, mana and damage taken goes to mana on a Belt base.', [maxroll(), d2data()], { base: 'Belt', requirement: 'Belt base: 25 Str / level 0; Nightsmoke requires level 20', requiredStrength: 25 }),
  opt('budget', 'Goldwrap', '10% IAS, magic find and gold on a Heavy Belt.', [maxroll(), d2data()], { unique: 'Goldwrap' }),
  opt('budget', 'Shopped life and resistance belt', 'Vendor belts with life and resistances; a 3-row belt carries mana and rejuvenation potions.', [leveling(), hell(1, 50)], { base: 'Belt', requirement: 'Belt base: 25 Str / level 0', requiredStrength: 25 }),
  opt('mid', 'String of Ears', 'Life leech, damage reduction and FHR on a Demonhide Sash.', [maxroll(), d2data()], { unique: 'String of Ears' }),
  opt('mid', 'Snowclash', '+2 Blizzard, cold absorb and cold max res on a Battle Belt.', [maxroll(), d2data()], { base: 'Battle Belt', requirement: 'Battle Belt base: 88 Str / level 25; Snowclash requires level 42', requiredStrength: 88 }),
  opt('mid', "Tal Rasha's Fine-Spun Cloth", 'Resistances, magic find and life on a Mesh Belt with other Tal Rasha pieces.', [maxroll(), d2data()], { base: 'Mesh Belt', requirement: "Mesh Belt base: 58 Str / level 25; Tal Rasha's Fine-Spun Cloth requires level 53", requiredStrength: 58 }),
  opt('mid', "Verdungo's Hearty Cord", 'Life, Vitality, FHR and damage reduction on a Mithril Coil.', [maxroll(), d2data()], { unique: "Verdungo's Hearty Cord" }),
  opt('best', 'Arachnid Mesh', '+1 skills, 20% FCR and mana; key endgame cast rate piece.', [maxroll(), guide(8, 2), d2data()], { unique: 'Arachnid Mesh' }),
])

const boots = slot('boots', 'Boots', [
  opt('budget', 'Shopped faster run/walk boots', 'Heavy Boots with resistances and 30% faster run/walk are cheap resist carriers.', [maxroll(), hell(1, 50)], { base: 'Heavy Boots' }),
  opt('budget', "Hsarus' Iron Heel", '20% faster run/walk and 25% fire res on a cheap boot.', [maxroll(), guide(14, 29), d2data()], { unique: "Hsarus' Iron Heel" }),
  opt('budget', 'Infernostride', '20% faster run/walk, fire res and extra gold on Demonhide Boots.', [maxroll(), guide(14, 29), d2data()], { base: 'Demonhide Boots', requirement: 'Demonhide Boots base: 20 Str / level 24; Infernostride requires level 29', requiredStrength: 20 }),
  opt('budget', 'Waterwalk', 'Faster run/walk, life, Dexterity and fire res on Sharkskin Boots.', [maxroll(), d2data()], { unique: 'Waterwalk' }),
  opt('mid', 'Silkweave', '30% faster run/walk, mana per kill and mana on Mesh Boots.', [maxroll(), d2data()], { base: 'Mesh Boots', requirement: 'Mesh Boots base: 65 Str / level 25; Silkweave requires level 36', requiredStrength: 65 }),
  opt('mid', 'War Traveler', 'Magic find, damage and stats for a Magic Find setup.', [maxroll(), d2data()], { unique: 'War Traveler' }),
  opt('best', 'Sandstorm Trek', 'FHR, Strength, Vitality and poison res on Scarabshell Boots.', [maxroll(), guide(8, 2), d2data()], { base: 'Scarabshell Boots', requirement: 'Scarabshell Boots base: 91 Str / level 49; Sandstorm Trek requires level 64', requiredStrength: 91 }),
  opt('best', 'Marrowwalk', '+1 to 2 skills, faster run/walk and half freeze on Boneweave Boots.', [maxroll(), d2data()], { base: 'Boneweave Boots', requirement: 'Boneweave Boots base: 118 Str / level 54; Marrowwalk requires level 66', requiredStrength: 118 }),
])

const amulet = slot('amulet', 'Amulet', [
  opt('budget', 'Rare life and resistance amulet', 'Life, resistances and skills on a rare amulet while you wait for a target piece.', [maxroll(), leveling()], { requirement: 'Amulet: no Strength or Dexterity requirement.', requiredStrength: 0, requiredDexterity: 0 }),
  opt('budget', 'Prismatic Amulet (crafted)', '16 all res from a magic amulet and perfect gems if resistances are short.', [maxroll(), hell(14, 0)], { requirement: craftedReq }),
  opt('budget', 'The Eye of Etlich', '+1 skills, cold damage, life leech and a small light radius.', [maxroll(), d2data()], { requirement: 'No Strength or Dexterity requirement; The Eye of Etlich requires level 15', requiredStrength: 0, requiredDexterity: 0 }),
  opt('mid', 'Caster Crafted Amulet', '+2 skills or FCR with resistances and life on a crafted amulet.', [maxroll()], { requirement: craftedReq }),
  opt('mid', 'Magic +2 Sorceress or cold skills amulet with FCR', 'Skills and cast rate; one of the cheapest ways to finish 105% FCR.', [maxroll()], { requirement: 'Amulet: no Strength or Dexterity requirement.', requiredStrength: 0, requiredDexterity: 0 }),
  opt('best', "Mara's Kaleidoscope", '+2 skills, 20 to 30 all res and stats.', [maxroll(), d2data()], { unique: "Mara's Kaleidoscope" }),
  opt('best', "Tal Rasha's Adjudication", '+2 Sorceress skills, 33% lightning res, life and mana with other Tal Rasha pieces.', [maxroll(), d2data()], { requirement: "No Strength or Dexterity requirement; Tal Rasha's Adjudication requires level 67", requiredStrength: 0, requiredDexterity: 0 }),
])

const rings = slot('ring', 'Rings', [
  opt('budget', '10% FCR rare or magic ring', 'Cast rate and resistances on a cheap ring.', [leveling(), guide(9, 39)], { requirement: 'Ring: no Strength or Dexterity requirement.', requiredStrength: 0, requiredDexterity: 0 }),
  opt('budget', 'Nagelring', '15 to 30% magic find on a cheap ring.', [guide(9, 39), d2data()], { requirement: 'No Strength or Dexterity requirement; Nagelring requires level 7', requiredStrength: 0, requiredDexterity: 0 }),
  opt('mid', 'Stone of Jordan', '+1 skills and big mana.', [maxroll(), d2data()], { unique: 'Stone of Jordan' }),
  opt('mid', "Bul-Kathos' Wedding Band", '+1 skills, life and life leech.', [maxroll(), d2data()], { unique: "Bul-Kathos' Wedding Band" }),
  opt('mid', 'Opalvein or Sling', '10% FCR with resistances or magic find and mana on D2R rings.', [maxroll(), d2data()], { requirement: 'No Strength or Dexterity requirement; Opalvein and Sling require level 50', requiredStrength: 0, requiredDexterity: 0 }),
  opt('best', 'Two Stone of Jordan', '+2 skills and double mana for the standard endgame setup.', [maxroll(), d2data()], { requirement: 'No Strength or Dexterity requirement; Stone of Jordan requires level 29', requiredStrength: 0, requiredDexterity: 0 }),
])

const charms = slot('charms', 'Charms', [
  opt('budget', 'Life and resistance small charms', 'Resist, life and mana small charms fill the gaps while you level.', [maxroll(), leveling()], { requirement: 'Small charm: no Strength or Dexterity requirement.', requiredStrength: 0, requiredDexterity: 0 }),
  opt('budget', "Gheed's Fortune", 'Experience, gold and magic find on one charm.', [maxroll(), d2data()], { unique: "Gheed's Fortune" }),
  opt('mid', 'Cold skill grand charms of Vita', '+1 cold skills with life is the endgame damage charm.', [maxroll()], { requirement: 'Grand charm: no Strength or Dexterity requirement.', requiredStrength: 0, requiredDexterity: 0 }),
  opt('best', 'Hellfire Torch', 'Sorceress torch adds skills, stats and resistances at level 75.', [maxroll(), d2data()], { unique: 'Hellfire Torch' }),
  opt('best', 'Annihilus', 'Skills, stats, resistances and experience at level 70.', [maxroll(), d2data()], { unique: 'Annihilus' }),
  opt('best', 'Cold Rupture', 'Breaks all cold immunities to 95% res and makes max Cold Mastery worth it.', [maxroll(), d2data()], { requirement: 'No Strength or Dexterity requirement; Cold Rupture requires level 75', requiredStrength: 0, requiredDexterity: 0 }),
])

const weaponSwap = slot('weapon-swap', 'Weapon swap', [
  opt('budget', 'Wand of Lower Resistance', 'Lower Resist charges help on bosses and tanky monsters; shop in Nightmare.', [leveling(), nightmare(87, 40)], { requirement: 'No Strength or Dexterity requirement; shop wands in Nightmare before level 36.', requiredStrength: 0, requiredDexterity: 0 }),
  opt('budget', 'Gull', '100% magic find on a 0 Strength dagger for the last hit.', [maxroll(), d2data()], { requirement: 'Dagger base: no Strength or Dexterity requirement / level 0; Gull requires level 4', requiredStrength: 0, requiredDexterity: 0 }),
  opt('mid', 'Blade of Ali Baba', 'Magic find and gold on a Tulwar for a Magic Find swap.', [maxroll(), d2data()], { requirement: 'Tulwar base: 70 Str / 42 Dex / level 25; Blade of Ali Baba requires level 35', requiredStrength: 70, requiredDexterity: 42 }),
  opt('mid', 'Call to Arms', 'Battle Command and Battle Orders on swap for more life and skills.', [maxroll(), guide(10, 41), d2data()], { base: '4-socket Crystal Sword', runewordId: 'call-to-arms' }),
  opt('best', 'Call to Arms and Spirit Monarch', 'Call to Arms buffs plus a Spirit Monarch on swap for +2 skills when you have 156 Strength.', [maxroll()], { requirement: '4-socket Crystal Sword base: 43 Str; Call to Arms requires level 57; Monarch base: 156 Str / level 54; Spirit requires level 25', requiredStrength: 156 }),
])

export const PLAYER_GEAR: EndgameGearSlot[] = [weapon, offhand, helm, body, gloves, belt, boots, amulet, rings, charms, weaponSwap]

export const MERC_GEAR: EndgameGearSlot[] = [
  slot('merc-weapon', 'Mercenary weapon', [
    opt('budget', 'Insight', 'Meditation aura ends mana problems; Bill, Partizan or Halberd work early.', [leveling(), maxroll(), rotwNormal(118, 23)], { base: '4-socket Bill', requirement: 'Bill base: 95 Str / level 25; Insight requires level 27', requiredStrength: 95 }),
    opt('mid', "Reaper's Toll", 'Decrepify slows and breaks physical resistance; high damage and life leech.', [maxroll(), guide(16, 20), d2data()], { base: 'Thresher', requirement: "Thresher base: 152 Str / 118 Dex / level 53; Reaper's Toll requires level 75", requiredStrength: 152, requiredDexterity: 118 }),
    opt('mid', 'Obedience', '40% crushing blow, stats and 20 to 30 all res; requirements are reduced 20%.', [hell(68, 47), rotwHell(75, 7), d2data()], { base: '4-socket Thresher', requirement: 'Thresher base: 152 Str / 118 Dex / level 53; Obedience requires level 41', requiredStrength: 152, requiredDexterity: 118 }),
    opt('best', 'Infinity', 'Conviction breaks some cold immunities; use Insight instead if you equip Cold Rupture.', [maxroll(), d2data()], { base: '4-socket Thresher', requirement: 'Thresher base: 152 Str / 118 Dex / level 53; Infinity requires level 63', requiredStrength: 152, requiredDexterity: 118 }),
  ]),
  slot('merc-armor', 'Mercenary armor', [
    opt('budget', 'Smoke', '50 all res and 20% FHR on a cheap body armor.', [maxroll(), guide(16, 20)], { base: '2-socket body armor', runewordId: 'smoke' }),
    opt('mid', 'Treachery', 'Fade procs, IAS and damage reduction for the mercenary.', [maxroll(), d2data()], { base: '3-socket body armor', runewordId: 'treachery' }),
    opt('mid', 'Duress', 'Crushing blow, Open Wounds and resistances for cheap.', [maxroll(), d2data()], { base: '3-socket body armor', runewordId: 'duress' }),
    opt('mid', "Duriel's Shell", 'Cannot Be Frozen, resistances, life and Strength on a Cuirass.', [maxroll(), d2data()], { base: 'Cuirass', requirement: "Cuirass base: 65 Str / level 25; Duriel's Shell requires level 41", requiredStrength: 65 }),
    opt('best', 'Fortitude', '300% enhanced damage and resistances; the top mercenary armor.', [maxroll(), d2data()], { base: '4-socket body armor', runewordId: 'fortitude' }),
  ]),
  slot('merc-helm', 'Mercenary helmet', [
    opt('budget', 'Bulwark', 'Life leech, damage reduction, replenish life and Vitality from cheap runes.', [maxroll(), d2data()], { base: '3-socket Winged Helm', requirement: 'Winged Helm base: 115 Str / level 25; Bulwark requires level 35', requiredStrength: 115 }),
    opt('budget', 'Rockstopper', 'Resistances, damage reduction and FHR on a cheap helm.', [maxroll(), d2data()], { unique: 'Rockstopper' }),
    opt('mid', "Tal Rasha's Horadric Crest", 'Life, mana, all res and life and mana leech on a Death Mask.', [maxroll(), d2data()], { unique: "Tal Rasha's Horadric Crest" }),
    opt('mid', 'Vampire Gaze', 'Damage reduction and dual leech on a Grim Helm.', [maxroll(), d2data()], { base: 'Grim Helm', requirement: 'Grim Helm base: 58 Str / level 25; Vampire Gaze requires level 41', requiredStrength: 58 }),
    opt('mid', 'Stealskull', 'Life and mana leech, IAS, FHR and magic find on a Casque.', [maxroll(), d2data()], { base: 'Casque', requirement: 'Casque base: 59 Str / level 25; Stealskull requires level 35', requiredStrength: 59 }),
    opt('best', "Andariel's Visage", 'Life leech, IAS, +2 skills and poison res; socket a Ral rune for fire res.', [maxroll(), d2data()], { unique: "Andariel's Visage" }),
  ]),
]
