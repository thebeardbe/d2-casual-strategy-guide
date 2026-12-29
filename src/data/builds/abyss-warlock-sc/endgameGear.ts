import type { EndgameGearOption, EndgameGearSlot, GearSlot, GearTier, SourceRef } from '../types'
import { baseRequirement, runewordRequirement } from '../itemRequirements'
import { uniqueSetRequirement } from '../uniqueSetRequirements'
import { findRunewordById } from '../../runes/runewords'
import { SOURCE, src, ts } from './sources'

const leveling = () => src(SOURCE.maxrollLeveling)
const endgame = () => src(SOURCE.maxrollEndgame)
const planner = () => src(SOURCE.maxrollPlanner)
const icyMagic = () => src(SOURCE.icyMagic)
const icyGear = () => src(SOURCE.icyGear)
const icyRotw = () => src(SOURCE.icyRotw)
const uw = (at: number) => src(SOURCE.uw, at)
const normalHc = (at: number) => src(SOURCE.hcn, at)
const nightmareHc = (at: number) => src(SOURCE.hcnm, at)
const hellHc = (at: number) => src(SOURCE.hch, at)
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
  opt('budget', 'Spirit', '+2 skills, 25 to 35 FCR, mana, resistances and hit recovery in the cheapest sword base.', [leveling(), normalHc(ts(128, 10)), icyGear()], { base: '4-socket Crystal Sword', runewordId: 'spirit', sockets: 4 }),
  opt('budget', 'Spirit (Long Sword)', 'Fastest sword base for casting feel, but it costs 55 Strength and 39 Dexterity.', [leveling(), d2data()], { base: '4-socket Long Sword', runewordId: 'spirit', sockets: 4 }),
  opt('mid', 'Heart of the Oak', '+3 skills, 40% FCR and resistances on a Flail, a strong caster step before Void.', [endgame(), planner(), icyMagic()], { base: 'Flail', runewordId: 'heart-of-the-oak' }),
  opt('best', 'Void', '+2 all skills, 40% FCR, +15% magic skill damage, +3 Abyss, +3 Miasma Chain, +3 Bind Demon, +12 attributes and level 4 Teleport charges. The endgame weapon in a 3-socket Kriss. Planner values are used here; the shared runeword list differs on the charge skill and Abyss roll.', [endgame(), planner(), icyMagic(), icyRotw()], { base: 'Kriss', runewordId: 'void', sockets: 3, requirement: 'Kriss base: 45 Dex / level 0; Void requires level 69', requiredDexterity: 45 }),
])

const offhand = slot('offhand', 'Book or shield', [
  opt('budget', "Ancient's Pledge", '43 to 48 all resistances in a 3-socket Kite Shield with no movement penalty.', [leveling(), uw(ts(124, 19))], { base: '3-socket Kite Shield', runewordId: 'ancients-pledge', sockets: 3 }),
  opt('budget', 'Rhyme', 'Cannot Be Frozen, 25 all resistances and 20% block in a cheap 2-socket Book or shield.', [normalHc(ts(139, 33)), nightmareHc(ts(3, 25))], { base: 'Grimoire', runewordId: 'rhyme', sockets: 2, requirement: 'Grimoire base: 25 Str / level 18; Rhyme requires level 29', requiredStrength: 25 }),
  opt('mid', 'Lidless Wall', '+1 skills, FCR and mana on a cheap unique shield.', [endgame(), planner()], { unique: 'Lidless Wall' }),
  opt('mid', 'Splendor (Book)', '+1 skills, FCR and mana in a 2-socket Grimoire, a cheap caster off-hand before a unique Book.', [leveling(), icyRotw()], { base: 'Grimoire', sockets: 2, requirement: 'Grimoire base: 25 Str / level 18; Splendor requires level 37', requiredStrength: 25 }),
  opt('best', "Ars Dul'Mephistos", '30% FCR, -10% enemy magic resistance and +% magic skill damage. The top Book for the Standard setup.', [planner(), endgame(), icyMagic(), icyRotw()], { base: 'Occult Tome', requirement: 'Occult Tome base: 82 Str / level 49; unique requires level 78', requiredStrength: 82 }),
  opt('best', "Ars Al'Diablolos", 'Fire damage and Apocalypse plus magic find in a Blasphemous Grimoire; an alternative Book if you want the fire side.', [planner(), d2data()], { base: 'Blasphemous Grimoire', requirement: 'Blasphemous Grimoire base: 106 Str / level 65; unique requires level 80', requiredStrength: 106 }),
])

const helm = slot('helm', 'Helmet', [
  opt('budget', 'Lore', '+1 all skills and lightning resistance on a cheap 2-socket Skull Cap or helm.', [leveling(), nightmareHc(ts(27, 16))], { base: '2-socket Skull Cap', runewordId: 'lore', sockets: 2 }),
  opt('budget', 'Tarnhelm', 'Cheap +1 skills and magic find helm while you wait for Lore or a better drop.', [planner(), d2data()], { unique: 'Tarnhelm' }),
  opt('mid', 'Temper, Ground or Cure', 'Cheap 3-socket helm runewords for fire resistance, lightning resistance, or a mercenary that survives Wave 2.', [leveling(), endgame()], { base: '3-socket helm', sockets: 3, requirement: '3-socket helm: Mask 23 Str / Crown 55 Str / Death Mask 55 Str and level 25; runes require level 35' }),
  opt('mid', 'Rare Diadem with skills and FCR', 'A rare Diadem with +2 skills, 20% FCR, resistance, life and magic find; Diadem has no Strength or Dexterity need and needs level 64.', [planner(), icyMagic()], { base: 'Diadem', requirement: 'Diadem base: no Strength or Dexterity requirement / level 64; rare affixes need level 64' }),
  opt('mid', 'Harlequin Crest', '+2 skills, life, mana, damage reduction and magic find; the Magic Find setup helm on a Shako.', [planner(), endgame(), d2data()], { unique: 'Harlequin Crest' }),
  opt('best', "Hellwarden's Will", '+1 all skills, enemy fire resistance pierce, FCR and magic find on a Death Mask.', [icyMagic(), icyRotw(), d2data()], { base: 'Death Mask', requirement: 'Death Mask base: 55 Str / level 25; unique requires level 50', requiredStrength: 55 }),
  opt('best', 'Crown of Ages', '30 all resistances and 15% damage reduction with sockets; a Hardcore favorite but heavy at 174 Strength.', [endgame(), planner(), d2data()], { unique: 'Crown of Ages' }),
])

const body = slot('body', 'Body armor', [
  opt('budget', 'Stealth', 'Faster run/walk, FCR, FHR and mana regen for two cheap runes; fine until a real armor drops.', [leveling(), uw(ts(10, 51))], { base: '2-socket body armor', runewordId: 'stealth', sockets: 2 }),
  opt('budget', 'Smoke', 'Nef and Lum give +50 all resistances, the cheapest resistance fix if Stealth is not enough.', [leveling(), endgame()], { base: '2-socket body armor', runewordId: 'smoke', sockets: 2 }),
  opt('mid', 'Skin of the Vipermagi', '+1 skills, resistances and FCR on a cheap unique armor.', [endgame(), icyGear(), d2data()], { unique: 'Skin of the Vipermagi' }),
  opt('mid', "Skullder's Ire", '+1 skills and magic find for the Magic Find setup.', [planner(), endgame(), d2data()], { unique: "Skullder's Ire" }),
  opt('best', 'Enigma', 'Teleport, +2 all skills, Strength per level and magic find. The biggest upgrade for farming and positioning.', [endgame(), planner(), icyMagic()], { base: 'Mage Plate', runewordId: 'enigma' }),
])

const gloves = slot('gloves', 'Gloves', [
  opt('budget', 'Magefist', '20% FCR and mana on a cheap unique glove; Light Gauntlets need 45 Strength and level 23.', [endgame(), planner(), d2data()], { unique: 'Magefist' }),
  opt('budget', 'Chance Guards', 'Magic find and gold when your other slots cover resistances.', [planner(), d2data()], { unique: 'Chance Guards' }),
  opt('mid', 'Crafted Bramble Mitts', 'Caster or rare Bramble Mitts with resistances, mana after each kill, FCR or magic find; the planner uses 30 cold, lightning and fire resistance plus 25% magic find.', [planner(), icyGear()], { base: 'Bramble Mitts', requirement: 'Bramble Mitts base: 50 Str / level 42; crafted gloves', requiredStrength: 50 }),
  opt('best', "Trang-Oul's Claws", '20% FCR and cold resistance, a strong caster glove on a Heavy Bracers base.', [endgame(), planner(), d2data()], { unique: "Trang-Oul's Claws" }),
])

const belt = slot('belt', 'Belt', [
  opt('budget', 'Goldwrap', 'Cheap magic find and gold belt; Heavy Belt needs 45 Strength and level 27.', [endgame(), planner(), d2data()], { unique: 'Goldwrap' }),
  opt('budget', 'String of Ears', 'Damage reduction, life leech and FHR for cheap safety on a Demonhide Sash.', [endgame(), planner(), d2data()], { unique: 'String of Ears' }),
  opt('mid', 'Crafted caster belt', 'A crafted belt adds 5 to 10% FCR, life and resistances; save a Perfect Amethyst for it.', [leveling(), endgame()], { requirement: 'Crafted caster belt: no Strength or Dexterity requirement.' }),
  opt('mid', "Gheed's Wager", '20 faster run/walk, 20% FCR, 20% FHR and 15 all resistances on a Troll Belt. Needs 151 Strength and level 71.', [planner(), d2data()], { base: 'Troll Belt', requirement: 'Troll Belt base: 151 Str / level 62; unique requires level 71', requiredStrength: 151 }),
  opt('best', 'Arachnid Mesh', '+1 all skills, 20% FCR and maximum mana; the top caster belt at level 80.', [planner(), endgame(), d2data()], { unique: 'Arachnid Mesh' }),
])

const boots = slot('boots', 'Boots', [
  opt('budget', "Hsarus' Iron Heel", 'Cheap faster run/walk and fire resistance boots on a Chain Boots base.', [leveling(), d2data()], { unique: "Hsarus' Iron Heel" }),
  opt('budget', 'Waterwalk', 'Faster run/walk, life, fire resistance and cold absorb on a cheap unique boot.', [endgame(), planner(), d2data()], { unique: 'Waterwalk' }),
  opt('mid', "Aldur's Advance", 'High faster run/walk, life and fire resistance.', [endgame(), planner(), d2data()], { unique: "Aldur's Advance" }),
  opt('mid', 'War Traveler', 'Magic find, damage and attributes for the Magic Find setup.', [planner(), endgame(), d2data()], { unique: 'War Traveler' }),
  opt('mid', 'Sandstorm Trek', 'FHR, Strength, Vitality and poison resistance; Scarabshell Boots need 91 Strength and level 49, and the unique needs level 64.', [planner(), endgame(), d2data()], { base: 'Scarabshell Boots', requirement: 'Scarabshell Boots base: 91 Str / level 49; unique requires level 64', requiredStrength: 91 }),
  opt('best', 'Wraithstep', '+1 Chaos Skills, +15 Strength, +15 Dexterity on Mirrored Boots. Needs 163 Strength and level 67.', [planner(), endgame(), d2data()], { base: 'Mirrored Boots', requirement: 'Mirrored Boots base: 163 Str / level 60; unique requires level 67', requiredStrength: 163 }),
  opt('best', "Horazon's Legacy", 'Strength, Dexterity, Cannot Be Frozen and magic damage reduction on Mirrored Boots, the set alternative to Wraithstep.', [planner(), d2data()], { base: 'Mirrored Boots', requirement: 'Mirrored Boots base: 163 Str / level 60; set item requires level 67', requiredStrength: 163 }),
])

const amulet = slot('amulet', 'Amulet', [
  opt('budget', 'The Eye of Etlich', 'Cheap +1 skills amulet early on.', [leveling(), icyMagic()], { requirement: 'Amulet: no Strength or Dexterity requirement; unique requires level 15' }),
  opt('budget', 'Entropy Locket', '+10% FCR, 40 lightning resistance and mana; a cheap mid-game amulet at level 54.', [planner(), d2data()], { requirement: 'Amulet: no Strength or Dexterity requirement; unique requires level 54' }),
  opt('mid', 'Rare +2 Warlock skills amulet', 'A rare +2 Warlock skills amulet with resistances, life or FCR fills the slot until Mara\'s.', [leveling(), icyMagic()], { requirement: 'Rare amulet: no Strength or Dexterity requirement.' }),
  opt('best', "Mara's Kaleidoscope", '+2 all skills and 20 to 30 all resistances, the top all-round amulet.', [planner(), endgame(), d2data()], { unique: "Mara's Kaleidoscope" }),
  opt('best', 'Rare +3 Warlock Chaos skills amulet', 'A +3 Warlock Chaos skills rare amulet for maximum damage when resistances are already covered.', [icyMagic(), hellHc(ts(115, 44))], { requirement: 'Rare amulet: no Strength or Dexterity requirement.' }),
])

const rings = slot('ring', 'Rings', [
  opt('budget', 'Rare resistance ring', 'Life and resistance rings fill gaps while you level; keep cold, fire and lightning swaps.', [leveling(), endgame()], { requirement: 'Ring: no Strength or Dexterity requirement.' }),
  opt('mid', 'Rare 10% FCR ring', '10% FCR rings with resistances help you reach 75% and 125% Faster Cast Rate.', [nightmareHc(ts(27, 33)), hellHc(ts(8, 23))], { requirement: 'Ring: no Strength or Dexterity requirement.' }),
  opt('best', 'Opalvein', 'Elemental damage, resistances and mana and life after each kill. The Standard setup uses two of them.', [planner(), icyMagic(), icyRotw(), d2data()], { requirement: 'Ring: no Strength or Dexterity requirement; unique requires level 50' }),
  opt('best', 'Sling', 'Enemy magic resistance pierce and Energy or mana find; a strong Magic Find variant ring.', [planner(), icyMagic(), icyRotw(), d2data()], { requirement: 'Ring: no Strength or Dexterity requirement; unique requires level 50' }),
])

const charms = slot('charms', 'Charms', [
  opt('budget', 'Life and resistance small charms', 'Shimmering and life small charms fill resistance and life gaps before Hell.', [leveling(), endgame()], { requirement: 'Charm: no Strength or Dexterity requirement.' }),
  opt('mid', 'Chaos skiller Grand Charms', '+Warlock Chaos skiller Grand Charms with life boost Abyss and Miasma Chains.', [planner(), icyMagic()], { requirement: 'Charm: no Strength or Dexterity requirement.' }),
  opt('mid', "Gheed's Fortune", 'Experience, gold and magic find on one charm.', [planner(), endgame(), d2data()], { unique: "Gheed's Fortune" }),
  opt('best', 'Hellfire Torch', 'A Warlock Hellfire Torch adds +3 skills, attributes and resistances.', [planner(), endgame(), d2data()], { unique: 'Hellfire Torch' }),
  opt('best', 'Annihilus', '+1 all skills, attributes, resistances and experience.', [planner(), endgame(), d2data()], { unique: 'Annihilus' }),
  opt('best', 'Black Cleft (Magic Sunder)', 'Sunders Magic Immunes so -enemy magic resistance gear can finish them; new Renewed Sunder charms work too.', [endgame(), icyRotw(), d2data()], { requirement: 'Charm: no Strength or Dexterity requirement; Magic Sunder charm requires level 75' }),
])

const weaponSwap = slot('weapon-swap', 'Weapon swap', [
  opt('budget', 'Staff of Teleportation', 'Teleport charges before Enigma for walls, danger and skipping content; repair with an Ort rune and chipped gem.', [leveling(), uw(ts(60, 9)), hellHc(ts(114, 49))], { base: 'staff with Teleport charges' }),
  opt('mid', 'Call to Arms', 'Battle Command and Battle Orders on swap for more skills, life and mana.', [planner(), endgame()], { base: 'Crystal Sword', runewordId: 'call-to-arms' }),
  opt('best', 'Spirit Monarch (swap shield)', '+2 skills, FCR, mana and resistances on swap, paired with Call to Arms. Monarch needs 156 Strength and level 54.', [planner(), endgame(), d2data()], { base: '4-socket Monarch', runewordId: 'spirit', sockets: 4 }),
])

const mercWeapon = slot('merc-weapon', 'Mercenary weapon', [
  opt('budget', 'Insight', 'Meditation aura and solid damage for cheap; a Partizan is the classic early base.', [leveling(), planner()], { base: '4-socket Partizan', runewordId: 'insight', sockets: 4 }),
  opt('mid', 'Obedience', 'Crushing Blow and high damage for mid runes on a 5-socket Thresher.', [endgame(), icyMagic()], { base: '5-socket Thresher', runewordId: 'obedience' }),
  opt('mid', "The Reaper's Toll", 'Decrepify slows and breaks physical resistance, a strong alternative to Insight.', [icyMagic(), endgame()], { base: 'Thresher', requirement: 'Thresher base: 152 Str / 118 Dex / level 53; unique requires level 75', requiredStrength: 152, requiredDexterity: 118 }),
  opt('best', 'Insight (Giant Thresher)', 'Ethereal Giant Thresher Insight is the Maxroll planner mercenary weapon; Insight gives Meditation and high damage.', [planner(), endgame(), d2data()], { base: '4-socket Giant Thresher', runewordId: 'insight', sockets: 4 }),
  opt('best', 'Infinity', 'Optional high-cost merc weapon. Conviction does not lower magic resistance, so Insight stays the default.', [icyMagic(), endgame()], { base: '4-socket Thresher', runewordId: 'infinity', sockets: 4 }),
])

const mercArmor = slot('merc-armor', 'Mercenary armor', [
  opt('budget', 'Smoke', 'Cheap +50 all resistances for the mercenary.', [endgame(), leveling()], { base: '2-socket body armor', runewordId: 'smoke', sockets: 2 }),
  opt('mid', 'Treachery', 'Fade resistances, IAS and survivability on the mercenary; the Fade proc is not a problem on him.', [endgame(), hellHc(ts(117, 19))], { base: '3-socket body armor', runewordId: 'treachery', sockets: 3 }),
  opt('best', 'Fortitude', '300% enhanced damage and resistances for the mercenary on an ethereal Sacred Armor; the base needs 232 Strength and level 66.', [planner(), endgame(), d2data()], { base: 'Sacred Armor', runewordId: 'fortitude', requirement: 'Sacred Armor base: 232 Str / level 66; Fortitude requires level 59', requiredStrength: 232 }),
])

const mercHelm = slot('merc-helm', 'Mercenary helmet', [
  opt('budget', 'Bulwark', 'Cheap life, damage reduction and life steal helm for the mercenary.', [planner(), endgame()], { base: '3-socket Winged Helm', runewordId: 'bulwark', sockets: 3 }),
  opt('mid', 'Rockstopper or Tal Rasha\'s Horadric Crest', 'Cheap resistances, life steal and damage reduction or life on a classic mercenary helm.', [endgame(), planner()], { unique: ['Rockstopper', "Tal Rasha's Horadric Crest"] }),
  opt('mid', "Guillaume's Face", 'Crushing Blow, Deadly Strike and FHR for the mercenary; Winged Helm needs 115 Strength and level 25.', [endgame(), d2data()], { base: 'Winged Helm', requirement: 'Winged Helm base: 115 Str / level 25; unique requires level 34', requiredStrength: 115 }),
  opt('best', "Andariel's Visage", 'Life steal, IAS and +2 skills for the mercenary; socket it with a Ral rune for fire resistance.', [planner(), endgame(), d2data()], { unique: "Andariel's Visage" }),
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
