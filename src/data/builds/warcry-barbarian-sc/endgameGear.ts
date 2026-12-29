import type { EndgameGearOption, EndgameGearSlot, GearSlot, GearTier, SourceRef } from '../types'
import { SOURCE, src } from './sources'
import { baseRequirement, runewordRequirement } from '../itemRequirements'
import { uniqueSetRequirement } from '../uniqueSetRequirements'
import { findRunewordById } from '../../runes/runewords'

const maxroll = () => src(SOURCE.maxrollWarCry)
const leveling = () => src(SOURCE.maxrollLeveling)
const guide = (at: number) => src(SOURCE.barbGuide, at)
const scNormal = (at: number) => src(SOURCE.scNormal, at)
const scNightmare = (at: number) => src(SOURCE.scNightmare, at)
const scHell = (at: number) => src(SOURCE.scHell, at)
const rotwNormal = (at: number) => src(SOURCE.rotwNormal, at)
const rotwNightmare = (at: number) => src(SOURCE.rotwNightmare, at)
const rotwHell = (at: number) => src(SOURCE.rotwHell, at)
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
  },
): EndgameGearOption {
  const sockets = extra?.sockets ?? (extra?.runewordId ? findRunewordById(extra.runewordId)?.sockets : undefined)
  const requirement = extra?.requirement
    ? { requirement: extra.requirement }
    : extra?.unique
      ? uniqueSetRequirement(extra.unique)
      : extra?.runewordId
        ? runewordRequirement(extra.base, extra.runewordId, sockets)
        : extra?.base
          ? baseRequirement(extra.base, sockets)
          : { requirement: 'No Strength or Dexterity requirement.' }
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

const noReq = 'No Strength or Dexterity requirement.'
const craftedReq = 'Crafted item: no Strength or Dexterity requirement.'

const weapon = slot('weapon', 'Weapon', [
  opt('budget', 'Spirit', '+2 skills, mana, resistances and 25 to 35% Faster Cast Rate on a cheap Crystal Sword.', [leveling(), scHell(291), scNightmare(6026)], { base: '4-socket Crystal Sword', runewordId: 'spirit' }),
  opt('budget', 'Suicide Branch', '+1 skills, 50% Faster Cast Rate and mana before dual Spirits.', [leveling(), guide(411)], { base: 'Burnt Wand', requirement: '25 Str / level 33' }),
  opt('budget', 'Spectral Shard', '+10 all resistances and 50% Faster Cast Rate on a cheap dagger.', [leveling(), guide(411)], { base: 'Blade', requirement: '35 Str / 51 Dex / level 25' }),
  opt('mid', 'Wizardspike', 'Faster Cast Rate and large all resistances on a cheap wand before Heart of the Oak.', [maxroll(), d2data()], { unique: 'Wizardspike' }),
  opt('mid', 'Black', '40% Crushing Blow boss swap with Concentrate; keep a 3-socket Flail and the Thul Io Nef runes.', [leveling(), scHell(11019), rotwNightmare(6370)], { base: '3-socket Flail', requirement: 'Flail 41 Str / 35 Dex; Black requires level 35' }),
  opt('mid', 'Crushflange', 'Cheap Crushing Blow mace for the boss swap with Concentrate.', [leveling(), scHell(11019)], { base: 'Mace', requirement: '27 Str / level 9' }),
  opt('mid', 'Echoing Short Spear', '+Warcries throwing stat stick for the weapon swap before Heart of the Oak.', [leveling(), maxroll()], { base: 'Short Spear', requirement: '40 Str / 40 Dex' }),
  opt('best', 'Heart of the Oak', '+3 skills, 40% Faster Cast Rate and resistances in a 4-socket Flail; dual Heart of the Oak beats dual Spirit at the top end.', [maxroll(), guide(413), scHell(580), scHell(10966)], { base: '4-socket Flail', runewordId: 'heart-of-the-oak' }),
  opt('best', 'Bloodpact Shard', 'High-end caster weapon option with skills and mana on a Mithril Point.', [maxroll()], { base: 'Mithril Point', requirement: 'level 67' }),
])

const offhand = slot('offhand', 'Off-hand or shield', [
  opt('budget', 'Spirit (second)', 'Second Spirit Crystal Sword for +2 skills, Faster Cast Rate, mana and resistances; the softcore plan dual-wields two of these.', [leveling(), scHell(291), scHell(10966)], { base: '4-socket Crystal Sword', runewordId: 'spirit' }),
  opt('budget', "Ancient's Pledge", '43 to 48 all resistances in a cheap Kite Shield if you carry a shield for the boss swap.', [leveling(), rotwNormal(71)], { base: '3-socket Kite Shield', runewordId: 'ancients-pledge' }),
  opt('budget', 'Rhyme', 'Cannot Be Frozen and resistances in a 25 Strength Bone Shield for the Crushing Blow boss swap.', [leveling(), scHell(11051), scHell(4505)], { base: '2-socket Bone Shield', runewordId: 'rhyme' }),
  opt('mid', 'Lidless Wall', '+1 skills, Faster Cast Rate and mana on a cheap Grim Shield.', [maxroll()], { base: 'Grim Shield', unique: 'Lidless Wall' }),
  opt('best', 'Heart of the Oak (second)', 'Second Heart of the Oak Flail for dual Heart of the Oak at the top end.', [maxroll(), scHell(580), scHell(10966)], { base: '4-socket Flail', runewordId: 'heart-of-the-oak' }),
  opt('best', 'Spirit Monarch', '+2 skills, Faster Cast Rate, mana and resistances in a Monarch shield, but the base needs 156 Strength and level 54.', [maxroll(), leveling()], { base: '4-socket Monarch', runewordId: 'spirit' }),
  opt('best', 'Stormshield', '35% damage reduction and block for a Hardcore setup with 130 Dexterity for 75% block; the softcore dual-wield plan skips it.', [maxroll(), scHell(650)], { base: 'Monarch', unique: 'Stormshield' }),
])

const helm = slot('helm', 'Helmet', [
  opt('budget', 'Lore', '+1 skills, lightning resistance and mana per kill on a cheap 2-socket helm.', [leveling(), guide(965), scNightmare(3131)], { base: '2-socket helm', runewordId: 'lore' }),
  opt('budget', 'Tarnhelm or Peasant Crown', 'Cheap +skills, mana or magic find while you wait for Lore or a better helm.', [maxroll(), leveling()], { unique: ['Tarnhelm', 'Peasant Crown'] }),
  opt('mid', 'Bulwark', 'Cheap Shael Io Sol survivability helm with life steal, damage reduction and life; Ground, Temper, Hearth and Cure are the sibling Io recipes.', [maxroll(), leveling()], { base: '3-socket helm', runewordId: 'bulwark' }),
  opt('mid', "Immortal King's Will", '+2 to Warcries with two sockets and magic find on a barbarian Avenger Guard.', [guide(1020)], { base: 'Avenger Guard', requirement: '65 Str / level 47' }),
  opt('best', 'Harlequin Crest', '+2 skills, life, mana, damage reduction and magic find in a Shako.', [maxroll(), d2data()], { base: 'Shako', unique: 'Harlequin Crest' }),
  opt('best', "Arreat's Face", '+2 barbarian skills, all resistances and stats, but the Slayer Guard needs 118 Strength.', [maxroll(), scHell(10897), d2data()], { base: 'Slayer Guard', requirement: '118 Str / level 42' }),
  opt('best', 'Echoing Destroyer Helm of the Whale', '+3 Warcries and big life on a magic Destroyer Helm, which needs 151 Strength.', [maxroll(), d2data()], { base: 'Destroyer Helm', requirement: '151 Str / level 54' }),
])

const body = slot('body', 'Body armor', [
  opt('budget', 'Stealth', '25% Faster Run/Walk, 25% Faster Cast Rate and 25% Faster Hit Recovery for two cheap runes.', [leveling(), d2data()], { base: '2-socket body armor', runewordId: 'stealth' }),
  opt('budget', 'Smoke', 'Cheap all resistances on a 2-socket body armor if Stealth leaves you short.', [maxroll(), d2data()], { base: '2-socket body armor', runewordId: 'smoke' }),
  opt('mid', 'Skin of the Vipermagi', '+1 skills, resistances and Faster Cast Rate on a cheap Serpentskin Armor.', [maxroll(), guide(693)], { unique: 'Skin of the Vipermagi' }),
  opt('mid', "Skullder's Ire", '+1 skills and magic find for the Magic Find setup.', [maxroll()], { unique: "Skullder's Ire" }),
  opt('mid', 'Treachery', 'Shael Thul Lem for resistance Fade and Increased Attack Speed; fine for you or the mercenary.', [maxroll(), d2data()], { base: '3-socket body armor', runewordId: 'treachery' }),
  opt('best', 'Enigma', 'Teleport, +2 skills and Strength; Mage Plate is the lowest Strength base at 55 Strength.', [maxroll(), d2data()], { base: '3-socket Mage Plate', runewordId: 'enigma' }),
  opt('best', 'Chains of Honor', '+2 skills and resistances on a 4-socket armor for you or the mercenary.', [maxroll(), d2data()], { base: '4-socket body armor', runewordId: 'chains-of-honor' }),
])

const gloves = slot('gloves', 'Gloves', [
  opt('budget', 'Bloodfist', '40 life, 10% Increased Attack Speed and 30% Faster Hit Recovery for cheap.', [leveling(), d2data()], { unique: 'Bloodfist' }),
  opt('budget', 'Chance Guards', 'Magic find and gold while leveling.', [maxroll()], { unique: 'Chance Guards' }),
  opt('budget', 'Shopped resistance gloves', 'Rare or magic gloves with resistances, life or Faster Cast Rate from Nightmare and Hell vendors.', [maxroll(), leveling()], { base: 'Heavy Gloves', requirement: noReq }),
  opt('mid', 'Magefist', '20% Faster Cast Rate, mana regeneration and +1 fire skills on Light Gauntlets.', [maxroll(), d2data()], { unique: 'Magefist' }),
  opt('mid', 'Frostburn', '40% maximum mana and +2 to Cold Skills, a cheap boost to your mana pool.', [maxroll(), guide(999)], { base: 'Gauntlets', requirement: '60 Str / level 29' }),
  opt('mid', 'Blood crafted gloves', 'Crafted Heavy Gloves with Perfect Ruby, Nef and a jewel for Crushing Blow and life.', [leveling()], { requirement: craftedReq }),
  opt('best', "Trang-Oul's Claws", '20% Faster Cast Rate with cold resistance and poison skill bonuses on Heavy Bracers.', [maxroll(), scHell(1489)], { unique: "Trang-Oul's Claws" }),
])

const belt = slot('belt', 'Belt', [
  opt('budget', 'Shopped life and resistance belt', 'Vendor belts with life and resistances; a Demonhide Sash also adds a potion row.', [leveling(), scNightmare(834)], { requirement: 'Demonhide Sash 20 Str / level 24; Heavy Belt 45 Str; Plated Belt 60 Str' }),
  opt('budget', 'Goldwrap', 'Cheap Increased Attack Speed and magic find on a Heavy Belt.', [maxroll(), d2data()], { unique: 'Goldwrap' }),
  opt('mid', 'String of Ears', 'Damage reduction, life leech and Faster Hit Recovery on a cheap Demonhide Sash.', [maxroll(), d2data()], { unique: 'String of Ears' }),
  opt('best', 'Arachnid Mesh', '+1 skills, 20% Faster Cast Rate and mana on a Spiderweb Sash.', [maxroll(), d2data()], { unique: 'Arachnid Mesh' }),
  opt('best', "Verdungo's Hearty Cord", 'Life, vitality, Faster Hit Recovery and damage reduction on a Mithril Coil.', [maxroll(), d2data()], { unique: "Verdungo's Hearty Cord" }),
  opt('best', "Gheed's Wager", 'High-end Troll Belt option from the new season with life and resistances.', [maxroll(), d2data()], { base: 'Troll Belt', requirement: '151 Str / level 71' }),
])

const boots = slot('boots', 'Boots', [
  opt('budget', 'Shopped resistance boots', 'Boots are resistance carriers: look for cold, fire and lightning resistance with life or Faster Run/Walk.', [maxroll(), leveling(), scHell(208)], { requirement: 'Heavy Boots 18 Str; Sharkskin Boots 47 Str / level 25; Mesh Boots 65 Str / level 25' }),
  opt('budget', "Hsarus' Iron Heel", 'Faster Run/Walk and resistances on cheap Chain Boots.', [maxroll(), d2data()], { unique: "Hsarus' Iron Heel" }),
  opt('mid', 'Waterwalk', 'Faster Run/Walk, life, fire resistance and cold absorb on Sharkskin Boots.', [maxroll(), d2data()], { unique: 'Waterwalk' }),
  opt('mid', 'Silkweave', 'Faster Run/Walk and increased maximum mana on Mesh Boots.', [maxroll(), d2data()], { base: 'Mesh Boots', requirement: '65 Str / level 36' }),
  opt('mid', "Natalya's Soul", 'Faster Run/Walk with cold and lightning resistance on Mesh Boots.', [maxroll(), d2data()], { unique: "Natalya's Soul" }),
  opt('best', 'Sandstorm Trek', 'Faster Run/Walk, Strength, vitality, poison resistance and Faster Hit Recovery on Scarabshell Boots.', [maxroll(), d2data()], { base: 'Scarabshell Boots', requirement: '91 Str / level 64' }),
  opt('best', 'Marrowwalk', 'Faster Run/Walk, Strength and Dexterity on Boneweave Boots, but the base needs 118 Strength.', [maxroll(), d2data()], { base: 'Boneweave Boots', requirement: '118 Str / level 66' }),
  opt('best', 'War Traveler', 'Magic find, damage and stats for the Magic Find setup on Battle Boots.', [maxroll(), d2data()], { unique: 'War Traveler' }),
  opt('best', "Aldur's Advance", 'High Faster Run/Walk, life and fire resistance on Battle Boots.', [maxroll(), d2data()], { unique: "Aldur's Advance" }),
])

const amulet = slot('amulet', 'Amulet', [
  opt('budget', 'Rare life and resistance amulet', 'Life, resistances and skills on a rare amulet while you wait for a target piece.', [maxroll(), leveling()], { requirement: noReq }),
  opt('budget', 'The Eye of Etlich', 'Cheap +1 skills, life leech and cold damage.', [maxroll()], { base: 'Amulet', requirement: 'level 15' }),
  opt('mid', 'Caster crafted amulet', 'Crafted amulet with +1 barbarian skills, Faster Cast Rate, mana and resistances.', [scHell(1489), maxroll()], { requirement: craftedReq }),
  opt('mid', 'Entropy Locket', 'Cheap mid unique amulet option.', [maxroll()], { base: 'Amulet', requirement: 'level 54' }),
  opt('best', "Mara's Kaleidoscope", '+2 skills, 20 to 30 all resistances and stats.', [maxroll(), d2data()], { unique: "Mara's Kaleidoscope" }),
  opt('best', 'Echoing Amulet of the Apprentice', '+3 to Warcries and 10% Faster Cast Rate on a shopped magic amulet.', [maxroll()], { requirement: noReq }),
])

const rings = slot('ring', 'Rings', [
  opt('budget', 'Nagelring', 'Cheap magic find, attack rating and life leech.', [maxroll()], { requirement: 'level 7' }),
  opt('budget', 'Manald Heal', 'Cheap mana per hit and mana regeneration to support War Cry.', [maxroll()], { requirement: 'level 15' }),
  opt('mid', 'Rare Faster Cast Rate and resistance ring', 'Rare ring with Faster Cast Rate, life, mana and resistances for the 105% breakpoint and Hell resists.', [maxroll(), scHell(208)], { requirement: noReq }),
  opt('mid', 'Stone of Jordan', '+1 skills and big mana on a cheap unique ring.', [maxroll(), guide(491)], { unique: 'Stone of Jordan' }),
  opt('mid', 'Dwarf Star', 'Life, fire absorb and gold find on a cheap unique ring.', [maxroll()], { requirement: 'level 45' }),
  opt('best', 'Stone of Jordan or Bul-Kathos\' Wedding Band', '+1 skills with mana on Stone of Jordan or life on Bul-Kathos\' Wedding Band; two Stone of Jordan is the top caster pick.', [maxroll(), guide(491)], { unique: ['Stone of Jordan', "Bul-Kathos' Wedding Band"] }),
  opt('best', 'Rare Faster Cast Rate and resistance ring', 'Rare ring with Faster Cast Rate, life, mana and resistances to finish the FCR and resist targets.', [maxroll(), scHell(208)], { requirement: noReq }),
])

const charms = slot('charms', 'Charms', [
  opt('budget', 'Life and resistance small charms', 'Small charms with resistances, life and mana fill gaps while you level.', [maxroll(), leveling()], { requirement: noReq }),
  opt('mid', "Gheed's Fortune", 'Experience, gold and magic find on one charm.', [maxroll(), d2data()], { unique: "Gheed's Fortune" }),
  opt('mid', '+Warcries grand charms', '+Warcries skiller grand charms, ideally with life, are the main damage charm upgrade.', [maxroll(), guide(607), guide(626)], { requirement: noReq }),
  opt('best', 'Hellfire Torch and Annihilus', 'Barbarian Hellfire Torch and Annihilus add skills, stats and resistances.', [maxroll(), d2data()], { unique: ['Hellfire Torch', 'Annihilus'] }),
  opt('best', 'Bone Break', 'Physical immunity sunder charm; pair it with Grim Ward to break physical immunes.', [maxroll(), d2data()], { base: 'Grand Charm', requirement: 'level 75' }),
])

const weaponSwap = slot('weapon-swap', 'Weapon swap', [
  opt('budget', 'Staff of Teleportation', 'Teleport charges for escape and skipping walls until Enigma; shop Ormus at levels 19 to 23.', [leveling(), scNormal(7512), scHell(650)], { base: 'staff with Teleport charges' }),
  opt('mid', 'Spellsteel', 'Teleport charges on a Bearded Axe, with Faster Cast Rate and mana as a bonus.', [maxroll()], { base: 'Bearded Axe', requirement: '92 Str / level 39' }),
  opt('best', 'Call to Arms', 'Battle Command and Battle Orders on weapon swap for bigger buffs; the Berserker Axe base needs 138 Strength and 59 Dexterity at level 64.', [maxroll(), d2data()], { base: '5-socket Berserker Axe', runewordId: 'call-to-arms' }),
  opt('best', '6x Ist Crystal Sword', 'Magic Find swap weapon with six Ist runes in a 6-socket Crystal Sword.', [maxroll()], { base: '6-socket Crystal Sword', requirement: '43 Str' }),
  opt('best', 'Blade of Ali Baba', 'Magic Find swap option with two Ist sockets on a Tulwar.', [maxroll()], { base: 'Tulwar', requirement: '70 Str / 42 Dex / level 35' }),
])

export const PLAYER_GEAR: EndgameGearSlot[] = [weapon, offhand, helm, body, gloves, belt, boots, amulet, rings, charms, weaponSwap]

export const MERC_GEAR: EndgameGearSlot[] = [
  slot('merc-weapon', 'Mercenary weapon', [
    opt('budget', 'Insight', 'Meditation aura solves War Cry mana; a 4-socket Bill from Lower Kurast is the standard base.', [scNightmare(1514), maxroll(), d2data()], { base: '4-socket Bill', runewordId: 'insight' }),
    opt('budget', 'Strength', 'Amn Tir for 25% Crushing Blow on bosses for the mercenary.', [scHell(11082)], { base: '2-socket Flail', runewordId: 'strength' }),
    opt('mid', 'Insight (Thresher)', 'Higher mercenary damage on a 4-socket Thresher while keeping the Meditation aura.', [maxroll(), d2data()], { base: '4-socket Thresher', runewordId: 'insight' }),
    opt('mid', 'Woestave', '50% Slows Target on a Halberd locks down Baal for the mercenary; used by the hardcore run.', [rotwNightmare(11600), rotwHell(6088)], { base: 'Halberd', requirement: '75 Str / 47 Dex / level 28' }),
    opt('best', "The Reaper's Toll", '33% Chance to cast Decrepify on striking breaks some physical immunes and boosts mercenary damage.', [maxroll(), d2data()], { base: 'Thresher', requirement: '152 Str / 118 Dex / level 75' }),
  ]),
  slot('merc-armor', 'Mercenary armor', [
    opt('budget', 'Smoke', 'Cheap all resistances for the mercenary on a 2-socket body armor.', [maxroll(), d2data()], { base: '2-socket body armor', runewordId: 'smoke' }),
    opt('mid', 'Treachery', 'Fade resistances, Increased Attack Speed and survivability for the mercenary.', [maxroll(), d2data()], { base: '3-socket body armor', runewordId: 'treachery' }),
    opt('mid', 'Duress', 'Crushing Blow, Open Wounds and resistances for the mercenary.', [maxroll(), d2data()], { base: '3-socket body armor', runewordId: 'duress' }),
    opt('mid', "Duriel's Shell", 'Cannot Be Frozen, resistances and life on a cheap Cuirass.', [maxroll()], { base: 'Cuirass', requirement: '65 Str / level 41' }),
    opt('best', 'Fortitude', '300% enhanced damage and resistances for the mercenary on a 4-socket body armor.', [maxroll(), d2data()], { base: '4-socket body armor', runewordId: 'fortitude' }),
    opt('best', 'Chains of Honor', '+2 skills and resistances for the mercenary on a 4-socket body armor.', [maxroll(), d2data()], { base: '4-socket body armor', runewordId: 'chains-of-honor' }),
  ]),
  slot('merc-helm', 'Mercenary helmet', [
    opt('budget', 'Bulwark', 'Shael Io Sol for life steal, damage reduction and life on a 3-socket helm.', [maxroll(), d2data()], { base: '3-socket helm', runewordId: 'bulwark' }),
    opt('budget', 'Temper', 'Shael Io Ral fire resistance helm runeword for the mercenary.', [maxroll(), d2data()], { base: '3-socket helm', runewordId: 'temper' }),
    opt('mid', 'Rockstopper', 'Resistances and damage reduction on a cheap Sallet.', [maxroll(), d2data()], { unique: 'Rockstopper' }),
    opt('mid', "Tal Rasha's Horadric Crest", 'Life, life leech and resistances on a Death Mask.', [maxroll(), d2data()], { unique: "Tal Rasha's Horadric Crest" }),
    opt('mid', 'Vampire Gaze', 'Life and mana leech, damage reduction and cold damage on a Grim Helm.', [maxroll()], { base: 'Grim Helm', requirement: '58 Str / level 41' }),
    opt('best', "Andariel's Visage", 'Life leech, Increased Attack Speed and +2 skills for the mercenary; socket it with a Ral rune for fire resistance.', [maxroll(), d2data()], { unique: "Andariel's Visage" }),
    opt('best', "Guillaume's Face", 'Crushing Blow, Deadly Strike, Strength and Faster Hit Recovery for mercenary boss damage.', [maxroll()], { base: 'Winged Helm', requirement: '115 Str / level 34' }),
  ]),
]
