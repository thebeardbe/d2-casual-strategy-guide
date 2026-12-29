import type { EndgameGearOption, EndgameGearSlot, GearSlot, GearTier, SourceRef } from '../types'
import { SOURCE, src } from './sources'
import { baseRequirement, runewordRequirement } from '../itemRequirements'
import { uniqueSetRequirement } from '../uniqueSetRequirements'
import { findRunewordById } from '../../runes/runewords'

const maxroll = () => src(SOURCE.maxrollSentry)
const leveling = () => src(SOURCE.maxrollLeveling)
const guide = (at: number) => src(SOURCE.trapGuide, at)
const normal = (at: number) => src(SOURCE.rotwNormal, at)
const nightmare = (at: number) => src(SOURCE.rotwNightmare, at)
const hell = (at: number) => src(SOURCE.rotwHell, at)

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
  opt('budget', 'Spirit', '+2 skills, mana, resistances and FCR; Burst of Speed covers IAS, so this is the cheap Hardcore path.', [leveling(), normal(559), nightmare(2117), guide(587)], { base: '4-socket Crystal Sword', runewordId: 'spirit' }),
  opt('budget', 'Spirit (Long Sword)', 'Fastest sword base for trap laying at 55 Strength and 39 Dexterity, but the stat cost is about 60 life so Hardcore skips it.', [nightmare(2265), maxroll()], { base: '4-socket Long Sword', runewordId: 'spirit' }),
  opt('mid', 'Heart of the Oak', '+3 skills, 40% FCR and resistances; Maxroll Hardcore fallback when you do not find +6 Lightning Sentry claws.', [maxroll()], { base: 'Flail', runewordId: 'heart-of-the-oak' }),
  opt('mid', 'Wizardspike', 'Faster cast rate and all resistances on a cheap wand before Heart of the Oak.', [maxroll(), guide(598)], { unique: 'Wizardspike' }),
  opt('mid', 'Plague', 'Cleansing aura and Lower Resist proc are a niche pick; Greater Talons needs 79 Strength and 79 Dexterity at base level 37, while the Plague runeword requires level 67.', [maxroll()], { base: 'Greater Talons', runewordId: 'plague' }),
  opt('mid', 'Crescent Moon', '-enemy lightning resistance swap weapon; Phase Blade is the fastest base but needs 136 Dexterity.', [maxroll()], { base: 'Phase Blade' }),
  opt('best', 'Cunning Greater Talons of Quickness', '+Traps skills, +Lightning Sentry and IAS with 2 sockets for facets; shop at Anya and dual-wield with an off-hand claw for the Standard setup.', [maxroll()], { base: 'Greater Talons' }),
])

const offhand = slot('offhand', 'Shield or off-hand claw', [
  opt('budget', "Ancient's Pledge", '43 to 48 all resistances in a Kite Shield with no movement penalty; the default Hardcore shield.', [leveling(), normal(7044), nightmare(2785), nightmare(3627), guide(752)], { base: '3-socket Kite Shield', runewordId: 'ancients-pledge' }),
  opt('budget', 'Rhyme', 'Cannot Be Frozen and 25 all resistances in a cheap shield; optional if you value trap speed over Ancient\'s Pledge resists.', [maxroll(), nightmare(5303), guide(752)], { base: '2-socket Bone Shield', runewordId: 'rhyme' }),
  opt('budget', 'Lidless Wall', '+1 skills, FCR and mana on a cheap unique shield; needs 58 Strength and level 41.', [maxroll(), guide(752)], { base: 'Grim Shield', unique: 'Lidless Wall' }),
  opt('mid', 'Spirit Monarch', '+2 skills, FCR, mana and resistances, but a Monarch base needs 156 Strength and level 54.', [maxroll(), leveling()], { base: '4-socket Monarch', runewordId: 'spirit' }),
  opt('best', 'Stormshield', '35% damage reduction, increased block and Strength; Maxroll Hardcore pairs it with an Eld rune and Dexterity for 75% block, while RotW Hardcore never made one.', [maxroll(), hell(6783)], { base: 'Monarch', unique: 'Stormshield' }),
  opt('best', 'Cunning Greater Talons of Quickness (off-hand)', 'Second +Traps claw for the dual-claw Standard setup, giving up to +6 Lightning Sentry total with facets.', [maxroll()], { base: 'Greater Talons' }),
])

const helm = slot('helm', 'Helmet', [
  opt('budget', 'Lore', '+1 skills and lightning resistance on a cheap 2-socket helm.', [leveling(), nightmare(1647), guide(794)], { base: '2-socket helm', runewordId: 'lore' }),
  opt('budget', 'Peasant Crown or Tarnhelm', 'Cheap +skills and mana or magic find while you wait for Lore or a circlet.', [maxroll(), guide(814)], { unique: ['Peasant Crown', 'Tarnhelm'] }),
  opt('mid', 'Hearth', 'Cannot Be Frozen protects trap laying speed; a cheap D2R helm runeword.', [maxroll()], { base: '3-socket helm', runewordId: 'hearth' }),
  opt('mid', 'Cunning Circlet of the Magus', '+Traps skills and 20% FCR; a rare circlet with 20% FCR also fills the Hardcore 65% FCR package.', [maxroll()], { base: 'Circlet' }),
  opt('mid', 'Harlequin Crest', '+2 skills, life, mana, damage reduction and magic find; strong all-round pick and Magic Find setup helm.', [maxroll(), guide(394)], { base: 'Shako', unique: 'Harlequin Crest' }),
  opt('best', "Griffon's Eye", '-enemy lightning resistance, +1 skills and FCR; best damage helm, with a lightning Rainbow Facet if you have one.', [maxroll()], { base: 'Diadem', unique: "Griffon's Eye" }),
  opt('best', 'Crown of Ages', 'Damage reduction, resistances and sockets; a Hardcore option alongside Stormshield.', [maxroll()], { unique: 'Crown of Ages' }),
])

const body = slot('body', 'Body armor', [
  opt('budget', 'Stealth', 'Faster run/walk, FCR and FHR for two cheap runes; weak by Hell but fine until an upgrade drops.', [leveling(), normal(1212), hell(6790)], { base: '2-socket body armor', runewordId: 'stealth' }),
  opt('budget', 'Smoke', 'All resistances on a cheap armor; budget fix if Stealth leaves you short in Hell.', [guide(680), maxroll(), hell(3467)], { base: '2-socket body armor', runewordId: 'smoke' }),
  opt('budget', "Skullder's Ire", '+1 skills and magic find for the Magic Find setup.', [maxroll()], { unique: "Skullder's Ire" }),
  opt('mid', 'Skin of the Vipermagi', '+1 skills, resistances and FCR; cheap armor upgrade from Stealth.', [guide(693), maxroll()], { unique: 'Skin of the Vipermagi' }),
  opt('mid', 'Treachery', '+2 Assassin skills and IAS, but its Fade proc overwrites Burst of Speed, so it is better on the mercenary.', [maxroll(), guide(984), hell(285)], { base: '3-socket body armor', runewordId: 'treachery' }),
  opt('best', 'Enigma', 'Teleport, Strength, +2 skills and faster run/walk; top armor for the dual-claw Standard setup.', [maxroll()], { base: 'Mage Plate', runewordId: 'enigma' }),
])

const gloves = slot('gloves', 'Gloves', [
  opt('budget', 'Bloodfist', 'IAS, life and FHR on a cheap early glove.', [guide(834), maxroll()], { unique: 'Bloodfist' }),
  opt('budget', 'Chance Guards', 'Magic find and gold; the Hardcore run wore them until a resistance glove dropped.', [nightmare(257), maxroll()], { unique: 'Chance Guards' }),
  opt('budget', 'Cobalt Heavy Gloves of Alacrity', 'Cold resistance and IAS on a cheap shopped magic glove.', [maxroll()], { base: 'Heavy Gloves' }),
  opt('mid', "Trang-Oul's Claws", 'Cold resistance with FCR as a bonus; the Hell run valued them for resists.', [hell(2883), maxroll()], { unique: "Trang-Oul's Claws" }),
  opt('best', 'Magefist', '+1 fire skills raises Fire Blast, and 20% FCR helps the Hardcore 65% FCR package.', [maxroll()], { base: 'Light Gauntlets', unique: 'Magefist' }),
])

const belt = slot('belt', 'Belt', [
  opt('budget', 'Shopped life and resistance belt', 'Vendor belts with life and resistances are cheap upgrades; a 3-row belt carries mana and rejuvenation potions.', [nightmare(9135), normal(2692)], { requirement: 'Shopped belt: check its Strength requirement in game.' }),
  opt('budget', 'Goldwrap', 'IAS and magic find; cheap damage and magic find belt.', [guide(705), maxroll()], { unique: 'Goldwrap' }),
  opt('mid', "String of Ears", 'Damage reduction, life leech and FHR for Hardcore.', [guide(705), maxroll()], { unique: 'String of Ears' }),
  opt('best', "Verdungo's Hearty Cord", 'Life, vitality, FHR and damage reduction; strong Hardcore belt.', [guide(900), maxroll()], { unique: "Verdungo's Hearty Cord" }),
  opt('best', 'Arachnid Mesh', '+1 skills, 20% FCR and mana; key piece of the 65% and 102% FCR packages.', [maxroll()], { unique: 'Arachnid Mesh' }),
])

const boots = slot('boots', 'Boots', [
  opt('budget', 'Shopped resistance boots', 'Boots are resistance carriers in the Hardcore runs; chase cold, fire and lightning resistance with life or faster run/walk.', [hell(136), hell(3723), maxroll()], { requirement: 'Shopped boots: check their Strength requirement in game.' }),
  opt('budget', "Hsarus' Iron Heel", 'Faster run/walk and resistances; worn through Normal and Nightmare in the Hardcore run.', [normal(7635), nightmare(9135), guide(872)], { base: 'Chain Boots', unique: "Hsarus' Iron Heel" }),
  opt('mid', 'Waterwalk', 'Faster run/walk, life, fire resistance and cold absorb; solid mid boot.', [guide(872), maxroll()], { unique: 'Waterwalk' }),
  opt('mid', "Natalya's Soul", 'Faster run/walk with cold and lightning resistance.', [maxroll()], { base: 'Mesh Boots', unique: "Natalya's Soul" }),
  opt('best', "Aldur's Advance", 'High faster run/walk, life and fire resistance; the guide calls it the best boot slot at the end.', [guide(872), maxroll()], { base: 'Battle Boots', unique: "Aldur's Advance" }),
  opt('best', 'War Traveler', 'Magic find, damage and stats for the Magic Find variant.', [maxroll(), guide(872)], { unique: 'War Traveler' }),
])

const amulet = slot('amulet', 'Amulet', [
  opt('budget', 'Rare life and resistance amulet', 'Life, resistances and skills on a rare amulet while you wait for a target piece.', [maxroll(), leveling()], { requirement: noReq }),
  opt('budget', 'Prismatic Amulet (crafted)', '16 all resistances from a magic amulet and perfect gems if resistances are short; loses one +Assassin skills.', [hell(3391), maxroll()], { requirement: craftedReq }),
  opt('mid', 'Cunning Amulet of the Whale', '+Traps skills and big life on a shopped magic amulet.', [maxroll()], { requirement: noReq }),
  opt('mid', 'Cunning Amulet of the Apprentice', '+Traps skills and 10% FCR for the Teleport breakpoint.', [maxroll()], { requirement: noReq }),
  opt('mid', 'Caster Crafted Amulet', 'Crafted amulet with skills, FCR and resistances; a Maxroll option.', [maxroll()], { requirement: noReq }),
  opt('best', "Mara's Kaleidoscope", '+2 skills and 20 to 30 all resistances; top amulet target.', [maxroll(), guide(733)], { unique: "Mara's Kaleidoscope" }),
])

const rings = slot('ring', 'Rings', [
  opt('budget', 'Cobalt Ring (crafted)', 'Cold resistance fix for Hell from a magic ring, thawing potion and perfect sapphire.', [hell(57), maxroll()], { requirement: craftedReq }),
  opt('budget', 'Coral Ring (crafted)', 'Lightning resistance craft used as a swap when Souls or Ancients need more lightning resistance.', [hell(3720)], { requirement: craftedReq }),
  opt('mid', 'Rare resistance ring', 'Resistances, life and FCR on a rare ring; keep cold, fire and lightning swaps for Hell.', [hell(3723), maxroll()], { requirement: noReq }),
  opt('mid', 'Raven Frost', 'Cannot Be Frozen protects trap speed, plus Dexterity, Attack Rating and cold absorb.', [maxroll(), guide(715)], { unique: 'Raven Frost' }),
  opt('best', "Stone of Jordan or Bul-Kathos' Wedding Band", '+1 skills with mana on Stone of Jordan or life on Bul-Kathos\' Wedding Band.', [maxroll(), guide(394)], { unique: ['Stone of Jordan', "Bul-Kathos' Wedding Band"] }),
])

const charms = slot('charms', 'Charms', [
  opt('budget', 'Life and resistance small charms', 'Shimmering small charms of Vita, Ruby small charms and Sapphire small charms of Good Luck fill resistance and life gaps.', [maxroll(), leveling()], { requirement: noReq }),
  opt('budget', "Gheed's Fortune", 'Experience, gold and magic find on one charm.', [maxroll()], { unique: "Gheed's Fortune" }),
  opt('mid', 'Entrapping Grand Charms of Vita', '+Traps skillers with life are the endgame damage charms; Maxroll uses them at high player counts.', [maxroll()], { requirement: noReq }),
  opt('best', 'Hellfire Torch and Annihilus', 'Assassin torch and Annihilus add skills, stats and resistances.', [maxroll(), guide(394)], { unique: ['Hellfire Torch', 'Annihilus'] }),
  opt('best', 'Crack of the Heavens', 'Lightning immunity sunder charm lets lightning traps damage normally immune monsters; Maxroll lists it as a unique charm option.', [maxroll()], { unique: 'Crack of the Heavens' }),
])

const weaponSwap = slot('weapon-swap', 'Weapon swap', [
  opt('budget', 'Staff of Teleportation', 'Teleport charges for escape and skipping walls; shop Ormus at 20-23 and repair with an Ort rune and chipped gem.', [leveling(), normal(4675), hell(6914)], { base: 'staff with Teleport charges' }),
  opt('budget', 'Wand of Lower Resistance', 'Lower Resist charges break some lightning immunes and help on bosses; shop in Nightmare and repair with a chipped gem and Ort.', [leveling(), nightmare(6434), hell(5301)], { base: 'Bone Wand' }),
  opt('mid', 'Crescent Moon', 'Swap in after casting traps to apply -enemy lightning resistance; Phase Blade is the fastest base at 25 Strength and 136 Dexterity.', [maxroll()], { base: 'Phase Blade' }),
  opt('best', 'Call to Arms', 'Battle Command and Battle Orders on swap for more life and skills; Maxroll lists it in the weapon swap.', [maxroll()], { base: '5-socket Crystal Sword', runewordId: 'call-to-arms' }),
  opt('best', 'Spirit Monarch', '+2 skills, FCR, mana and resistances on the swap shield; a Monarch base needs 156 Strength and level 54.', [maxroll()], { base: '4-socket Monarch', runewordId: 'spirit' }),
])

export const PLAYER_GEAR: EndgameGearSlot[] = [weapon, offhand, helm, body, gloves, belt, boots, amulet, rings, charms, weaponSwap]

export const MERC_GEAR: EndgameGearSlot[] = [
  slot('merc-weapon', 'Mercenary weapon', [
    opt('budget', 'Insight', 'Mercenary damage and Meditation aura; a white Bill from Lower Kurast is the standard Hardcore base.', [nightmare(5992), maxroll(), guide(975)], { base: '4-socket Bill', runewordId: 'insight' }),
    opt('budget', 'Kelpie Snare', '75% slow on bosses such as Baal; keep it for a swap even if you normally run Insight.', [nightmare(1082), hell(6862)], { unique: 'Kelpie Snare' }),
    opt('mid', 'Obedience', 'Cheap high damage for the mercenary if Insight is not affordable.', [guide(975), maxroll()], { base: '5-socket Thresher', runewordId: 'obedience' }),
    opt('best', 'Infinity', 'Conviction breaks lightning immunes and the mercenary kills what traps cannot; Maxroll calls it required for the full endgame setup.', [maxroll()], { base: '4-socket Thresher', runewordId: 'infinity' }),
  ]),
  slot('merc-armor', 'Mercenary armor', [
    opt('budget', 'Smoke', 'Cheap resistances for the mercenary.', [guide(680), maxroll()], { base: '2-socket body armor', runewordId: 'smoke' }),
    opt('mid', 'Duress', 'Crushing Blow, Open Wounds and resistances for cheap.', [maxroll()], { base: '3-socket body armor', runewordId: 'duress' }),
    opt('mid', 'Treachery', 'Fade, IAS and survivability on the mercenary; the Fade proc is not a problem on the merc.', [maxroll(), guide(984)], { base: '3-socket body armor', runewordId: 'treachery' }),
    opt('best', 'Fortitude', '300% enhanced damage and resistances; Maxroll endgame mercenary armor.', [maxroll()], { base: '4-socket body armor', runewordId: 'fortitude' }),
  ]),
  slot('merc-helm', 'Mercenary helmet', [
    opt('budget', 'Bulwark', '6% life steal, 13% damage reduction, replenish life and life; used in the Hardcore run.', [nightmare(7622), maxroll()], { base: '3-socket Winged Helm', runewordId: 'bulwark' }),
    opt('mid', "Rockstopper or Tal Rasha's Horadric Crest", 'Resistances and life leech on a cheap unique helm.', [maxroll()], { unique: ['Rockstopper', "Tal Rasha's Horadric Crest"] }),
    opt('best', "Andariel's Visage", 'Life leech, IAS and +2 skills for the mercenary; Maxroll endgame helm, socket it with a Ral rune for fire resistance.', [maxroll()], { unique: "Andariel's Visage" }),
  ]),
]
