import type { EndgameGearOption, EndgameGearSlot, GearSlot, GearTier, SourceRef } from '../types'
import { SOURCE, src } from './sources'
import { baseRequirement, runewordRequirement } from '../itemRequirements'
import { uniqueSetRequirement } from '../uniqueSetRequirements'
import { findRunewordById } from '../../runes/runewords'

const maxroll = () => src(SOURCE.maxrollSentry)
const leveling = () => src(SOURCE.maxrollLeveling)
const guide = (at: number) => src(SOURCE.trapGuide, at)
const normal = (at: number) => src(SOURCE.scNormal, at)
const nightmare = (at: number) => src(SOURCE.scNightmare, at)
const hell = (at: number) => src(SOURCE.scHell, at)
const rotwNightmare = (at: number) => src(SOURCE.rotwNightmare, at)
const rotwHell = (at: number) => src(SOURCE.rotwHell, at)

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
  },
): EndgameGearOption {
  const sockets = extra?.sockets ?? (extra?.runewordId ? findRunewordById(extra.runewordId)?.sockets : undefined)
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
          : { requirement: 'No single base is pinned; use the base you find.' }
  return {
    tier,
    item,
    ...(extra?.base ? { base: extra.base } : {}),
    ...(extra?.runewordId ? { runewordId: extra.runewordId } : {}),
    ...(sockets !== undefined ? { sockets } : {}),
    why,
    requirement: requirement.requirement,
    ...(requirement.requiredStrength !== undefined ? { requiredStrength: requirement.requiredStrength } : {}),
    ...(requirement.requiredDexterity !== undefined ? { requiredDexterity: requirement.requiredDexterity } : {}),
    sources,
  }
}

function slot(slotId: GearSlot, label: string, options: EndgameGearOption[]): EndgameGearSlot {
  return { slot: slotId, label, options }
}

const craftedReq = 'Crafted item: no Strength or Dexterity requirement.'
const noReq = 'No Strength or Dexterity requirement.'

const weapon = slot('weapon', 'Weapon', [
  opt('budget', 'Spirit', '+2 skills, mana, resistances and FCR; Burst of Speed covers IAS, so this is the cheap Softcore baseline.', [leveling(), nightmare(5193), hell(104)], { base: '4-socket Crystal Sword', runewordId: 'spirit' }),
  opt('budget', 'Spirit (Long Sword)', 'Fastest sword base for trap laying at 55 Strength and 39 Dexterity, but the stat cost is extra points out of Vitality.', [rotwNightmare(2265), maxroll()], { base: '4-socket Long Sword', runewordId: 'spirit' }),
  opt('mid', 'Heart of the Oak', '+3 skills, 40% FCR and resistances; Maxroll Magic Find setup weapon on a Flail.', [maxroll()], { base: 'Flail', runewordId: 'heart-of-the-oak' }),
  opt('mid', 'Wizardspike', 'Faster cast rate and all resistances on a cheap wand before Heart of the Oak.', [maxroll()], { unique: 'Wizardspike' }),
  opt('mid', 'Crescent Moon', '-enemy lightning resistance swap weapon; Phase Blade is the fastest base but needs 136 Dexterity.', [maxroll(), nightmare(6549)], { base: 'Phase Blade' }),
  opt('best', 'Cunning Greater Talons of Quickness', '+Traps skills, +Lightning Sentry and IAS with 2 sockets for facets; shop at Anya and dual-wield with an off-hand claw for the Standard setup.', [maxroll()], { base: 'Greater Talons' }),
])

const offhand = slot('offhand', 'Shield or off-hand claw', [
  opt('budget', "Ancient's Pledge", '43 to 48 all resistances in a Kite Shield with no movement penalty; the default Softcore shield.', [leveling(), normal(8273), hell(104)], { base: '3-socket Kite Shield', runewordId: 'ancients-pledge' }),
  opt('budget', 'Rhyme', 'Cannot Be Frozen and 25 all resistances in a cheap shield; optional because Softcore has no block target.', [maxroll()], { base: '2-socket Bone Shield', runewordId: 'rhyme' }),
  opt('budget', 'Lidless Wall', '+1 skills, FCR and mana on a cheap unique shield; needs 58 Strength and level 41.', [maxroll()], { base: 'Grim Shield', unique: 'Lidless Wall' }),
  opt('mid', 'Spirit Monarch', '+2 skills, FCR, mana and resistances, but a Monarch base needs 156 Strength and level 54.', [maxroll(), leveling()], { base: '4-socket Monarch', runewordId: 'spirit', requirement: 'Monarch base: 156 Str / level 54; Spirit runes require level 25' }),
  opt('best', 'Cunning Greater Talons of Quickness (off-hand)', 'Second +Traps claw for the dual-claw Standard setup, giving up to +6 Lightning Sentry total with facets.', [maxroll()], { base: 'Greater Talons' }),
  opt('best', "Jeweler's Monarch of Deflecting", '4 Rainbow Facets with 156 Strength and level 54; an alternative max-damage shield when you have the stats.', [maxroll()], { base: '4-socket Monarch', requirement: 'Monarch base: 156 Str / level 54' }),
])

const helm = slot('helm', 'Helmet', [
  opt('budget', 'Lore', '+1 skills and lightning resistance on a cheap 2-socket Cap or helm.', [leveling(), nightmare(3643), guide(794)], { base: '2-socket helm', runewordId: 'lore' }),
  opt('budget', 'Peasant Crown or Tarnhelm', 'Cheap +skills and mana or magic find while you wait for Lore or a circlet.', [maxroll()], { unique: ['Peasant Crown', 'Tarnhelm'] }),
  opt('mid', 'Hearth', 'Cannot Be Frozen protects trap laying speed; a cheap D2R helm runeword.', [maxroll()], { base: '3-socket helm', runewordId: 'hearth' }),
  opt('mid', 'Cunning Circlet of the Magus', '+Traps skills and 20% FCR; a rare circlet with 20% FCR also helps the Teleport breakpoint.', [maxroll()], { base: 'Circlet' }),
  opt('mid', 'Harlequin Crest', '+2 skills, life, mana, damage reduction and magic find; strong all-round pick and Magic Find setup helm.', [maxroll()], { base: 'Shako', unique: 'Harlequin Crest' }),
  opt('best', "Griffon's Eye", '-enemy lightning resistance, +1 skills and FCR; best damage helm, with a lightning Rainbow Facet if you have one.', [maxroll(), normal(110)], { base: 'Diadem', unique: "Griffon's Eye" }),
  opt('best', 'Crown of Ages', 'Damage reduction, resistances and sockets on a high-Strength helm.', [maxroll()], { unique: 'Crown of Ages' }),
])

const body = slot('body', 'Body armor', [
  opt('budget', 'Stealth', 'Faster run/walk, FCR and FHR for two cheap runes; weak by Hell but fine until an upgrade drops.', [leveling(), hell(104)], { base: '2-socket body armor', runewordId: 'stealth' }),
  opt('budget', 'Smoke', 'All resistances on a cheap armor; budget fix if Stealth leaves you short in Hell.', [maxroll(), hell(104)], { base: '2-socket body armor', runewordId: 'smoke' }),
  opt('budget', "Skullder's Ire", '+1 skills and magic find for the Magic Find setup.', [maxroll()], { unique: "Skullder's Ire" }),
  opt('mid', 'Skin of the Vipermagi', '+1 skills, resistances and FCR; cheap armor upgrade from Stealth.', [maxroll(), hell(104)], { unique: 'Skin of the Vipermagi' }),
  opt('mid', 'Treachery', '+2 Assassin skills and IAS, but its Fade proc overwrites Burst of Speed, so it is better on the mercenary.', [maxroll(), guide(984)], { base: '3-socket body armor', runewordId: 'treachery' }),
  opt('best', 'Enigma', 'Teleport, Strength, +2 skills and faster run/walk; top armor for the dual-claw Standard setup.', [maxroll()], { base: 'Mage Plate', runewordId: 'enigma' }),
])

const gloves = slot('gloves', 'Gloves', [
  opt('budget', 'Heavy Gloves of Alacrity', '20 IAS and cold resistance on an easy shopped magic glove.', [maxroll(), nightmare(2559)], { base: 'Heavy Gloves' }),
  opt('budget', 'Bloodfist', 'IAS, life and FHR on a cheap early glove.', [maxroll()], { unique: 'Bloodfist' }),
  opt('budget', 'Chance Guards', 'Magic find and gold; cheap glove while you wait for a resistance piece.', [maxroll()], { unique: 'Chance Guards' }),
  opt('mid', "Trang-Oul's Claws", 'Cold resistance with FCR as a bonus; solid Hell resistance glove.', [maxroll()], { unique: "Trang-Oul's Claws" }),
  opt('best', 'Magefist', '+1 fire skills raises Fire Blast, and 20% FCR helps Teleport and casts.', [maxroll()], { base: 'Light Gauntlets', unique: 'Magefist' }),
  opt('best', 'Laying of Hands', '20 IAS and fire resistance against demons; a strong damage glove on a Bramble Mitts base.', [maxroll()], { requirement: 'Bramble Mitts base: 50 Str / level 42; Laying of Hands requires level 63' }),
])

const belt = slot('belt', 'Belt', [
  opt('budget', 'Shopped life and resistance belt', 'Vendor belts with life and resistances are cheap upgrades; a 3-row belt carries mana and rejuvenation potions.', [leveling(), nightmare(2559), hell(104)], { requirement: 'Belt base: 25 Str / level 0' }),
  opt('budget', 'Goldwrap', 'IAS and magic find; cheap damage and magic find belt.', [maxroll()], { unique: 'Goldwrap' }),
  opt('mid', 'String of Ears', 'Damage reduction, life leech and FHR on a Demonhide Sash.', [maxroll()], { unique: 'String of Ears' }),
  opt('mid', "Tal Rasha's Fire-Spun Cloth", 'Resistances, magic find and life on a Mesh Belt at 58 Strength; the set item requires level 53.', [maxroll()], { requirement: "Mesh Belt base: 58 Str / level 25; Tal Rasha's Fire-Spun Cloth requires level 53" }),
  opt('best', "Verdungo's Hearty Cord", 'Life, vitality, FHR and damage reduction; strong defensive belt.', [maxroll()], { unique: "Verdungo's Hearty Cord" }),
  opt('best', 'Arachnid Mesh', '+1 skills, 20% FCR and mana; key piece of the 65% and 102% FCR packages.', [maxroll()], { unique: 'Arachnid Mesh' }),
])

const boots = slot('boots', 'Boots', [
  opt('budget', 'Magic 30 FRW boots', 'Boots are resistance carriers; chase cold, fire and lightning resistance with 30% faster run/walk on Heavy Boots or another low-Strength base.', [hell(104), leveling()], { requirement: 'Heavy Boots base: 18 Str / level 0' }),
  opt('budget', "Hsarus' Iron Heel", 'Faster run/walk and resistances; worn through Normal and Nightmare in the SC run.', [normal(8293)], { base: 'Chain Boots', unique: "Hsarus' Iron Heel" }),
  opt('mid', 'Waterwalk', 'Faster run/walk, life, fire resistance and cold absorb; solid mid boot.', [maxroll()], { unique: 'Waterwalk' }),
  opt('mid', "Natalya's Soul", 'Faster run/walk with cold and lightning resistance.', [maxroll()], { base: 'Mesh Boots', unique: "Natalya's Soul" }),
  opt('best', "Aldur's Advance", 'High faster run/walk, life and fire resistance; strong endgame boot.', [maxroll()], { base: 'Battle Boots', unique: "Aldur's Advance" }),
  opt('best', 'War Traveler', 'Magic find, damage and stats for the Magic Find variant.', [maxroll()], { unique: 'War Traveler' }),
  opt('best', 'Gore Rider', 'Crushing Blow, Open Wounds and faster run/walk on War Boots.', [maxroll()], { requirement: 'War Boots base: 125 Str / level 25; Gore Rider requires level 47' }),
])

const amulet = slot('amulet', 'Amulet', [
  opt('budget', 'Rare life and resistance amulet', 'Life, resistances and skills on a rare amulet while you wait for a target piece.', [maxroll(), leveling()], { requirement: noReq }),
  opt('budget', 'Prismatic Amulet (crafted)', '16 all resistances from a magic amulet and perfect gems if resistances are short; loses one +Assassin skills.', [hell(197), maxroll()], { requirement: craftedReq }),
  opt('mid', 'Cunning Amulet of the Whale', '+Traps skills and big life on a shopped magic amulet.', [maxroll()], { requirement: noReq }),
  opt('mid', 'Cunning Amulet of the Apprentice', '+Traps skills and 10% FCR for the Teleport breakpoint.', [maxroll()], { requirement: noReq }),
  opt('best', "Mara's Kaleidoscope", '+2 skills and 20 to 30 all resistances; top amulet target.', [maxroll()], { unique: "Mara's Kaleidoscope" }),
  opt('best', "Highlord's Wrath", '+1 skills and 20% IAS on an amulet, a useful alternative when you need attack speed.', [maxroll()], { requirement: 'Amulet: no Strength or Dexterity requirement; requires level 65' }),
])

const rings = slot('ring', 'Rings', [
  opt('budget', 'Cobalt Ring (crafted)', 'Cold resistance fix for Hell from a magic ring, thawing potion and perfect sapphire.', [hell(197), maxroll()], { requirement: craftedReq }),
  opt('budget', 'Coral Ring (crafted)', 'Lightning resistance craft used as a swap when Souls or Ancients need more lightning resistance.', [hell(197)], { requirement: craftedReq }),
  opt('mid', 'Rare resistance ring', 'Resistances, life and FCR on a rare ring; keep cold, fire and lightning swaps for Hell.', [hell(104), maxroll()], { requirement: noReq }),
  opt('mid', 'Raven Frost', 'Cannot Be Frozen protects trap speed, plus Dexterity, Attack Rating and cold absorb.', [maxroll()], { unique: 'Raven Frost' }),
  opt('best', "Stone of Jordan or Bul-Kathos' Wedding Band", '+1 skills with mana on Stone of Jordan or life on Bul-Kathos\' Wedding Band.', [maxroll()], { unique: ['Stone of Jordan', "Bul-Kathos' Wedding Band"] }),
])

const charms = slot('charms', 'Charms', [
  opt('budget', 'Life and resistance small charms', 'Shimmering small charms of Vita, Ruby small charms and resist small charms fill resistance and life gaps.', [maxroll(), leveling()], { requirement: noReq }),
  opt('budget', "Gheed's Fortune", 'Experience, gold and magic find on one charm.', [maxroll()], { unique: "Gheed's Fortune" }),
  opt('mid', 'Entrapping Grand Charms of Vita', '+Traps skillers with life are the endgame damage charms; Maxroll uses them at high player counts.', [maxroll()], { requirement: noReq }),
  opt('best', 'Hellfire Torch and Annihilus', 'Assassin torch and Annihilus add skills, stats and resistances.', [maxroll()], { unique: ['Hellfire Torch', 'Annihilus'] }),
  opt('best', 'Crack of the Heavens', 'Lightning immunity sunder charm lets lightning traps damage normally immune monsters; Maxroll lists it as a unique charm option.', [maxroll()], { unique: 'Crack of the Heavens' }),
])

const weaponSwap = slot('weapon-swap', 'Weapon swap', [
  opt('budget', 'Staff of Teleportation', 'Teleport charges for escape and skipping walls; shop Ormus at 20-23 and repair with an Ort rune and chipped gem.', [leveling(), normal(4289), rotwHell(5282)], { base: 'staff with Teleport charges' }),
  opt('budget', 'Wand of Lower Resistance', 'Lower Resist charges break some lightning immunes and help on bosses; shop in Nightmare and repair with a chipped gem and Ort.', [leveling(), nightmare(5461), nightmare(5519)], { base: 'Bone Wand' }),
  opt('mid', 'Crescent Moon', 'Swap in after casting traps to apply -enemy lightning resistance; Phase Blade is the fastest base at 25 Strength and 136 Dexterity.', [maxroll()], { base: 'Phase Blade' }),
  opt('best', 'Call to Arms', 'Battle Command and Battle Orders on swap for more life and skills; Maxroll lists it in the weapon swap.', [maxroll()], { base: 'Flail', runewordId: 'call-to-arms' }),
  opt('best', 'Spirit Monarch', '+2 skills, FCR, mana and resistances on the swap shield; a Monarch base needs 156 Strength and level 54.', [maxroll()], { base: '4-socket Monarch', runewordId: 'spirit', requirement: 'Monarch base: 156 Str / level 54; Spirit runes require level 25' }),
])

export const PLAYER_GEAR: EndgameGearSlot[] = [weapon, offhand, helm, body, gloves, belt, boots, amulet, rings, charms, weaponSwap]

export const MERC_GEAR: EndgameGearSlot[] = [
  slot('merc-weapon', 'Mercenary weapon', [
    opt('budget', 'Insight', 'Mercenary damage and Meditation aura; a white Bill from Lower Kurast is the standard base.', [leveling(), maxroll(), rotwNightmare(5992)], { base: '4-socket Bill', runewordId: 'insight' }),
    opt('budget', 'Kelpie Snare', '75% slow on bosses such as Baal; keep it for a swap even if you normally run Insight.', [maxroll()], { unique: 'Kelpie Snare' }),
    opt('mid', 'Obedience', 'Cheap high damage for the mercenary if Insight is not affordable; a Thresher base needs 152 Strength and 118 Dexterity at level 53.', [maxroll()], { requirement: 'Thresher base: 152 Str / 118 Dex / level 53; Obedience requires level 41' }),
    opt('best', 'Infinity', 'Conviction breaks lightning immunes and the mercenary kills what traps cannot; Maxroll calls it required for the full endgame setup.', [maxroll(), nightmare(6549)], { base: '4-socket Thresher', runewordId: 'infinity' }),
  ]),
  slot('merc-armor', 'Mercenary armor', [
    opt('budget', 'Smoke', 'Cheap resistances for the mercenary.', [maxroll()], { base: '2-socket body armor', runewordId: 'smoke' }),
    opt('mid', 'Duress', 'Crushing Blow, Open Wounds and resistances for cheap.', [maxroll()], { base: '3-socket body armor', runewordId: 'duress' }),
    opt('mid', 'Treachery', 'Fade, IAS and survivability on the mercenary; the Fade proc is not a problem on the merc.', [maxroll(), guide(984)], { base: '3-socket body armor', runewordId: 'treachery' }),
    opt('best', 'Fortitude', '300% enhanced damage and resistances; Maxroll endgame mercenary armor on a Sacred Armor base at 232 Strength and level 66.', [maxroll()], { requirement: 'Sacred Armor base: 232 Str / level 66; Fortitude requires level 59' }),
  ]),
  slot('merc-helm', 'Mercenary helmet', [
    opt('budget', 'Bulwark', '6% life steal, 13% damage reduction, replenish life and life; used in Hardcore RotW runs.', [rotwNightmare(7622), maxroll()], { base: '3-socket Winged Helm', runewordId: 'bulwark' }),
    opt('mid', "Rockstopper or Tal Rasha's Horadric Crest", 'Resistances and life leech on a cheap unique helm.', [maxroll()], { unique: ['Rockstopper', "Tal Rasha's Horadric Crest"] }),
    opt('best', "Andariel's Visage", 'Life leech, IAS and +2 skills for the mercenary; Maxroll endgame helm, socket it with a Ral rune for fire resistance.', [maxroll()], { unique: "Andariel's Visage" }),
  ]),
]
