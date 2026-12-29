import type { EndgameGearOption, EndgameGearSlot, GearSlot, GearTier, SourceRef } from '../types'
import { SOURCE, src } from './sources'
import { runewordRequirement } from '../itemRequirements'
import { uniqueSetRequirement } from '../uniqueSetRequirements'
import { findRunewordById } from '../../runes/runewords'

const leveling = (): SourceRef => src(SOURCE.maxrollLeveling)
const maxroll = (): SourceRef => src(SOURCE.maxrollNova)
const nightmare = (at: number): SourceRef => src(SOURCE.nightmare, at)
const d2data = (): SourceRef => src(SOURCE.d2data)

interface OptExtra {
  base?: string
  runewordId?: string
  sockets?: number
  requirement?: string
  requiredStrength?: number
  requiredDexterity?: number
  unique?: string | string[]
}

function opt(tier: GearTier, item: string, why: string, sources: SourceRef[], extra: OptExtra): EndgameGearOption {
  const sockets = extra.sockets ?? (extra.runewordId ? findRunewordById(extra.runewordId)?.sockets : undefined)
  let req: { requirement: string; requiredStrength?: number; requiredDexterity?: number }
  if (extra.requirement) {
    req = {
      requirement: extra.requirement,
      ...(extra.requiredStrength !== undefined ? { requiredStrength: extra.requiredStrength } : {}),
      ...(extra.requiredDexterity !== undefined ? { requiredDexterity: extra.requiredDexterity } : {}),
    }
  } else if (extra.unique) {
    req = uniqueSetRequirement(extra.unique)
  } else if (extra.runewordId) {
    req = runewordRequirement(extra.base, extra.runewordId, sockets)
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
const noRingReq = 'Ring: no Strength or Dexterity requirement.'
const noAmuletReq = 'Amulet: no Strength or Dexterity requirement.'
const smallCharmReq = 'Small charm: no Strength or Dexterity requirement.'
const grandCharmReq = 'Grand charm: no Strength or Dexterity requirement.'

const weapon = slot('weapon', 'Weapon', [
  opt('budget', 'Spirit', '+2 skills, mana, FCR and FHR in the cheapest 4-socket sword; Crystal Sword 43 Strength, Broad Sword 48, Long Sword 55/39.', [leveling(), maxroll(), d2data()], { base: '4-socket Crystal Sword', runewordId: 'spirit' }),
  opt('budget', 'The Oculus', '+3 sorceress skills, 30% FCR, 20 all res, +20 Vitality and Energy and 50% magic find; the Nightmare Mephisto goal.', [maxroll(), nightmare(3172), d2data()], { base: 'Swirling Crystal', requirement: 'Swirling Crystal base: 0 Str / 0 Dex / level 37; The Oculus requires level 42', requiredStrength: 0, requiredDexterity: 0 }),
  opt('mid', 'Crescent Moon', '-35% to enemy lightning resistance; self-wield only and it costs FCR so find cast rate elsewhere.', [maxroll(), d2data()], { base: '3-socket Crystal Sword', requirement: '3-socket sword base: Crystal Sword 43 Str or Broad Sword 48 Str; Crescent Moon requires level 47 (Um rune level 47)', requiredStrength: 43 }),
  opt('mid', "Eschuta's Temper", '+1 to 3 sorceress skills, 40% FCR, +10 to 20% lightning damage and +20 to 30 Energy.', [maxroll(), d2data()], { base: 'Eldritch Orb', requirement: "Eldritch Orb base: 0 Str / 0 Dex / level 50; Eschuta's Temper requires level 72", requiredStrength: 0, requiredDexterity: 0 }),
  opt('mid', 'Heart of the Oak', '+3 skills, 40% FCR, 30 to 40 all res and +15% maximum mana; a staff base keeps Dexterity at base 25.', [maxroll(), d2data()], { base: 'Battle Staff', runewordId: 'heart-of-the-oak', requirement: 'Battle Staff base: 0 Str / 0 Dex / level 0; Heart of the Oak requires level 55', requiredStrength: 0, requiredDexterity: 0 }),
  opt('best', 'Infinity', 'Level 12 Conviction and -45 to 55% enemy lightning resistance on a two-handed Scythe; no off-hand shield with it.', [maxroll(), d2data()], { base: '4-socket Scythe', runewordId: 'infinity', requirement: 'Scythe base: 41 Str / 41 Dex / level 0; Infinity requires level 63', requiredStrength: 41, requiredDexterity: 41 }),
  opt('best', 'Infinity (Voulge base)', 'Dexterity-free polearm base for self-wield Infinity; 50 Strength and 0 Dexterity keeps base 25 Dexterity.', [maxroll(), d2data()], { base: '4-socket Voulge', runewordId: 'infinity', requirement: 'Voulge base: 50 Str / 0 Dex / level 0; Infinity requires level 63', requiredStrength: 50, requiredDexterity: 0 }),
])

const offhand = slot('offhand', 'Shield', [
  opt('budget', 'Splendor', '+1 skills, 10% FCR and 20 mana on a cheap 2-socket shield; Bone Shield 25 Strength, Round Shield 53, Grim Shield 58.', [maxroll(), d2data()], { base: '2-socket shield', requirement: 'Bone Shield 25 Str / Round Shield 53 Str / Grim Shield 58 Str; Splendor requires level 37 (Lum rune level 37)', requiredStrength: 25 }),
  opt('budget', "Ancient's Pledge", '43 cold res and 48 fire, lightning and poison res in a 3-socket Kite Shield; Large Shield 34 Strength is the cheap base.', [leveling(), maxroll(), d2data()], { base: '3-socket Kite Shield', runewordId: 'ancients-pledge' }),
  opt('budget', 'Lidless Wall', '+1 skills, 20% FCR, +10 Energy, 10% maximum mana and 3 to 5 mana per kill when resistances are covered.', [maxroll(), nightmare(3172), d2data()], { unique: 'Lidless Wall' }),
  opt('mid', 'Spirit Monarch', '+2 skills, 25 to 35% FCR, 55% FHR, +22 Vitality, +89 to 112 mana and 35 cold, lightning and poison res; the Monarch costs 156 Strength and level 54.', [maxroll(), d2data()], { base: '4-socket Monarch', runewordId: 'spirit', requirement: '4-socket Monarch base: 156 Str / level 54; Spirit requires level 25', requiredStrength: 156 }),
  opt('best', 'Stormshield', '35% damage reduction, 25 or 35% block, cold res 60 and lightning res 25; the Hardcore and swap shield.', [maxroll(), d2data()], { base: 'Monarch', requirement: 'Monarch base: 156 Str / level 54; Stormshield requires level 73', requiredStrength: 156 }),
])

const helm = slot('helm', 'Helmet', [
  opt('budget', 'Lore', '+1 skills, +10 Energy, 30% lightning res and +2 mana per kill on a 2-socket helm.', [leveling(), d2data()], { base: '2-socket helm', runewordId: 'lore' }),
  opt('budget', 'Gemmed Cap with Ral or Tir', 'Ral gives fire resist and Tir gives mana per kill on a 0 Strength Cap.', [leveling(), d2data()], { base: '2-socket Cap', requirement: 'Cap base: 0 Str / 0 Dex / level 0', requiredStrength: 0, requiredDexterity: 0 }),
  opt('budget', 'Temper', 'Fire resist and absorb with 20% FHR, +10 Vitality and +5% maximum life on a 3-socket helm.', [maxroll(), d2data()], { base: '3-socket helm', runewordId: 'temper' }),
  opt('budget', 'Ground', 'Lightning resist and absorb with 20% FHR, +10 Vitality and +5% maximum life on a 3-socket helm.', [maxroll(), d2data()], { base: '3-socket helm', runewordId: 'ground' }),
  opt('mid', 'Harlequin Crest', '+2 skills, 50% magic find, +2 all stats, 10% damage reduction and life and mana per level.', [maxroll(), d2data()], { unique: 'Harlequin Crest' }),
  opt('mid', 'Coven', '+1 skills, 20% FCR, +10 Vitality, 26 to 40% magic find and 30% fire res on a 3-socket helm; RotW runeword, optional on d2r.', [maxroll(), d2data()], { base: '3-socket helm', requirement: '3-socket helm: Base varies for 3 sockets: Mask 23, Crown 55, Great Helm 63, Winged Helm 115 Str; Coven requires level 51', sockets: 3 }),
  opt('mid', 'Veil of Steel', '+2 skills, +15 Strength and Vitality, 50 all res and 15 to 25% damage reduction, but 192 Strength is off-plan.', [maxroll(), d2data()], { unique: 'Veil of Steel' }),
  opt('mid', 'Rare Diadem', '+2 skills, FCR and resistances on a 0 Strength and 0 Dexterity Diadem base at level 64.', [maxroll(), d2data()], { base: 'Diadem', requirement: 'Diadem base: 0 Str / 0 Dex / level 64; rare items have no extra level requirement', requiredStrength: 0, requiredDexterity: 0 }),
  opt('best', "Griffon's Eye", '+1 skills, 25% FCR, -15 to -20% enemy lightning resistance and +10 to 15% lightning damage.', [maxroll(), d2data()], { unique: "Griffon's Eye" }),
])

const body = slot('body', 'Body armor', [
  opt('budget', 'Stealth', '25% FCR, 25% faster run/walk, 25% FHR, 15% mana regen and 30% poison res for two cheap runes.', [leveling(), maxroll(), d2data()], { base: '2-socket body armor', runewordId: 'stealth' }),
  opt('budget', 'Smoke', '50 all res and 20% FHR on a cheap 2-socket body armor.', [maxroll(), d2data()], { base: '2-socket body armor', runewordId: 'smoke' }),
  opt('budget', 'Skin of the Vipermagi', '+1 skills, 30% FCR, 20 to 35 all res and magic damage reduction on a cheap armor upgrade.', [maxroll(), d2data()], { unique: 'Skin of the Vipermagi' }),
  opt('mid', "Ormus' Robes", '+3 to a random sorceress skill, 20% FCR and +10 to 15% lightning damage on a Dusk Shroud.', [maxroll(), d2data()], { base: 'Dusk Shroud', requirement: "Dusk Shroud base: 77 Str / level 49; Ormus' Robes requires level 75", requiredStrength: 77 }),
  opt('best', 'Chains of Honor', '+2 skills, +20 Strength, 65 all res, 8% damage reduction and 25% magic find on a Dusk Shroud or Archon Plate.', [maxroll(), d2data()], { base: '4-socket Dusk Shroud', runewordId: 'chains-of-honor', requirement: 'Dusk Shroud base: 77 Str / level 49; Chains of Honor requires level 63', requiredStrength: 77 }),
])

const gloves = slot('gloves', 'Gloves', [
  opt('budget', 'Shopped resistance gloves', 'Heavy Gloves with resistances and life are cheap and need no stats.', [maxroll(), leveling()], { base: 'Heavy Gloves', requirement: 'Heavy Gloves base: 0 Str / 0 Dex / level 0', requiredStrength: 0, requiredDexterity: 0 }),
  opt('budget', 'Chance Guards', '25 to 40% magic find and gold on a chain glove.', [maxroll(), d2data()], { unique: 'Chance Guards' }),
  opt('mid', 'Magefist', '20% FCR, +1 fire skills and 25% mana regen on Light Gauntlets.', [maxroll(), d2data()], { unique: 'Magefist' }),
  opt('mid', "Trang-Oul's Claws", '20% FCR and 30% cold res on Heavy Bracers.', [maxroll(), d2data()], { unique: "Trang-Oul's Claws" }),
  opt('best', 'Frostburn', '+40% maximum mana; the Energy Shield mana pick on Gauntlets, but 60 Strength.', [maxroll(), d2data()], { base: 'Gauntlets', requirement: 'Gauntlets base: 60 Str / level 0; Frostburn requires level 29', requiredStrength: 60 }),
  opt('best', 'Magic FCR gloves with resistances', '20% FCR plus resistances or stats on a magic glove; Light Gauntlets need 45 Strength.', [maxroll(), d2data()], { base: 'Light Gauntlets', requirement: 'Light Gauntlets base: 45 Str / level 0; magic gloves have no extra level requirement', requiredStrength: 45 }),
])

const belt = slot('belt', 'Belt', [
  opt('budget', 'Shopped life and resistance belt', 'Vendor belts with life and resistances; a 3-row belt carries mana and rejuvenation potions.', [leveling(), maxroll()], { base: 'Belt', requirement: 'Belt base: 25 Str / level 0', requiredStrength: 25 }),
  opt('budget', 'Goldwrap', '30% magic find and 10% IAS on a Heavy Belt.', [maxroll(), d2data()], { unique: 'Goldwrap' }),
  opt('budget', 'String of Ears', '10 to 15% damage reduction, 6 to 8% life leech and magic damage reduction on a Demonhide Sash.', [maxroll(), d2data()], { unique: 'String of Ears' }),
  opt('budget', "Tal Rasha's Fine-Spun Cloth", '10 to 15% magic find, +30 mana, +20 Dexterity and 37% damage taken goes to mana on a Mesh Belt.', [maxroll(), d2data()], { base: 'Mesh Belt', requirement: "Mesh Belt base: 58 Str / level 25; Tal Rasha's Fine-Spun Cloth requires level 53", requiredStrength: 58 }),
  opt('mid', "Verdungo's Hearty Cord", '10 to 15% damage reduction, +30 to 40 Vitality and 10% FHR on a Mithril Coil.', [maxroll(), d2data()], { unique: "Verdungo's Hearty Cord" }),
  opt('mid', 'Caster Crafted Belt', 'FCR or life and resistances on a crafted belt while you wait for a target piece.', [maxroll()], { requirement: craftedReq, requiredStrength: 0, requiredDexterity: 0 }),
  opt('mid', "Gheed's Wager", '10 to 20% FCR, FHR and faster run/walk, 5 to 15 all res and magic pierce on a Troll Belt.', [maxroll(), d2data()], { base: 'Troll Belt', requirement: "Troll Belt base: 151 Str / level 62; Gheed's Wager requires level 71", requiredStrength: 151 }),
  opt('best', 'Arachnid Mesh', '+1 skills, 20% FCR and +5% maximum mana on a Spiderweb Sash.', [maxroll(), d2data()], { unique: 'Arachnid Mesh' }),
])

const boots = slot('boots', 'Boots', [
  opt('budget', 'Shopped faster run/walk boots', 'Heavy Boots with resistances and faster run/walk are cheap resist carriers.', [maxroll(), leveling()], { base: 'Heavy Boots', requirement: 'Heavy Boots base: 18 Str / level 0', requiredStrength: 18 }),
  opt('budget', 'Waterwalk', 'Faster run/walk, life, Dexterity and fire res on Sharkskin Boots.', [maxroll(), d2data()], { unique: 'Waterwalk' }),
  opt('budget', 'Silkweave', '30% faster run/walk, 10% maximum mana and 5 mana per kill on Mesh Boots.', [maxroll(), d2data()], { base: 'Mesh Boots', requirement: 'Mesh Boots base: 65 Str / level 25; Silkweave requires level 36', requiredStrength: 65 }),
  opt('mid', 'War Traveler', '30 to 50% magic find, +10 Strength and Vitality and 25% faster run/walk on Battle Boots.', [maxroll(), d2data()], { unique: 'War Traveler' }),
  opt('best', 'Sandstorm Trek', '20% FHR and faster run/walk, +10 to 15 Strength and Vitality and 40 to 70 poison res on Scarabshell Boots.', [maxroll(), d2data()], { unique: 'Sandstorm Trek' }),
  opt('best', 'Caster Crafted Boots', 'Faster run/walk, FHR, resistances and mana on a crafted boot.', [maxroll()], { requirement: craftedReq, requiredStrength: 0, requiredDexterity: 0 }),
])

const amulet = slot('amulet', 'Amulet', [
  opt('budget', 'Caster Crafted Amulet', '+2 skills or FCR with resistances and life on a crafted amulet.', [maxroll(), leveling()], { requirement: craftedReq, requiredStrength: 0, requiredDexterity: 0 }),
  opt('budget', 'Rare life and resistance amulet', 'Life, resistances and skills on a rare amulet while you wait for a target piece.', [maxroll(), leveling()], { requirement: noAmuletReq, requiredStrength: 0, requiredDexterity: 0 }),
  opt('mid', 'Entropy Locket', '5 to 10% FCR, 25 to 40 lightning res, +10 to 15% maximum mana and magic damage reduction at level 54.', [maxroll(), d2data()], { requirement: 'Amulet base: no Strength or Dexterity requirement; Entropy Locket requires level 54', requiredStrength: 0, requiredDexterity: 0 }),
  opt('mid', "Tal Rasha's Adjudication", '+2 sorceress skills, 33 lightning res, 50 life and 42 mana at level 67.', [maxroll(), d2data()], { requirement: "Amulet base: no Strength or Dexterity requirement; Tal Rasha's Adjudication requires level 67", requiredStrength: 0, requiredDexterity: 0 }),
  opt('best', "Mara's Kaleidoscope", '+2 skills, 20 to 30 all res and +5 all stats.', [maxroll(), d2data()], { unique: "Mara's Kaleidoscope" }),
  opt('best', '+2 lightning skills rare or crafted amulet with FCR', 'Skills and cast rate; one of the cheapest ways to finish the next FCR breakpoint.', [maxroll()], { requirement: noAmuletReq, requiredStrength: 0, requiredDexterity: 0 }),
])

const rings = slot('ring', 'Rings', [
  opt('budget', '10% FCR rare or magic ring', 'Cast rate and resistances on a cheap ring.', [leveling(), maxroll()], { requirement: noRingReq, requiredStrength: 0, requiredDexterity: 0 }),
  opt('budget', 'Nagelring', '15 to 30% magic find on a cheap ring at level 7.', [maxroll(), d2data()], { requirement: 'Ring base: no Strength or Dexterity requirement; Nagelring requires level 7', requiredStrength: 0, requiredDexterity: 0 }),
  opt('budget', 'Resistance and life ring', 'Resistances, life and Strength on a rare ring.', [maxroll(), leveling()], { requirement: noRingReq, requiredStrength: 0, requiredDexterity: 0 }),
  opt('mid', 'The Stone of Jordan', '+1 all skills, +25% maximum mana and +20 mana at level 29.', [maxroll(), d2data()], { unique: 'Stone of Jordan' }),
  opt('mid', 'Opalvein', '10% FCR, 6 to 8 all res and 1 to 3 mana per kill at level 50.', [maxroll(), d2data()], { requirement: 'Ring base: no Strength or Dexterity requirement; Opalvein requires level 50', requiredStrength: 0, requiredDexterity: 0 }),
  opt('mid', 'Sling', '10% FCR, +10 to 15 Energy, 10 to 20% magic find and magic pierce at level 50.', [maxroll(), d2data()], { requirement: 'Ring base: no Strength or Dexterity requirement; Sling requires level 50', requiredStrength: 0, requiredDexterity: 0 }),
  opt('best', 'Two Stone of Jordan or one with an FCR and resistance rare ring', 'Two copies give +2 skills and a large mana pool; pair with an FCR rare ring if you need cast rate.', [maxroll(), d2data()], { requirement: 'Ring base: no Strength or Dexterity requirement; The Stone of Jordan requires level 29', requiredStrength: 0, requiredDexterity: 0 }),
])

const charms = slot('charms', 'Charms', [
  opt('budget', 'Life and resistance small charms', 'Resist, life and mana small charms fill the gaps while you level.', [maxroll(), leveling()], { requirement: smallCharmReq, requiredStrength: 0, requiredDexterity: 0 }),
  opt('budget', "Gheed's Fortune", '20 to 40% magic find, gold find and vendor prices at level 62.', [maxroll(), d2data()], { unique: "Gheed's Fortune" }),
  opt('mid', 'Sparking Grand Charm', '+1 lightning skills is the endgame damage grand charm.', [maxroll()], { requirement: grandCharmReq, requiredStrength: 0, requiredDexterity: 0 }),
  opt('mid', 'Shimmering or resistance grand charms', 'Resistance charms close the gap before Hell and free gear slots.', [maxroll()], { requirement: grandCharmReq, requiredStrength: 0, requiredDexterity: 0 }),
  opt('best', 'Crack of the Heavens', 'Sets lightning immunity to 95% and gives -70 to -90 lightning res so -x% enemy lightning resistance applies.', [maxroll(), d2data()], { unique: 'Crack of the Heavens' }),
  opt('best', 'Hellfire Torch', 'Sorceress torch adds +3 skills, stats and resistances at level 75.', [maxroll(), d2data()], { unique: 'Hellfire Torch' }),
  opt('best', 'Annihilus', '+1 skills, stats, resistances and experience at level 70.', [maxroll(), d2data()], { unique: 'Annihilus' }),
  opt('best', 'Sparking Grand Charm of Vita', '+1 lightning skills with life on a grand charm.', [maxroll()], { requirement: grandCharmReq, requiredStrength: 0, requiredDexterity: 0 }),
  opt('best', 'Small Charm of Good Luck with mana or resistances', 'The Magic Find variant fills inventory slots with these and puts an Ist rune in the armor instead of a Rainbow Facet.', [maxroll()], { requirement: smallCharmReq, requiredStrength: 0, requiredDexterity: 0 }),
])

const weaponSwap = slot('weapon-swap', 'Weapon swap', [
  opt('budget', 'Wand of Lower Resistance', 'Lower Resist charges help on bosses and tanky monsters; shop in Nightmare from level 30 and use from level 36.', [leveling(), nightmare(461), maxroll()], { requirement: 'Wand base: no Strength or Dexterity requirement; charges usable from level 36', requiredStrength: 0, requiredDexterity: 0 }),
  opt('mid', 'Memory', '+3 sorceress skills and an Energy Shield staff mod; keep it in the Horadric Cube to re-buff a level 9 Energy Shield.', [maxroll(), nightmare(2870)], { base: '4-socket staff', requirement: '4-socket staff base: Battle Staff 0 Str / level 0; Memory requires level 37 (Lum rune level 37)', requiredStrength: 0, requiredDexterity: 0 }),
  opt('best', 'Call to Arms', 'Battle Command and Battle Orders on swap for more life and skills; a 5-socket Crystal Sword must drop or use a 5-socket Flail.', [maxroll(), d2data()], { base: '5-socket Crystal Sword', runewordId: 'call-to-arms' }),
  opt('best', 'Call to Arms and Spirit Monarch', 'Battle Orders plus +2 skills from a Spirit Monarch on swap when you have 156 Strength.', [maxroll(), d2data()], { base: '5-socket Crystal Sword', requirement: '5-socket Crystal Sword base: 43 Str; Call to Arms requires level 57; Monarch base: 156 Str / level 54; Spirit requires level 25', requiredStrength: 156 }),
])

export const PLAYER_GEAR: EndgameGearSlot[] = [weapon, offhand, helm, body, gloves, belt, boots, amulet, rings, charms, weaponSwap]

export const MERC_GEAR: EndgameGearSlot[] = [
  slot('merc-weapon', 'Mercenary weapon', [
    opt('budget', 'Insight', 'Meditation aura ends mana problems for a self-casting Nova; Bill 95 Strength at level 25, Partizan 113/67 and Halberd 75/47 are alternatives.', [leveling(), maxroll(), d2data()], { base: '4-socket Bill', runewordId: 'insight', requirement: 'Bill base: 95 Str / level 25; Insight requires level 27', requiredStrength: 95 }),
    opt('mid', 'Obedience', '40% crushing blow, stats and 20 to 30 all res; requirements are reduced by 20%.', [maxroll(), d2data()], { base: '5-socket Thresher', runewordId: 'obedience', requirement: 'Thresher base: 152 Str / 118 Dex / level 53; Obedience requires level 41', requiredStrength: 152, requiredDexterity: 118 }),
    opt('mid', 'Insight (Thresher)', 'Higher damage polearm base for the same Meditation aura; Giant Thresher 188/140 at level 66 is the top base.', [maxroll(), d2data()], { base: '4-socket Thresher', runewordId: 'insight', requirement: 'Thresher base: 152 Str / 118 Dex / level 53; Insight requires level 27', requiredStrength: 152, requiredDexterity: 118 }),
    opt('best', 'Infinity', 'Conviction and -45 to 55% enemy lightning resistance for the Hydra Hybrid; the Standard build self-wields Infinity and gives the mercenary Insight.', [maxroll(), d2data()], { base: '4-socket Giant Thresher', runewordId: 'infinity', requirement: 'Giant Thresher base: 188 Str / 140 Dex / level 66; Infinity requires level 63', requiredStrength: 188, requiredDexterity: 140 }),
  ]),
  slot('merc-armor', 'Mercenary armor', [
    opt('budget', 'Smoke', '50 all res and 20% FHR on a cheap 2-socket body armor.', [maxroll(), d2data()], { base: '2-socket body armor', runewordId: 'smoke' }),
    opt('budget', 'Rockfleece', 'Damage reduction and Strength on a Field Plate at level 28.', [maxroll(), d2data()], { base: 'Field Plate', requirement: 'Field Plate base: 55 Str / level 0; Rockfleece requires level 28', requiredStrength: 55 }),
    opt('mid', 'Treachery', 'Fade procs 60 all res and 15% damage reduction, plus 45% IAS for the mercenary.', [maxroll(), d2data()], { base: '3-socket body armor', runewordId: 'treachery' }),
    opt('mid', 'Duress', 'Crushing blow, open wounds, cold res and FHR on a cheap 3-socket body armor.', [maxroll(), d2data()], { base: '3-socket body armor', runewordId: 'duress' }),
    opt('mid', 'Shaftstop', 'Damage reduction and life on a Mesh Armor at level 38.', [maxroll(), d2data()], { base: 'Mesh Armor', requirement: 'Mesh Armor base: 92 Str / level 25; Shaftstop requires level 38', requiredStrength: 92 }),
    opt('mid', "Duriel's Shell", 'Cannot Be Frozen, resistances, life and Strength on a Cuirass at level 41.', [maxroll(), d2data()], { base: 'Cuirass', requirement: "Cuirass base: 65 Str / level 25; Duriel's Shell requires level 41", requiredStrength: 65 }),
    opt('best', 'Chains of Honor (Archon Plate)', '+2 skills, 65 all res, Strength and damage reduction; the endgame mercenary armor on an Archon Plate.', [maxroll(), d2data()], { base: '4-socket Archon Plate', runewordId: 'chains-of-honor', requirement: 'Archon Plate base: 103 Str / level 63; Chains of Honor requires level 63', requiredStrength: 103 }),
  ]),
  slot('merc-helm', 'Mercenary helmet', [
    opt('budget', 'Bulwark', 'Life leech, damage reduction, replenish life and Vitality from cheap runes.', [maxroll(), d2data()], { base: '3-socket helm', runewordId: 'bulwark' }),
    opt('budget', 'Cure', 'Cleansing aura strips poison and curses off you both, plus FHR and Vitality.', [maxroll(), d2data()], { base: '3-socket helm', runewordId: 'cure' }),
    opt('budget', 'Temper', 'Fire resist and absorb with FHR and Vitality on a 3-socket helm.', [maxroll(), d2data()], { base: '3-socket helm', runewordId: 'temper' }),
    opt('budget', 'Ground', 'Lightning resist and absorb with FHR and Vitality on a 3-socket helm.', [maxroll(), d2data()], { base: '3-socket helm', runewordId: 'ground' }),
    opt('budget', 'Undead Crown', 'Skills, life, mana and life leech on a Crown at level 29.', [maxroll(), d2data()], { base: 'Crown', requirement: 'Crown base: 55 Str / level 0; Undead Crown requires level 29', requiredStrength: 55 }),
    opt('mid', "Tal Rasha's Horadric Crest", 'Life, mana, all res and life and mana leech on a Death Mask.', [maxroll(), d2data()], { unique: "Tal Rasha's Horadric Crest" }),
    opt('mid', 'Vampire Gaze', 'Damage reduction and dual leech on a Grim Helm at level 41.', [maxroll(), d2data()], { base: 'Grim Helm', requirement: 'Grim Helm base: 58 Str / level 25; Vampire Gaze requires level 41', requiredStrength: 58 }),
    opt('mid', 'Crown of Thieves', 'Life leech, fire res and gold on a Grand Crown at level 49.', [maxroll(), d2data()], { base: 'Grand Crown', requirement: 'Grand Crown base: 103 Str / level 25; Crown of Thieves requires level 49', requiredStrength: 103 }),
    opt('mid', 'Stealskull', 'Life and mana leech, IAS, FHR and magic find on a Casque at level 35.', [maxroll(), d2data()], { base: 'Casque', requirement: 'Casque base: 59 Str / level 25; Stealskull requires level 35', requiredStrength: 59 }),
    opt('mid', "Kira's Guardian", 'All res and Cannot Be Frozen on a 0 Strength Tiara at level 77.', [maxroll(), d2data()], { base: 'Tiara', requirement: "Tiara base: 0 Str / level 52; Kira's Guardian requires level 77", requiredStrength: 0, requiredDexterity: 0 }),
    opt('mid', 'Rockstopper', 'Resistances, damage reduction and FHR on a cheap helm.', [maxroll(), d2data()], { unique: 'Rockstopper' }),
    opt('best', 'Cure (Diadem)', 'Level 1 Cleansing aura strips poison and curses, plus FHR and Vitality; the endgame mercenary helm.', [maxroll(), d2data()], { base: '3-socket Diadem', runewordId: 'cure', requirement: 'Diadem base: 0 Str / 0 Dex / level 64; Cure requires level 35', requiredStrength: 0, requiredDexterity: 0 }),
    opt('best', "Andariel's Visage", 'Life leech, IAS, +2 skills and poison res; socket a Ral rune for fire res at level 83.', [maxroll(), d2data()], { base: 'Demonhead', requirement: "Demonhead base: 102 Str / level 55; Andariel's Visage requires level 83", requiredStrength: 102 }),
  ]),
]
