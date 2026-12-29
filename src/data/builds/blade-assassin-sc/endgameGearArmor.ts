import type { EndgameGearSlot, SourceRef } from '../types'
import { SOURCE, src } from './sources'
import { opt, slot } from './endgameGearUtil'

const maxroll = (): SourceRef => src(SOURCE.maxrollBlade)
const normal = (at: number): SourceRef => src(SOURCE.scNormal, at)
const nightmare = (at: number): SourceRef => src(SOURCE.scNightmare, at)
const hell1 = (at: number): SourceRef => src(SOURCE.scHell1, at)
const hell2 = (at: number): SourceRef => src(SOURCE.scHell2, at)
const rotwNormal = (at: number): SourceRef => src(SOURCE.rotwNormal, at)
const rotwNightmare = (at: number): SourceRef => src(SOURCE.rotwNightmare, at)
const rotwHell = (at: number): SourceRef => src(SOURCE.rotwHell, at)
const d2data = (): SourceRef => src(SOURCE.d2data)

export const HELM: EndgameGearSlot = slot('helm', 'Helmet', [
  opt('budget', 'Lore', '+1 skills and lightning resistance on a cheap 2-socket Cap or helm.', [maxroll(), rotwHell(79), d2data()], { base: '2-socket helm', runewordId: 'lore' }),
  opt('budget', 'Wisdom', '15 to 25% bonus attack rating, Cannot Be Frozen and 4 to 8% mana steal; piercing does nothing for Blade Fury and it is a budget bridge.', [hell1(317), hell1(531), rotwNightmare(8061), d2data()], { base: '3-socket helm', runewordId: 'wisdom' }),
  opt('mid', "Sigon's Visor", "+1 skills and set bonuses with Sigon's Gage or Sabot on a Great Helm.", [nightmare(4809), d2data()], { base: 'Great Helm', requirement: 'Great Helm: 63 Str / level 6', requiredStrength: 63 }),
  opt('mid', 'Tarnhelm', '+1 skills, mana and magic find on a cheap unique helm.', [maxroll(), d2data()], { base: 'Skull Cap', unique: 'Tarnhelm' }),
  opt('mid', 'Rockstopper', 'Resistances and damage reduction on a cheap unique helm.', [maxroll(), d2data()], { base: 'Sallet', unique: 'Rockstopper' }),
  opt('best', 'Harlequin Crest', '+2 skills, life, mana, damage reduction and magic find; socket it with a jewel or resistance rune.', [maxroll(), d2data()], { base: 'Shako', unique: 'Harlequin Crest' }),
  opt('best', 'Crown of Ages', 'Damage reduction, resistances and sockets on a high Strength helm.', [maxroll(), d2data()], { base: 'Corona', unique: 'Crown of Ages' }),
  opt('best', "Guillaume's Face", 'Crushing blow and deadly strike for the Uber variant; needs 115 Strength.', [maxroll(), d2data()], { base: 'Winged Helm', requirement: 'Winged Helm: 115 Str / level 34', requiredStrength: 115 }),
  opt('best', "Kira's Guardian", 'Cannot Be Frozen, resistances and faster hit recovery on a high-level circlet-type helm.', [maxroll(), d2data()], { base: 'Tiara', requirement: 'Tiara: level 77' }),
  opt('best', 'Vampire Gaze', 'Life and mana leech with damage reduction on a Grim Helm.', [maxroll(), d2data()], { base: 'Grim Helm', requirement: 'Grim Helm: 58 Str / level 41', requiredStrength: 58 }),
])

export const BODY: EndgameGearSlot = slot('body', 'Body armor', [
  opt('budget', 'Treachery', '+2 Assassin skills plus level 15 Fade and Venom procs; the Fade proc overwrites Burst of Speed.', [nightmare(6892), rotwNightmare(8257), maxroll(), d2data()], { base: '3-socket body armor', runewordId: 'treachery' }),
  opt('budget', 'Hustle (Hysteria in RotW)', '65% faster run/walk, 40% IAS, FHR and 10 all resistance for Shael Ko Eld; Hysteria is the RotW body armor name.', [hell2(2918), rotwNightmare(6687), maxroll(), d2data()], { base: '3-socket body armor', runewordId: 'hustle' }),
  opt('budget', 'Smoke', 'Cheap all resistances when Treachery or Hustle is not ready.', [maxroll(), d2data()], { base: '2-socket body armor', runewordId: 'smoke' }),
  opt('mid', 'Duress', 'Crushing blow, open wounds and resistances on a 3-socket armor.', [maxroll(), rotwNightmare(8094), d2data()], { base: '3-socket body armor', runewordId: 'duress' }),
  opt('mid', "Duriel's Shell", 'Cannot Be Frozen, life, resistances and defense; the RotW HC run used it to keep Burst of Speed.', [rotwHell(10715), d2data()], { base: 'Cuirass', requirement: 'Cuirass: 65 Str / level 41', requiredStrength: 65 }),
  opt('best', 'Enigma', 'Teleport, Strength per level, +2 skills and faster run/walk; top armor for the endgame setup.', [maxroll(), d2data()], { base: 'Mage Plate', requirement: 'Mage Plate: 55 Str / level 25; Enigma requires level 65', requiredStrength: 55 }),
  opt('best', 'Fortitude', 'Off-weapon Enhanced Damage, resistances and life; the Uber variant swaps to it against Mephisto.', [maxroll(), d2data()], { base: 'Archon Plate', requirement: 'Archon Plate: 103 Str / level 63; Fortitude requires level 59', requiredStrength: 103 }),
  opt('best', 'Chains of Honor', '+2 skills, resistances and damage to demons and undead on an Archon Plate.', [maxroll(), d2data()], { base: 'Archon Plate', requirement: 'Archon Plate: 103 Str / level 63; Chains of Honor requires level 63', requiredStrength: 103 }),
])

export const GLOVES: EndgameGearSlot = slot('gloves', 'Gloves', [
  opt('budget', "Cleglaw's Pincers", "Completes Cleglaw's set with crushing blow and knockback.", [maxroll(), d2data()], { base: 'Chain Gloves', requirement: 'Chain Gloves: 25 Str / level 4', requiredStrength: 25 }),
  opt('budget', 'Heavy Gloves of Alacrity', '20% IAS with cold resistance as an easy shopped magic glove.', [maxroll(), d2data()], { base: 'Heavy Gloves' }),
  opt("budget", "Death's Hand", "With Death's Guard it gives Cannot Be Frozen, 30% IAS and +15 all resistance.", [maxroll(), d2data()], { base: 'Leather Gloves', requirement: "Leather Gloves: no Strength or Dexterity requirement; Death's Hand requires level 6" }),
  opt('mid', "Sigon's Gage", "30% IAS and partial set bonuses with Sigon's Wrap or Sabot; worn in the SC Hell run.", [hell1(1983), hell2(7189), d2data()], { base: 'Gauntlets', requirement: "Gauntlets: 60 Str / level 6", requiredStrength: 60 }),
  opt('mid', "Horazon's Hold", 'Crushing blow, attack rating, damage, Dexterity and life; used in the RotW HC run.', [rotwHell(111), d2data()], { base: 'Demonhide Gloves', requirement: "Demonhide Gloves: 20 Str / level 48", requiredStrength: 20 }),
  opt('best', 'Laying of Hands', '20% IAS and 350% damage to demons; a strong Hell glove.', [maxroll(), d2data()], { base: 'Bramble Mitts', requirement: 'Bramble Mitts: 50 Str / level 63', requiredStrength: 50 }),
  opt('best', "Dracul's Grasp", 'Life Tap on striking and Open Wounds; useful for Ubers and dangerous packs.', [maxroll(), d2data()], { base: 'Vampirebone Gloves', requirement: 'Vampirebone Gloves: 50 Str / level 76', requiredStrength: 50 }),
  opt('best', 'Steelrend', 'Crushing blow and enhanced damage at a high 185 Strength cost.', [maxroll(), d2data()], { base: 'Ogre Gauntlets', requirement: 'Ogre Gauntlets: 185 Str / level 70', requiredStrength: 185 }),
])

export const BELT: EndgameGearSlot = slot('belt', 'Belt', [
  opt('budget', "Death's Guard", "With Death's Hand it gives Cannot Be Frozen, 30% IAS and +15 all resistance.", [maxroll(), d2data()], { base: 'Sash', requirement: "Sash: no Strength or Dexterity requirement; Death's Guard requires level 6" }),
  opt('budget', "Hsarus' Iron Stay", "With Hsarus' Iron Heel it gives attack rating; early cheap set.", [maxroll(), normal(3170), d2data()], { base: 'Belt', requirement: "Belt: 25 Str / level 3", requiredStrength: 25 }),
  opt('budget', 'Magic 3-row belt', 'Carries extra potions; mana per kill does not work on Blade Sentinel.', [rotwNormal(1511), d2data()], { base: 'Belt', requirement: 'Belt base: 25 Str / level 0', requiredStrength: 25 }),
  opt('mid', 'String of Ears', '15% damage reduction and life leech; cheap defensive belt.', [maxroll(), d2data()], { base: 'Demonhide Sash', unique: 'String of Ears' }),
  opt('mid', "Sigon's Wrap", "Set bonuses with Sigon's Gage or Sabot; 60 Strength.", [nightmare(4809), d2data()], { base: 'Plated Belt', requirement: "Plated Belt: 60 Str / level 6", requiredStrength: 60 }),
  opt('mid', 'Mesh Belt 4-row upgrade', 'Upgraded Mesh Belt gives four potion rows; the SC run upgraded at 60 Strength.', [hell1(2982), nightmare(8166), d2data()], { base: 'Mesh Belt', requirement: 'Mesh Belt: 58 Str / level 25', requiredStrength: 58 }),
  opt('best', "Verdungo's Hearty Cord", 'Life, vitality, FHR and damage reduction; strong defensive belt.', [maxroll(), d2data()], { base: 'Mithril Coil', unique: "Verdungo's Hearty Cord" }),
  opt('best', 'Arachnid Mesh', '+1 skills, 20% FCR and mana; high-level caster belt.', [maxroll(), d2data()], { base: 'Spiderweb Sash', unique: 'Arachnid Mesh' }),
  opt('best', "Tal Rasha's Fire-Spun Cloth", 'Resistances, magic find and life on a Mesh Belt.', [maxroll(), d2data()], { base: 'Mesh Belt', requirement: "Mesh Belt: 58 Str / level 53", requiredStrength: 58 }),
])

export const BOOTS: EndgameGearSlot = slot('boots', 'Boots', [
  opt('budget', "McAuley's Riprap", '40% faster run/walk, 100 attack rating, +5 Strength and +10 Dexterity; used in the RotW HC run.', [rotwHell(153), rotwHell(10799), d2data()], { base: 'Heavy Boots', requirement: "Heavy Boots: 18 Str / level 20", requiredStrength: 18 }),
  opt('budget', "Hsarus' Iron Heel", "Faster run/walk and attack rating with Hsarus' Iron Stay.", [normal(3170), nightmare(108), d2data()], { base: 'Chain Boots', unique: "Hsarus' Iron Heel" }),
  opt('budget', "Sigon's Sabot", "20% faster run/walk and set bonuses with Sigon's Gage or Wrap.", [rotwNormal(6225), d2data()], { base: 'Greaves', requirement: "Greaves: 70 Str / level 6", requiredStrength: 70 }),
  opt('mid', 'Waterwalk', 'Faster run/walk, life, fire resistance and cold absorb.', [maxroll(), d2data()], { base: 'Sharkskin Boots', unique: 'Waterwalk' }),
  opt('mid', "Natalya's Soul", 'Faster run/walk with cold and lightning resistance.', [maxroll(), d2data()], { base: 'Mesh Boots', unique: "Natalya's Soul" }),
  opt('best', 'War Traveler', 'Magic find, damage and stats on Battle Boots.', [maxroll(), d2data()], { base: 'Battle Boots', unique: 'War Traveler' }),
  opt('best', "Aldur's Advance", '40% faster run/walk, life and fire resistance on Battle Boots.', [maxroll(), d2data()], { base: 'Battle Boots', unique: "Aldur's Advance" }),
  opt('best', 'Sandstorm Trek', 'Faster hit recovery, Strength, Vitality and poison resistance.', [maxroll(), d2data()], { base: 'Scarabshell Boots', requirement: 'Scarabshell Boots: 91 Str / level 64', requiredStrength: 91 }),
  opt('best', 'Gore Rider', 'Crushing blow, open wounds and faster run/walk; Uber variant boot.', [maxroll(), d2data()], { base: 'War Boots', requirement: 'War Boots: 125 Str / level 47', requiredStrength: 125 }),
])

export const MERC_ARMOR: EndgameGearSlot = slot('merc-armor', 'Mercenary armor', [
  opt('budget', 'Smoke', 'Cheap all resistances for the mercenary.', [maxroll(), d2data()], { base: '2-socket body armor', runewordId: 'smoke' }),
  opt('mid', 'Treachery', '+2 Assassin skills, IAS and Fade or Venom procs; the Starter planner uses Tigulated Mail at 86 Strength and level 25.', [maxroll(), d2data()], { base: '3-socket body armor', runewordId: 'treachery' }),
  opt('mid', 'Duress', 'Crushing blow, open wounds and resistances for cheap.', [maxroll(), d2data()], { base: '3-socket body armor', runewordId: 'duress' }),
  opt('mid', "Duriel's Shell", 'Cannot Be Frozen, life and resistances; the RotW HC run used it on the mercenary.', [rotwHell(10715), d2data()], { base: 'Cuirass', requirement: 'Cuirass: 65 Str / level 41', requiredStrength: 65 }),
  opt('best', 'Fortitude', 'High damage and resistances; Maxroll endgame mercenary armor on a Sacred Armor.', [maxroll(), d2data()], { base: 'Sacred Armor', requirement: 'Sacred Armor: 232 Str / level 66; Fortitude requires level 59', requiredStrength: 232 }),
])

export const MERC_HELM: EndgameGearSlot = slot('merc-helm', 'Mercenary helmet', [
  opt('budget', 'Bulwark', '6% life steal, 13% damage reduction, replenish life and life; Starter planner and RotW HC recommend it.', [rotwNightmare(7357), maxroll(), d2data()], { base: '3-socket helm', runewordId: 'bulwark' }),
  opt('mid', "Tal Rasha's Horadric Crest or Rockstopper", 'Resistances and life leech on cheap unique helms.', [maxroll(), d2data()], { unique: ["Tal Rasha's Horadric Crest", 'Rockstopper'] }),
  opt('best', "Andariel's Visage", 'Life leech, IAS and +2 skills for the mercenary; socket a Ral rune for fire resistance.', [maxroll(), d2data()], { base: 'Demonhead', unique: "Andariel's Visage" }),
])
