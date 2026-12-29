import type { EndgameGearSlot } from '../types'
import { maxroll, normal, nightmare, hell, rotwNormal, rotwNightmare, d2data, opt, slot } from './endgameGearUtil'

const helm = slot('helm', 'Helmet', [
  opt(
    'budget',
    'Lore',
    '+1 all skills and 30% lightning resistance on a cheap 2-socket helm.',
    [maxroll(), nightmare(4565), d2data()],
    { base: '2-socket helm', runewordId: 'lore', sockets: 2 },
  ),
  opt(
    'mid',
    'Harlequin Crest',
    '+2 all skills, life, mana, damage reduction and magic find; strong all-round pick and Magic Find helm.',
    [maxroll(), d2data()],
    { unique: 'Harlequin Crest' },
  ),
  opt(
    'mid',
    "Kira's Guardian",
    'Cannot Be Frozen, resistances and attack rating on a Tiara; a Maxroll alternative helm.',
    [maxroll(), d2data()],
    { requirement: "Tiara base: 0 Str / level 52; Kira's Guardian requires level 77" },
  ),
  opt(
    'mid',
    'Vampire Gaze',
    'Life and mana leech, damage reduction and cold damage; a cheap unique alternative.',
    [maxroll(), d2data()],
    {
      base: 'Grim Helm',
      requirement: 'Grim Helm base: 58 Str / level 25; Vampire Gaze requires level 41',
      requiredStrength: 58,
    },
  ),
  opt(
    'best',
    "Griffon's Eye",
    '-enemy lightning resistance, +1 skills and FCR; best damage helm, socket with a lightning Rainbow Facet if you have one.',
    [maxroll(), d2data()],
    { unique: "Griffon's Eye" },
  ),
  opt(
    'best',
    'Crown of Ages',
    'Damage reduction, resistances and sockets on a high-Strength helm; Maxroll alternative.',
    [maxroll(), d2data()],
    { unique: 'Crown of Ages' },
  ),
  opt(
    'best',
    "Tal Rasha's Horadric Crest",
    'Life, mana, leech and resistances on a Death Mask; a cheap mid helm.',
    [maxroll(), d2data()],
    { unique: "Tal Rasha's Horadric Crest" },
  ),
])


const body = slot('body', 'Body armor', [
  opt(
    'budget',
    'Stealth',
    'Faster run/walk, faster hit recovery and faster cast rate for two cheap runes; weak by Hell but fine until an upgrade drops.',
    [rotwNormal(1506), d2data()],
    { base: '2-socket body armor', runewordId: 'stealth', sockets: 2 },
  ),
  opt(
    'budget',
    'The Spirit Shroud',
    'Cannot Be Frozen, +1 all skills and magic damage reduction; cheap Cannot Be Frozen fix.',
    [maxroll(), d2data()],
    {
      base: 'Ghost Armor',
      requirement: 'Ghost Armor base: 38 Str / level 22; The Spirit Shroud requires level 28',
      requiredStrength: 38,
    },
  ),
  opt(
    'mid',
    'Treachery',
    '+2 Assassin skills, 45% IAS and a Fade proc; its Fade proc overwrites Burst of Speed, so use it when you want Fade up.',
    [maxroll(), hell(3468), d2data()],
    { base: 'Light Plate', runewordId: 'treachery', sockets: 3 },
  ),
  opt(
    'mid',
    'Duress',
    'Crushing blow, Open Wounds and resistances for cheap.',
    [maxroll(), d2data()],
    { base: 'Light Plate', runewordId: 'duress', sockets: 3 },
  ),
  opt(
    'best',
    'Enigma',
    'Teleport, +2 all skills, Strength per character level and faster run/walk; top armor in the Standard setup.',
    [maxroll(), d2data()],
    { base: 'Mage Plate', runewordId: 'enigma', sockets: 3 },
  ),
])


const gloves = slot('gloves', 'Gloves', [
  opt(
    'budget',
    'Magic Heavy Gloves of +Martial Arts',
    '+Martial Arts tab on a 0 Strength base; Maxroll Starter and Standard both use magic gloves.',
    [maxroll(), d2data()],
    { base: 'Heavy Gloves' },
  ),
  opt(
    'mid',
    'Magic Heavy Gloves with +3 Martial Arts and 20% IAS',
    '+3 Martial Arts and 20% increased attack speed is the ideal magic glove roll.',
    [maxroll(), d2data()],
    { base: 'Heavy Gloves' },
  ),
  opt(
    'best',
    'Laying of Hands',
    '20% IAS and fire resistance against demons; a Maxroll alternative glove.',
    [maxroll(), d2data()],
    {
      base: 'Bramble Mitts',
      requirement: 'Bramble Mitts base: 50 Str / level 42; Laying of Hands requires level 63',
      requiredStrength: 50,
    },
  ),
  opt(
    'best',
    'Magefist',
    '+1 fire skills and 20% FCR; cheap glove for Teleport and fire damage.',
    [maxroll(), d2data()],
    { unique: 'Magefist' },
  ),
  opt(
    'best',
    "Dracul's Grasp",
    'Life leech, Open Wounds and Life Tap; used in the Ubers variant.',
    [maxroll(), d2data()],
    {
      base: 'Vampirebone Gloves',
      requirement: "Vampirebone Gloves base: 50 Str / level 47; Dracul's Grasp requires level 76",
      requiredStrength: 50,
    },
  ),
  opt(
    'budget',
    "Death's Hand",
    "Wear with Death's Guard for Cannot Be Frozen, 30% IAS and +15 all resistances.",
    [rotwNightmare(934), d2data()],
    {
      base: 'Leather Gloves',
      requirement: "Leather Gloves base: 0 Str / level 0; Death's Hand requires level 6",
      requiredStrength: 0,
    },
  ),
])


const belt = slot('belt', 'Belt', [
  opt(
    'budget',
    "Hsarus' Iron Stay",
    'Cheap early belt with cold resistance and life from the Hsarus set.',
    [maxroll(), d2data()],
    {
      base: 'Belt',
      requirement: "Belt base: 25 Str / level 0; Hsarus' Iron Stay requires level 3",
      requiredStrength: 25,
    },
  ),
  opt(
    'budget',
    'Shopped life and resistance belt',
    'Vendor belts with life and resistances are cheap upgrades; a 3-row belt carries mana and rejuvenation potions.',
    [normal(2066), d2data()],
    { base: 'Belt', requirement: 'Belt base: 25 Str / level 0', requiredStrength: 25 },
  ),
  opt(
    'budget',
    "Death's Guard",
    "Wear with Death's Hand for Cannot Be Frozen, 30% IAS and +15 all resistances; upgrade the sash to Demonhide later.",
    [rotwNightmare(934), d2data()],
    {
      base: 'Sash',
      requirement: "Sash base: 0 Str / level 0; Death's Guard requires level 6",
      requiredStrength: 0,
    },
  ),
  opt(
    'mid',
    'String of Ears',
    'Damage reduction, life leech and faster hit recovery on a Demonhide Sash.',
    [maxroll(), d2data()],
    { unique: 'String of Ears' },
  ),
  opt(
    'best',
    "Verdungo's Hearty Cord",
    'Life, vitality, faster hit recovery and damage reduction; strong defensive belt.',
    [maxroll(), d2data()],
    { unique: "Verdungo's Hearty Cord" },
  ),
  opt(
    'best',
    'Arachnid Mesh',
    '+1 skills, 20% FCR and mana; key piece of the Maxroll FCR setup.',
    [maxroll(), d2data()],
    { unique: 'Arachnid Mesh' },
  ),
])


const boots = slot('boots', 'Boots', [
  opt(
    'budget',
    "Hsarus' Iron Heel",
    'Faster run/walk and resistances from the Hsarus set; cheap early boot.',
    [maxroll(), d2data()],
    { unique: "Hsarus' Iron Heel" },
  ),
  opt(
    'budget',
    'Magic 30 FRW resistance boots',
    'Boots are resistance carriers; chase cold, fire and lightning resistance with 30% faster run/walk on Heavy Boots or another low-Strength base.',
    [maxroll(), rotwNormal(8766), d2data()],
    { base: 'Heavy Boots' },
  ),
  opt(
    'mid',
    'Waterwalk',
    'Faster run/walk, life, fire resistance and cold absorb; solid mid boot.',
    [maxroll(), d2data()],
    { unique: 'Waterwalk' },
  ),
  opt(
    'mid',
    "Natalya's Soul",
    'Faster run/walk with cold and lightning resistance.',
    [maxroll(), d2data()],
    { unique: "Natalya's Soul" },
  ),
  opt(
    'best',
    "Aldur's Advance",
    'High faster run/walk, life and fire resistance; strong endgame boot.',
    [maxroll(), d2data()],
    { unique: "Aldur's Advance" },
  ),
  opt(
    'best',
    'War Traveler',
    'Magic find, damage and stats for the Magic Find variant.',
    [maxroll(), d2data()],
    { unique: 'War Traveler' },
  ),
  opt(
    'best',
    'Gore Rider',
    'Crushing blow, Open Wounds and faster run/walk on War Boots; upgraded to Myrmidon Greaves in the Ubers variant.',
    [maxroll(), d2data()],
    {
      base: 'War Boots',
      requirement: 'War Boots base: 125 Str / level 25; Gore Rider requires level 47',
      requiredStrength: 125,
    },
  ),
  opt(
    'best',
    'Rare Myrmidon Greaves',
    '30% faster run/walk, 10% faster hit recovery, 40 fire, cold and lightning resistance and 25 magic find is the endgame rare boot target.',
    [maxroll(), d2data()],
    {
      base: 'Myrmidon Greaves',
      requirement: 'Myrmidon Greaves base: 208 Str / level 65',
      requiredStrength: 208,
    },
  ),
])


export const ARMOR_SLOTS: EndgameGearSlot[] = [helm, body, gloves, belt, boots]
