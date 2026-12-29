import type { GearGuide, GearPriority, SourceRef } from '../types'
import { SOURCE, src } from './sources'

const guide = (at: number) => src(SOURCE.smiterGuide, at)
const hcNormal = (at: number) => src(SOURCE.hcNormal, at)
const hcNm = (at: number) => src(SOURCE.hcNightmare, at)
const hcHell = (at: number) => src(SOURCE.hcHell, at)
const hcUbers = (at: number) => src(SOURCE.hcUbers, at)
const leveling = () => src(SOURCE.maxrollLeveling)
const endgame = () => src(SOURCE.maxrollSmiter)
const blocking = (at: number) => src(SOURCE.blocking, at)
const d2data = () => src(SOURCE.d2data)

export const GEAR_PRIORITIES: GearPriority[] = [
  {
    name: 'Crushing Blow',
    why: 'Crushing Blow is a percentage of the monster\'s current life and is the core Uber damage stat that works with Smite. Guillaume\'s Face gives 35%, Goblin Toe 25%, Duress 15%, Black 40%, Strength 25%, Crushflange 33%, Death 50% and Fleshripper 25%.',
    derived: true,
    sources: [endgame(), hcNm(5003), guide(420), guide(544), guide(492), d2data()],
  },
  {
    name: 'Open Wounds',
    why: 'Open Wounds stops boss healing and adds physical damage over time, and it applies from Smite. Duress gives 33%, Dracul\'s Grasp 25%, Steel 50%, Malice 100% and Gore Rider 10%; Prevent Monster Heal is not a substitute on Ubers.',
    derived: true,
    sources: [endgame(), hcNormal(2564), guide(629), hcUbers(3560), d2data()],
  },
  {
    name: 'Life Tap',
    why: 'Life Tap is the only life sustain that works with Smite because Smite does not leech. Use a Life Tap wand on swap, Dracul\'s Grasp, Exile or Last Wish, and keep Life Tap on the boss.',
    sources: [endgame(), guide(699), hcUbers(3141), hcUbers(3324), d2data()],
  },
  {
    name: 'Flat Damage +x on the weapon (Grief and friends)',
    why: 'Flat Damage +x such as Grief\'s 340-400 is the only weapon damage that carries to Smite. Weapon enhanced damage, +min/+max, elemental damage and on-weapon modifiers do not apply.',
    derived: true,
    sources: [endgame(), guide(398), guide(403), hcNormal(167), d2data()],
  },
  {
    name: 'Shield base: Smite damage and block chance',
    why: 'Your shield is Smite\'s base damage, so upgrade it as you go. Spiked Shield 5-9 beats normal paladin shields, exceptional paladin shields take over, Sacred Targe has 22-70 Smite with block 30, Vortex has 5-87 and Zakarum is always 46-46.',
    derived: true,
    sources: [hcNormal(80), hcNormal(1743), hcNormal(410), endgame(), d2data()],
  },
  {
    name: 'Increased Attack Speed',
    why: 'Smite speed scales with IAS and your weapon base sets the breakpoint. Steel beats Malice for IAS, Treachery gives 45% IAS and Fade, and Grief, Highlord\'s Wrath, Bloodfist and Goldwrap add more.',
    derived: true,
    sources: [endgame(), guide(922), hcUbers(905), guide(1016), d2data()],
  },
  {
    name: 'Resistances, especially lightning',
    why: 'Resistances, Cannot Be Frozen and Holy Shield are key to survivability, and Uber Mephisto\'s Conviction needs 300%+ lightning resistance (309% at 84% maximum). Anya gives +10 all resistances and Salvation is your emergency aura.',
    derived: true,
    sources: [endgame(), hcUbers(3876), hcUbers(3844), hcNormal(13461), hcHell(160)],
  },
  {
    name: 'Cannot Be Frozen',
    why: 'Cannot Be Frozen keeps your Smite speed and movement clean. Budget sources are Death\'s Guard, Rhyme and Hearth, and higher options are Raven Frost, Kira\'s Guardian and Duriel\'s Shell.',
    derived: true,
    sources: [guide(470), endgame(), hcNm(1383), d2data()],
  },
  {
    name: 'Life, Vitality and 48% Faster Hit Recovery',
    why: 'Fill every spare point and charm slot with life, and aim for at least 48% Faster Hit Recovery for the 5-frame breakpoint. 20 life, 11 mana and resistance small charms are popular choices.',
    derived: true,
    sources: [guide(570), endgame(), d2data()],
  },
  {
    name: '+skills and Strength are secondary',
    why: '+skills is nice because Spirit\'s +2 raises Holy Shield and Fanaticism, but it adds less than it does for a Hammerdin. Strength adds 1% Smite damage per point and is mainly for gear requirements.',
    derived: true,
    sources: [guide(600), hcUbers(3821), hcNormal(110), guide(244)],
  },
  {
    name: 'What to ignore on Smite gear',
    why: 'Deadly Strike, Critical Strike, +% damage to demons and undead, elemental damage, life and mana steal, +min/+max damage and weapon enhanced damage do not apply to Smite. Attack Rating does not matter because Smite always hits, and defense is low priority because running zeroes it.',
    derived: true,
    sources: [endgame(), hcNormal(167), hcNormal(203), hcNm(4913), blocking(291)],
  },
]

export const KEEP: string[] = [
  '4-socket white or ethereal paladin shields with high all resistances for Spirit now, Sanctuary later and Exile in an ethereal elite base. Sacred Targe 86 Str / level 47 / block 30 / Smite 22-70 is best; Sacred Rondache 109 / 52 / 28; Vortex 148 / 66 / 19 with Smite 5-87; Zakarum 142 / 61 / 22 with flat 46-46 Smite.',
  'Other paladin shield bases: Gilded 89 Str / level 38 (Smite 20-28), Protector 69 / 34 (18-24), Royal 114 / 41 (24-32), Akaran Rondache 59 / 30 (15-20), Akaran Targe 44 / 26 (12-16), Heraldic 40 / 12 (3-9), Crown 65 / 18 (4-12), Aerin 50 / 15 (4-10), Rondache 26 / 6 (2-8) and Targe 16 / 3 (2-6).',
  'Cheap Smite shields: Spiked Shield 30 Str, block 10, Smite 5-9, 2 sockets is the best normal-tier shield; Barbed Shield 65 Str / level 25, block 17, Smite 18-35; Blade Barrier 118 Str / level 51, block 20, Smite 26-40.',
  '3-socket white paladin shield with resistances for Ancient\'s Pledge (Ral Ort Tal, level 21) and a 2-socket shield for Rhyme (Shael Eth, level 29: Cannot Be Frozen, +25 all resistances, +20% block).',
  '4-socket white Crystal Sword 43 Str, Broad Sword 48 Str or Long Sword 55 Str and 39 Dex for Spirit and Call to Arms. 2-socket white Scimitar, axe or mace for Steel (Tir El: 25% IAS, 50% Open Wounds).',
  '3-socket white Flail 41 Str / 35 Dex for Black (Thul Io Nef: 40% Crushing Blow, 15% IAS). 5-socket Phase Blade 25 Str / 136 Dex / level 54 for Grief (Eth Tir Lo Mal Ral), 6-socket Phase Blade for Last Wish, 5-socket Berserker Axe 138 Str / 59 Dex / level 64 for Death and 4-socket sword or axe for Kingslayer.',
  '3-socket body armor in low Strength bases: Breast Plate 30, Light Plate 41, Mage Plate 55 / level 25, Dusk Shroud 77 / 49, Wyrmhide 84 / 50, Scarab Husk 95 / 51 and Archon Plate 103 / 63 Str for Duress (Shael Um Thul), Smoke (Nef Lum), Treachery (Shael Thul Lem), Lionheart (Hel Lum Fal) and Hustle (Shael Ko Eld). Also 2-socket Quilted 12, Leather 15, Hard Leather 20 and Breast Plate 30 for Stealth (Tal Eth).',
  '2-socket white helms: Cap 0, Skull Cap 15, Mask 23, Helm 26 and Crown 55 Str for Lore (Ort Sol) and Ral Ort. 3-socket helm for Hearth, Ground, Temper and Bulwark (Shael Io plus Thul, Ort, Ral or Sol, level 35) and Wisdom (Pul Ith Eld, level 45).',
  'Life Tap and Teleport utility: a Life Tap charge wand from Akara or Drognan in Nightmare, a red-background Staff of Teleportation from Ormus at level 20-23 (required level 24) and optional Marrowwalk Boneweave Boots 118 Str / level 54, unique level 66.',
  'Budget Smiter kit: Death\'s Hand + Death\'s Guard (level 6 pair: 30% IAS, 15 all resistances, Cannot Be Frozen, 50 poison res), Crushflange Mace 27 Str / level 9, The General\'s Tan Do Li Ga Flail 41 Str / 35 Dex / level 21, Cleglaw\'s Pincers Chain Gloves level 4, Rattlecage Gothic Plate 70 Str / level 29, Moser\'s Blessed Circle Round Shield 53 Str / level 31, Tarnhelm Skull Cap 15 Str / level 15, Rockstopper Sallet 43 Str / level 31, Bloodfist Heavy Gloves level 9, Nightsmoke Belt 25 Str / level 20, String of Ears Demonhide Sash 20 Str / level 29, Waterwalk Sharkskin Boots 47 Str / level 32, Aldur\'s Advance Battle Boots 95 Str / level 45, Cow King\'s Hoofs Heavy Boots 18 Str / level 13 and Hsarus\' Iron Heel Chain Boots 30 Str / level 3.',
  'Endgame drops to keep: Guillaume\'s Face Winged Helm 115 Str / level 34 (35% Crushing Blow), Herald of Zakarum Gilded Shield 89 Str / level 42, Goblin Toe Light Plated Boots 50 Str / level 22 (25% Crushing Blow), Gore Rider War Boots 125 Str with -25% requirements (~94) / level 47 (15% Crushing Blow, 10% Open Wounds), Dracul\'s Grasp Vampirebone Gloves 50 Str / level 76, Mara\'s Kaleidoscope level 67, Highlord\'s Wrath level 65, Raven Frost level 45, Dwarf Star level 45, Thundergod\'s Vigor War Belt 110 Str / level 47, Verdungo\'s Hearty Cord Mithril Coil 106 Str / level 63, Harlequin Crest Shako 50 Str / level 62, Tal Rasha\'s Horadric Crest Death Mask 55 Str / level 66, Kira\'s Guardian Tiara 0 Str / level 77, Crown of Ages Corona 174 Str / level 82 and Veil of Steel Spired Helm 192 Str / level 73.',
  'Weapon options to keep: Fleshripper Fanged Knife 42 Str / 86 Dex / level 68, Heaven\'s Light Mighty Scepter 125 Str / 65 Dex / level 61, Wizardspike Bone Knife 38 Str / 75 Dex / level 61 and The Fetid Sprinkler Holy Water Sprinkler 76 Str / level 38.',
  'Charms and mercenary keepers: +Combat Skills grand charms, 20 life / 11 mana / resistance / FHR small charms, Hellfire Torch Paladin level 75, Annihilus level 70, Insight polearm bases, The Reaper\'s Toll Thresher 152 Str / 118 Dex / level 75, Treachery, Fortitude, Smoke, Shaftstop Mesh Armor 92 Str / level 38, Tal Rasha\'s Horadric Crest Death Mask 55 Str / level 66, Guillaume\'s Face Winged Helm 115 Str / level 34, Vampire Gaze Grim Helm 58 Str / level 41, Crown of Thieves Grand Crown 103 Str / level 49, Andariel\'s Visage Demonhead 102 Str / level 83 and Kira\'s Guardian Tiara 0 Str / level 77. Hoard runes for Spirit, Lore, Moser\'s sockets, Black, Strength, Rhyme, Smoke, Duress, Treachery, Fortitude, Grief, Exile, Last Wish, Chains of Honor, Enigma and Call to Arms.',
]

export const KEEP_SOURCES: SourceRef[] = [
  endgame(),
  guide(204),
  guide(420),
  guide(544),
  guide(629),
  guide(699),
  guide(861),
  hcNormal(1516),
  hcNormal(1743),
  hcNm(9928),
  hcNm(1383),
  hcHell(13954),
  hcUbers(3141),
  hcUbers(3821),
  leveling(),
  d2data(),
]

export const SCEPTERS: string[] = [
  'Buy a white Scepter from Akara or Charsi after the Den of Evil early on.',
  'Reroll magic Sceptres with 1 magic Scepter plus 3 chipped gems and keep +Smite, +Combat Skills or +Paladin Skills.',
  'A Scepter with +Smite or +Paladin skills carries Normal until a Spirit paladin shield and a Crushing Blow weapon take over.',
  'Late game weapons are a Black Flail, Crushflange or Grief Phase Blade rather than a Scepter; Heaven\'s Light is the Mighty Scepter option.',
]

export const SCEPTER_SOURCES: SourceRef[] = [
  leveling(),
  guide(716),
  guide(683),
  hcNormal(618),
  d2data(),
]

export const GEAR_GUIDE: GearGuide = {
  title: 'What makes gear good',
  hint: 'The stats that matter on Smite gear, and which shields and bases to keep.',
  intro: 'Check new gear against these stats first, then keep the bases your runewords still need.',
  priorities: GEAR_PRIORITIES,
  keepTitle: 'Which shields, scepters and gear to keep',
  keepIntro: 'Keep these shields, bases and drop targets for Smite damage, Crushing Blow and your mercenary.',
  keep: KEEP,
  keepSources: KEEP_SOURCES,
}
