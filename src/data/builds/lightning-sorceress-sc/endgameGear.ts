import type { EndgameGearOption, EndgameGearSlot, GearSlot, GearTier, SourceRef } from '../types'
import { SOURCE, src } from './sources'
import { baseRequirement, runewordRequirement } from '../itemRequirements'
import { uniqueSetRequirement } from '../uniqueSetRequirements'
import { findRunewordById } from '../../runes/runewords'

const leveling = (): SourceRef => src(SOURCE.maxrollLeveling)
const maxroll = (): SourceRef => src(SOURCE.maxrollLightning)
const guide = (at: number): SourceRef => src(SOURCE.lightningGuide, at)
const normal = (at: number): SourceRef => src(SOURCE.normal, at)
const nightmare = (at: number): SourceRef => src(SOURCE.nightmare, at)
const hell = (at: number): SourceRef => src(SOURCE.hell, at)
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
const noRingReq = 'Ring: no Strength or Dexterity requirement.'
const noAmuletReq = 'Amulet: no Strength or Dexterity requirement.'

const weapon = slot('weapon', 'Weapon', [
  opt('budget', 'Spirit', '+2 skills, mana, FCR and FHR; the cheap Softcore baseline.', [leveling(), guide(519), d2data()], { base: '4-socket Crystal Sword', runewordId: 'spirit' }),
  opt('budget', 'Razorswitch', '20% FCR, +1 skills and all res on a cheap Jo Staff.', [guide(503), d2data()], { base: 'Jo Staff', requirement: 'Jo Staff base: 25 Str / level 0; Razorswitch requires level 28', requiredStrength: 25 }),
  opt('budget', 'Suicide Branch', '+1 skills, 50% FCR, 10 all res and 40 life on a cheap wand.', [guide(508), d2data()], { base: 'Burnt Wand', requirement: 'Burnt Wand base: 25 Str / level 19; Suicide Branch requires level 33', requiredStrength: 25 }),
  opt('budget', 'Spectral Shard', '50% FCR and 10 all res on a Blade base, but needs 51 Dexterity.', [guide(515), d2data()], { base: 'Blade', requirement: 'Blade base: 35 Str / 51 Dex / level 0; Spectral Shard requires level 25', requiredStrength: 35, requiredDexterity: 51 }),
  opt('budget', 'Wizardspike', '50% FCR and 75 all res on swap for safe Teleporting, but 75 Dexterity is 50 points over base.', [maxroll(), guide(513), d2data()], { unique: 'Wizardspike' }),
  opt('mid', 'The Oculus', '+3 skills, 30% FCR, 20 all res and magic find; the Nightmare Mephisto goal.', [nightmare(4065), guide(342), maxroll(), d2data()], { base: 'Swirling Crystal', requirement: 'No Strength or Dexterity requirement; The Oculus requires level 42', requiredStrength: 0, requiredDexterity: 0 }),
  opt('mid', 'Crescent Moon', '-35% to enemy lightning resistance is a massive damage boost; it must be self-wielded and costs FCR.', [nightmare(4442), nightmare(4730), hell(2131), guide(533), d2data()], { base: '3-socket Crystal Sword', requirement: '3-socket sword base: Crystal Sword 43 Str or Broad Sword 48 Str; Crescent Moon requires level 47 (Um rune level 47)', requiredStrength: 43 }),
  opt('mid', "Eschuta's Temper", '+3 sorceress skills, FCR and +% lightning damage on an Eldritch Orb.', [guide(335), maxroll(), d2data()], { base: 'Eldritch Orb', requirement: "Eldritch Orb base: no Strength or Dexterity requirement / level 50; Eschuta's Temper requires level 72", requiredStrength: 0, requiredDexterity: 0 }),
  opt('best', 'Heart of the Oak', '+3 skills, 40% FCR and resistances; a staff base avoids the 10 Dexterity a Flail needs.', [maxroll(), guide(419), d2data()], { base: 'Battle Staff', runewordId: 'heart-of-the-oak' }),
  opt('best', 'Obsession', '+4 skills, FCR and a big mana pool on a 6-socket staff.', [maxroll(), d2data()], { base: 'Battle Staff', runewordId: 'obsession', requirement: '6-socket staff base: Battle Staff 0 Str / level 0; Obsession requires level 69', requiredStrength: 0, requiredDexterity: 0 }),
  opt('best', 'Gemmed Crystal Sword with 6 Rainbow Facets', 'Six 5/5 lightning facets stack -enemy lightning resistance; expensive best-in-slot damage.', [maxroll(), guide(414), d2data()], { base: 'Crystal Sword', requirement: 'Crystal Sword base: 43 Str / level 0; Rainbow Facet jewels require level 49', requiredStrength: 43 }),
])

const offhand = slot('offhand', 'Shield', [
  opt('budget', "Ancient's Pledge", '43 to 48 all res in a Kite Shield with no movement penalty.', [leveling(), guide(672), normal(6064), d2data()], { base: '3-socket Kite Shield', runewordId: 'ancients-pledge' }),
  opt('budget', 'Rhyme', 'Cannot Be Frozen and 25 all res on a cheap shield.', [maxroll(), guide(693), d2data()], { base: '2-socket Bone Shield', runewordId: 'rhyme' }),
  opt('budget', "Moser's Blessed Circle", '63 all res with two perfect diamonds on a Round Shield.', [maxroll(), guide(704), d2data()], { base: 'Round Shield', requirement: "Round Shield base: 53 Str / level 25; Moser's Blessed Circle requires level 31", requiredStrength: 53 }),
  opt('mid', 'Lidless Wall', '+1 skills, FCR and mana when resistances are already covered.', [maxroll(), d2data()], { unique: 'Lidless Wall' }),
  opt('mid', 'Sanctuary', '50 to 70 all res plus FBR and FHR; a straight upgrade to Ancient\'s Pledge.', [nightmare(5429), d2data()], { base: '3-socket Kite Shield', requirement: '3-socket shield base: Kite Shield 47 Str / level 0 (Large Shield 34 Str); Sanctuary requires level 49 (Mal rune level 49)', requiredStrength: 47 }),
  opt('best', 'Spirit Monarch', '+2 skills, FCR, FHR and mana; the Monarch base costs 156 Strength.', [guide(264), maxroll(), d2data()], { base: '4-socket Monarch', runewordId: 'spirit', requirement: '4-socket Monarch base: 156 Str / level 54; Spirit requires level 25', requiredStrength: 156 }),
  opt('best', 'Stormshield', '35% damage reduction and high block; the Hardcore and swap shield.', [maxroll(), d2data()], { unique: 'Stormshield' }),
  opt('best', "Jeweler's Monarch of Deflecting", 'Four 5/5 lightning facets and block on a 156 Strength Monarch.', [maxroll(), d2data()], { base: 'Monarch', requirement: 'Monarch base: 156 Str / level 54; Rainbow Facet jewels require level 49', requiredStrength: 156 }),
])

const helm = slot('helm', 'Helmet', [
  opt('budget', 'Lore', '+1 skills, +10 Energy and 30% lightning res on a 2-socket helm.', [leveling(), nightmare(1788), d2data()], { base: '2-socket helm', runewordId: 'lore' }),
  opt('budget', 'Gemmed Cap with Ral or Tir', 'Ral gives fire resist and Tir gives mana per kill on a 0 Strength Cap.', [leveling(), nightmare(3478), d2data()], { base: '2-socket Cap' }),
  opt('budget', 'Tarnhelm', '+1 skills, magic find and gold on a Skull Cap.', [maxroll(), d2data()], { unique: 'Tarnhelm' }),
  opt('budget', 'Ground', 'Lightning resist and absorb with FHR on a cheap 3-socket helm.', [leveling(), maxroll(), d2data()], { base: '3-socket helm', runewordId: 'ground' }),
  opt('mid', 'Harlequin Crest', '+2 skills, life, mana, damage reduction and 50% magic find.', [maxroll(), guide(438), d2data()], { unique: 'Harlequin Crest' }),
  opt('mid', 'Rare Diadem', '+2 skills, FCR and resistances on a 0 Strength circlet base.', [maxroll(), d2data()], { base: 'Diadem' }),
  opt('mid', "Tal Rasha's Horadric Crest", 'Skills, all res and dual leech on a cheap Death Mask.', [maxroll(), d2data()], { unique: "Tal Rasha's Horadric Crest" }),
  opt('mid', 'Veil of Steel', 'High defense, all res and stats, but 192 Strength is off-plan.', [maxroll(), d2data()], { unique: 'Veil of Steel' }),
  opt('best', "Griffon's Eye", '+1 skills, 25% FCR and -15 to -20% enemy lightning resistance; the endgame helm.', [maxroll(), guide(341), hell(1608), d2data()], { unique: "Griffon's Eye" }),
  opt('best', 'Crown of Ages', 'Damage reduction, 20 to 30 all res and two sockets for lightning facets at 174 Strength.', [maxroll(), d2data()], { unique: 'Crown of Ages' }),
])

const body = slot('body', 'Body armor', [
  opt('budget', 'Stealth', '25% FCR, 25% faster run/walk and 25% FHR for two cheap runes.', [leveling(), maxroll(), d2data()], { base: '2-socket body armor', runewordId: 'stealth' }),
  opt('budget', 'Smoke', '50 all res and 20% FHR on a cheap 2-socket base.', [maxroll(), guide(695), d2data()], { base: '2-socket body armor', runewordId: 'smoke' }),
  opt('budget', 'Skin of the Vipermagi', '+1 skills, 30% FCR and 20 to 35 all res on a cheap armor upgrade.', [maxroll(), guide(583), nightmare(4068), d2data()], { unique: 'Skin of the Vipermagi' }),
  opt('budget', "Que-Hegan's Wisdom", '+1 skills, 20% FCR, FHR and mana per kill on a Mage Plate.', [maxroll(), d2data()], { base: 'Mage Plate', requirement: "Mage Plate base: 55 Str / level 25; Que-Hegan's Wisdom requires level 51", requiredStrength: 55 }),
  opt('budget', "Skullder's Ire", '+1 skills and magic find on a Russet Armor for a Magic Find setup.', [maxroll(), d2data()], { unique: "Skullder's Ire" }),
  opt('mid', 'Chains of Honor', '+2 skills, 65 all res and Strength on a Dusk Shroud.', [maxroll(), guide(344), d2data()], { base: '4-socket Dusk Shroud', runewordId: 'chains-of-honor', requirement: 'Dusk Shroud base: 77 Str / level 49; Chains of Honor requires level 63', requiredStrength: 77 }),
  opt('mid', "Ormus' Robes", '+3 skills, 20% FCR and a +% lightning damage roll on a Dusk Shroud.', [maxroll(), guide(406), d2data()], { base: 'Dusk Shroud', requirement: "Dusk Shroud base: 77 Str / level 49; Ormus' Robes requires level 75", requiredStrength: 77 }),
  opt('best', 'Enigma', '+1 Teleport, +2 skills and stats; the magic find variant enabler.', [maxroll(), d2data()], { base: '3-socket Mage Plate', runewordId: 'enigma', requirement: 'Mage Plate base: 55 Str / level 25; Enigma requires level 65', requiredStrength: 55 }),
  opt('best', 'Fortitude', '300% enhanced damage and resistances; listed for the body slot as well as the mercenary.', [maxroll(), d2data()], { base: '4-socket body armor', runewordId: 'fortitude' }),
  opt('best', 'Treachery', 'Fade pre-buff and IAS body armor at a cheap rune cost.', [maxroll(), d2data()], { base: '3-socket body armor', runewordId: 'treachery' }),
])

const gloves = slot('gloves', 'Gloves', [
  opt('budget', 'Shopped resistance gloves', 'Heavy Gloves with resistances and life are cheap and need no stats.', [maxroll(), guide(760), leveling()], { base: 'Heavy Gloves' }),
  opt('budget', 'Bloodfist', '40 life, 30% FHR and 10% IAS on a cheap glove.', [maxroll(), d2data()], { unique: 'Bloodfist' }),
  opt('mid', 'Magefist', '20% FCR and +1 fire skills on Light Gauntlets.', [maxroll(), guide(357), d2data()], { unique: 'Magefist' }),
  opt('mid', "Trang-Oul's Claws", '20% FCR and 30% cold res on Heavy Bracers.', [maxroll(), guide(346), d2data()], { unique: "Trang-Oul's Claws" }),
  opt('mid', 'Chance Guards', '25 to 40% magic find and gold on cheap gloves.', [maxroll(), d2data()], { unique: 'Chance Guards' }),
  opt('best', 'Magic FCR gloves with resistances', '20% FCR plus resistances or stats on a magic glove; Light Gauntlets need 45 Strength.', [maxroll(), guide(851), d2data()], { base: 'Light Gauntlets', requirement: 'Light Gauntlets base: 45 Str / level 0; magic gloves have no extra level requirement', requiredStrength: 45 }),
])

const belt = slot('belt', 'Belt', [
  opt('budget', 'Shopped life and resistance belt', 'Vendor belts with life and resistances; a 3-row belt carries mana and rejuvenation potions.', [leveling(), normal(89)], { base: 'Belt', requirement: 'Belt base: 25 Str / level 0', requiredStrength: 25 }),
  opt('budget', 'Nightsmoke', '10 all res, mana and damage taken goes to mana on a Belt base.', [maxroll(), d2data()], { base: 'Belt', requirement: 'Belt base: 25 Str / level 0; Nightsmoke requires level 20', requiredStrength: 25 }),
  opt('budget', 'String of Ears', 'Life leech, damage reduction and FHR on a Demonhide Sash.', [maxroll(), d2data()], { unique: 'String of Ears' }),
  opt('budget', 'Goldwrap', '10% IAS, magic find and gold on a Heavy Belt.', [maxroll(), d2data()], { unique: 'Goldwrap' }),
  opt('mid', "Thundergod's Vigor", 'Lightning absorb and +max lightning res; the Burning Souls answer on a War Belt.', [maxroll(), d2data()], { base: 'War Belt', requirement: "War Belt base: 110 Str / level 25; Thundergod's Vigor requires level 47", requiredStrength: 110 }),
  opt('mid', "Tal Rasha's Fine-Spun Cloth", 'Resistances, magic find and life on a Mesh Belt with other Tal Rasha pieces.', [maxroll(), d2data()], { base: 'Mesh Belt', requirement: "Mesh Belt base: 58 Str / level 25; Tal Rasha's Fine-Spun Cloth requires level 53", requiredStrength: 58 }),
  opt('mid', "Verdungo's Hearty Cord", 'Life, Vitality, FHR and damage reduction on a Mithril Coil.', [maxroll(), d2data()], { base: 'Mithril Coil', requirement: "Mithril Coil base: 106 Str / level 56; Verdungo's Hearty Cord requires level 63", requiredStrength: 106 }),
  opt('best', 'Arachnid Mesh', '+1 skills, 20% FCR and mana; a key endgame cast rate piece.', [maxroll(), guide(346), d2data()], { unique: 'Arachnid Mesh' }),
])

const boots = slot('boots', 'Boots', [
  opt('budget', 'Shopped faster run/walk boots', 'Heavy Boots with resistances and faster run/walk are cheap resist carriers.', [maxroll(), guide(775), d2data()], { base: 'Heavy Boots' }),
  opt('budget', "Hsarus' Iron Heel", '20% faster run/walk and 25% fire res on a cheap boot.', [maxroll(), d2data()], { unique: "Hsarus' Iron Heel" }),
  opt('budget', 'Infernostride', '20% faster run/walk, fire res and extra gold on Demonhide Boots.', [maxroll(), d2data()], { base: 'Demonhide Boots', requirement: 'Demonhide Boots base: 20 Str / level 24; Infernostride requires level 29', requiredStrength: 20 }),
  opt('mid', 'Waterwalk', 'Faster run/walk, life, Dexterity and fire res on Sharkskin Boots.', [maxroll(), d2data()], { unique: 'Waterwalk' }),
  opt('mid', 'Silkweave', '30% faster run/walk, mana per kill and mana on Mesh Boots.', [maxroll(), d2data()], { base: 'Mesh Boots', requirement: 'Mesh Boots base: 65 Str / level 25; Silkweave requires level 36', requiredStrength: 65 }),
  opt('mid', "Aldur's Advance", '40% faster run/walk, life and fire res on Battle Boots.', [maxroll(), d2data()], { unique: "Aldur's Advance" }),
  opt('mid', 'War Traveler', 'Magic find, damage and stats for a Magic Find setup.', [maxroll(), d2data()], { unique: 'War Traveler' }),
  opt('best', 'Sandstorm Trek', 'FHR, Strength, Vitality and poison res on Scarabshell Boots.', [maxroll(), guide(793), d2data()], { base: 'Scarabshell Boots', requirement: 'Scarabshell Boots base: 91 Str / level 49; Sandstorm Trek requires level 64', requiredStrength: 91 }),
  opt('best', 'Marrowwalk', '+1 to 2 skills, faster run/walk and half freeze on Boneweave Boots.', [maxroll(), d2data()], { base: 'Boneweave Boots', requirement: 'Boneweave Boots base: 118 Str / level 54; Marrowwalk requires level 66', requiredStrength: 118 }),
])

const amulet = slot('amulet', 'Amulet', [
  opt('budget', 'Rare life and resistance amulet', 'Life, resistances and skills on a rare amulet while you wait for a target piece.', [maxroll(), leveling()], { requirement: noAmuletReq, requiredStrength: 0, requiredDexterity: 0 }),
  opt('budget', 'Caster Crafted Amulet', '+2 skills or FCR with resistances and life on a crafted amulet.', [maxroll()], { requirement: craftedReq, requiredStrength: 0, requiredDexterity: 0 }),
  opt('budget', 'The Eye of Etlich', '+1 skills, cold damage, life leech and a small light radius.', [maxroll(), d2data()], { requirement: 'No Strength or Dexterity requirement; The Eye of Etlich requires level 15', requiredStrength: 0, requiredDexterity: 0 }),
  opt('mid', 'Magic +3 Lightning skills or +2 Sorceress amulet with FCR', 'Skills and cast rate; one of the cheapest ways to finish the next FCR breakpoint.', [maxroll(), guide(605), guide(618)], { requirement: noAmuletReq, requiredStrength: 0, requiredDexterity: 0 }),
  opt('mid', 'Powered Amulet of the Whale or of the Apprentice', 'Skills with life or FCR on a magic amulet.', [maxroll()], { requirement: noAmuletReq, requiredStrength: 0, requiredDexterity: 0 }),
  opt('best', "Mara's Kaleidoscope", '+2 skills, 20 to 30 all res and stats.', [maxroll(), guide(342), d2data()], { unique: "Mara's Kaleidoscope" }),
  opt('best', "Tal Rasha's Adjudication", '+2 Sorceress skills, lightning res, life and mana with other Tal Rasha pieces.', [maxroll(), d2data()], { requirement: "No Strength or Dexterity requirement; Tal Rasha's Adjudication requires level 67", requiredStrength: 0, requiredDexterity: 0 }),
])

const rings = slot('ring', 'Rings', [
  opt('budget', '10% FCR rare or magic ring', 'Cast rate and resistances on a cheap ring.', [leveling(), guide(629)], { requirement: noRingReq, requiredStrength: 0, requiredDexterity: 0 }),
  opt('budget', 'Nagelring', '15 to 30% magic find on a cheap ring.', [maxroll(), d2data()], { requirement: 'No Strength or Dexterity requirement; Nagelring requires level 7', requiredStrength: 0, requiredDexterity: 0 }),
  opt('budget', 'Resistance and life ring', 'Resistances, life and Strength on a rare ring.', [maxroll(), leveling()], { requirement: noRingReq, requiredStrength: 0, requiredDexterity: 0 }),
  opt('mid', 'Dwarf Star', 'Fire absorb, life and gold on a cheap ring.', [maxroll(), d2data()], { requirement: 'No Strength or Dexterity requirement; Dwarf Star requires level 45', requiredStrength: 0, requiredDexterity: 0 }),
  opt('mid', 'The Stone of Jordan', '+1 all skills and a bigger mana pool.', [maxroll(), guide(346), d2data()], { unique: 'Stone of Jordan' }),
  opt('mid', "Nature's Peace", 'Slain monsters rest in peace and a listed ring option.', [maxroll(), d2data()], { requirement: "No Strength or Dexterity requirement; Nature's Peace requires level 69", requiredStrength: 0, requiredDexterity: 0 }),
  opt('best', "Bul-Kathos' Wedding Band", '+1 skills, life and life leech.', [maxroll(), d2data()], { unique: "Bul-Kathos' Wedding Band" }),
  opt('best', 'Wisp Projector', 'Lightning absorb and a listed ring option at level 76.', [maxroll(), d2data()], { requirement: 'No Strength or Dexterity requirement; Wisp Projector requires level 76', requiredStrength: 0, requiredDexterity: 0 }),
])

const charms = slot('charms', 'Charms', [
  opt('budget', 'Life and resistance small charms', 'Resist, life and mana small charms fill the gaps while you level.', [maxroll(), leveling()], { requirement: 'Small charm: no Strength or Dexterity requirement.', requiredStrength: 0, requiredDexterity: 0 }),
  opt('budget', "Gheed's Fortune", 'Experience, gold and magic find on one charm.', [maxroll(), d2data()], { unique: "Gheed's Fortune" }),
  opt('mid', 'Lightning skill grand charms of Vita', '+1 lightning skills with life is the endgame damage charm.', [maxroll()], { requirement: 'Grand charm: no Strength or Dexterity requirement.', requiredStrength: 0, requiredDexterity: 0 }),
  opt('mid', 'Shimmering or resistance grand charms', 'Resistance charms close the gap before Hell and free gear slots.', [maxroll(), guide(916)], { requirement: 'Grand charm: no Strength or Dexterity requirement.', requiredStrength: 0, requiredDexterity: 0 }),
  opt('best', 'Crack of the Heavens', 'Breaks all lightning immunities and makes -x% enemy lightning resistance work at full value.', [maxroll(), hell(5592), d2data()], { unique: 'Crack of the Heavens' }),
  opt('best', 'Hellfire Torch', 'Sorceress torch adds skills, stats and resistances at level 75.', [maxroll(), guide(466), d2data()], { unique: 'Hellfire Torch' }),
  opt('best', 'Annihilus', 'Skills, stats, resistances and experience at level 70.', [maxroll(), d2data()], { unique: 'Annihilus' }),
])

const weaponSwap = slot('weapon-swap', 'Weapon swap', [
  opt('budget', 'Wand of Lower Resistance', 'Lower Resist charges help on bosses and tanky monsters; shop in Nightmare from level 30.', [leveling(), nightmare(362), maxroll()], { requirement: 'Wand base: no Strength or Dexterity requirement; charges usable from level 36', requiredStrength: 0, requiredDexterity: 0 }),
  opt('budget', 'Gull', '100% magic find on a 0 Strength dagger for the last hit.', [maxroll(), d2data()], { requirement: 'Dagger base: no Strength or Dexterity requirement / level 0; Gull requires level 4', requiredStrength: 0, requiredDexterity: 0 }),
  opt('mid', 'Call to Arms', 'Battle Command and Battle Orders on swap for more life and skills.', [maxroll(), guide(434), d2data()], { base: '5-socket Crystal Sword', runewordId: 'call-to-arms' }),
  opt('mid', 'Wizardspike and Stormshield', '50% FCR and 75 all res on swap for fast safe Teleporting before Call to Arms.', [maxroll(), guide(513), d2data()], { requirement: 'Bone Knife base: 38 Str / 75 Dex; Wizardspike requires level 61; Monarch base: 156 Str / level 54; Stormshield requires level 73', requiredStrength: 156, requiredDexterity: 75 }),
  opt('best', 'Call to Arms and Spirit Monarch', 'Call to Arms buffs plus a Spirit Monarch on swap for +2 skills when you have 156 Strength.', [maxroll(), d2data()], { requirement: '5-socket Crystal Sword base: 43 Str; Call to Arms requires level 57; Monarch base: 156 Str / level 54; Spirit requires level 25', requiredStrength: 156 }),
  opt('best', 'Blade of Ali Baba', 'Magic find and gold on a Tulwar for a Magic Find swap.', [maxroll(), d2data()], { base: 'Tulwar', requirement: 'Tulwar base: 70 Str / 42 Dex / level 25; Blade of Ali Baba requires level 35', requiredStrength: 70, requiredDexterity: 42 }),
])

export const PLAYER_GEAR: EndgameGearSlot[] = [weapon, offhand, helm, body, gloves, belt, boots, amulet, rings, charms, weaponSwap]

export const MERC_GEAR: EndgameGearSlot[] = [
  slot('merc-weapon', 'Mercenary weapon', [
    opt('budget', 'Insight', 'Meditation aura ends mana problems; Bill, Partizan or Halberd work early.', [leveling(), nightmare(2644), nightmare(2706), d2data()], { base: '4-socket Bill', requirement: 'Bill base: 95 Str / level 25; Insight requires level 27', requiredStrength: 95 }),
    opt('mid', 'Obedience', '40% crushing blow, stats and 20 to 30 all res; requirements are reduced 20%.', [maxroll(), hell(3133), d2data()], { base: '5-socket Thresher', runewordId: 'obedience', requirement: 'Thresher base: 152 Str / 118 Dex / level 53; Obedience requires level 41', requiredStrength: 152, requiredDexterity: 118 }),
    opt('best', 'Infinity', 'Conviction gives -85% enemy lightning resist and breaks most lightning immunities.', [maxroll(), guide(812), d2data()], { base: '4-socket Thresher', requirement: 'Thresher base: 152 Str / 118 Dex / level 53; Infinity requires level 63', requiredStrength: 152, requiredDexterity: 118 }),
  ]),
  slot('merc-armor', 'Mercenary armor', [
    opt('budget', 'Smoke', '50 all res and 20% FHR on a cheap body armor.', [maxroll(), d2data()], { base: '2-socket body armor', runewordId: 'smoke' }),
    opt('mid', 'Treachery', 'Fade procs 60 all res and 15% damage reduction, plus IAS for the mercenary.', [maxroll(), nightmare(4657), d2data()], { base: '3-socket body armor', runewordId: 'treachery' }),
    opt('mid', 'Duress', 'Crushing blow, Open Wounds and resistances for cheap.', [maxroll(), d2data()], { base: '3-socket body armor', runewordId: 'duress' }),
    opt('mid', "Duriel's Shell", 'Cannot Be Frozen, resistances, life and Strength on a Cuirass.', [maxroll(), d2data()], { base: 'Cuirass', requirement: "Cuirass base: 65 Str / level 25; Duriel's Shell requires level 41", requiredStrength: 65 }),
    opt('mid', 'Shaftstop', 'Damage reduction and life on a Mesh Armor.', [maxroll(), d2data()], { base: 'Mesh Armor', requirement: 'Mesh Armor base: 92 Str / level 25; Shaftstop requires level 38', requiredStrength: 92 }),
    opt('best', 'Fortitude', '300% enhanced damage and resistances; the top mercenary armor.', [maxroll(), guide(812), d2data()], { base: '4-socket body armor', runewordId: 'fortitude' }),
    opt('best', 'Chains of Honor', '+2 skills, 65 all res and Strength on a Dusk Shroud.', [maxroll(), d2data()], { base: '4-socket Dusk Shroud', requirement: 'Dusk Shroud base: 77 Str / level 49; Chains of Honor requires level 63', requiredStrength: 77 }),
  ]),
  slot('merc-helm', 'Mercenary helmet', [
    opt('budget', 'Bulwark', 'Life leech, damage reduction, replenish life and Vitality from cheap runes.', [maxroll(), nightmare(3997), d2data()], { base: '3-socket helm', runewordId: 'bulwark' }),
    opt('budget', 'Cure', 'Cleansing aura strips poison and curses off you both, plus FHR and Vitality.', [maxroll(), d2data()], { base: '3-socket helm', runewordId: 'cure' }),
    opt('budget', 'Rockstopper', 'Resistances, damage reduction and FHR on a cheap helm.', [maxroll(), d2data()], { unique: 'Rockstopper' }),
    opt('mid', "Tal Rasha's Horadric Crest", 'Life, mana, all res and life and mana leech on a Death Mask.', [maxroll(), guide(885), d2data()], { unique: "Tal Rasha's Horadric Crest" }),
    opt('mid', 'Vampire Gaze', 'Damage reduction and dual leech on a Grim Helm.', [maxroll(), d2data()], { base: 'Grim Helm', requirement: 'Grim Helm base: 58 Str / level 25; Vampire Gaze requires level 41', requiredStrength: 58 }),
    opt('mid', 'Stealskull', 'Life and mana leech, IAS, FHR and magic find on a Casque.', [maxroll(), d2data()], { base: 'Casque', requirement: 'Casque base: 59 Str / level 25; Stealskull requires level 35', requiredStrength: 59 }),
    opt('mid', 'Crown of Thieves', 'Life leech, fire res and gold on a Grand Crown.', [maxroll(), d2data()], { base: 'Grand Crown', requirement: 'Grand Crown base: 103 Str / level 25; Crown of Thieves requires level 49', requiredStrength: 103 }),
    opt('best', "Andariel's Visage", 'Life leech, IAS, +2 skills and poison res; socket a Ral rune for fire res.', [maxroll(), guide(814), d2data()], { unique: "Andariel's Visage" }),
    opt('best', "Kira's Guardian", 'All res and Cannot Be Frozen on a 0 Strength Tiara; the mercenary worst case.', [maxroll(), guide(889), d2data()], { base: 'Tiara', requirement: "Tiara base: 0 Str / level 52; Kira's Guardian requires level 77", requiredStrength: 0, requiredDexterity: 0 }),
  ]),
]
