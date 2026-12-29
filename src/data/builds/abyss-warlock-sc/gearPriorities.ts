import type { GearGuide, GearPriority, SourceRef } from '../types'
import { SOURCE, src, ts } from './sources'

const leveling = (): SourceRef => src(SOURCE.maxrollLeveling)
const endgame = (): SourceRef => src(SOURCE.maxrollEndgame)
const planner = (): SourceRef => src(SOURCE.maxrollPlanner)
const icyMagic = (): SourceRef => src(SOURCE.icyMagic)
const icyGear = (): SourceRef => src(SOURCE.icyGear)
const icyRotw = (): SourceRef => src(SOURCE.icyRotw)
const icySkills = (): SourceRef => src(SOURCE.icySkills)
const uw = (at: number): SourceRef => src(SOURCE.uw, at)
const hcn = (at: number): SourceRef => src(SOURCE.hcn, at)
const hcnm = (at: number): SourceRef => src(SOURCE.hcnm, at)
const hch = (at: number): SourceRef => src(SOURCE.hch, at)
const d2data = (): SourceRef => src(SOURCE.d2data)

export const GEAR_PRIORITIES: GearPriority[] = [
  {
    name: '+Warlock, Chaos and all skills',
    why: 'Skill levels raise every Chaos spell and the Abyss and Miasma Chains damage. Look for +Abyss or +Miasma Chains on weapons, Books with +Warlock skills and +skills jewelry.',
    sources: [endgame(), icyMagic()],
  },
  {
    name: '+% Magic Skill Damage and -% Enemy Magic Resistance',
    why: 'At high skill rank, +% magic damage can beat +skills, and -enemy magic resistance multiplies it. Void, Ars Dul\'Mephistos, Hellwarden\'s Will and Sling are the main sources.',
    sources: [endgame(), icyMagic(), hch(ts(147, 2))],
  },
  {
    name: 'Faster Cast Rate to 75% or 125%',
    why: 'FCR speeds up Miasma Bolt, Chains, Abyss, Sigil and teleports. Aim for 75% on Starter and Magic Find setups and 125% on the Standard setup.',
    sources: [endgame(), icyMagic()],
  },
  {
    name: 'All Resistances, lightning and fire first',
    why: 'Cap fire, lightning and cold at 75% before Nightmare and Hell. Ancients\' Pledge, Lore, Spirit and resistance charms cover most of it.',
    sources: [leveling(), endgame(), icyGear()],
  },
  {
    name: 'Life and Vitality',
    why: 'Vitality gives 3 life per point and more life also lowers hit recovery chance and improves Healing Potion crits. Put all spare points here.',
    sources: [icySkills(), endgame()],
  },
  {
    name: 'Strength and Dexterity for gear only',
    why: 'Neither stat raises Magic damage. Raise only enough Strength for your base items and Dexterity for gear such as a Kriss, then put the rest into Vitality.',
    sources: [endgame(), icySkills(), icyMagic()],
  },
  {
    name: 'Mana per kill and FCR jewelry',
    why: 'Miasma skills are cheap, but mana per kill and mana after each kill keep long runs smooth. FCR and mana rolls on rings and amulets are useful filler stats.',
    sources: [icyMagic(), hch(ts(146, 46))],
  },
  {
    name: 'Faster Hit Recovery toward 56%',
    why: 'Faster Hit Recovery helps you keep casting when hit. Spirit and Stealth give some early, then chase 56% once damage and resistances are set.',
    sources: [endgame(), icyMagic()],
  },
  {
    name: 'Teleport',
    why: 'Enigma is the endgame teleport, and a teleport-charge staff on swap covers you until then. Teleport also positions Chains and Abyss exactly where you want them.',
    sources: [endgame(), leveling()],
  },
  {
    name: 'Magic Find only on the Magic Find variant',
    why: 'Keep 125% FCR and enough damage for players 3 boss farming before adding magic find. Harlequin Crest, Skullder\'s Ire, War Traveler and Chance Guards are the easy sources.',
    sources: [endgame(), planner()],
  },
  {
    name: 'Magic Sunder charm',
    why: 'Black Cleft breaks Magic Immunes so -enemy magic resistance gear can finish them. Pair it with Sigil: Death fire damage for the Baal Wave 2 pack.',
    sources: [endgame(), icyRotw()],
  },
  {
    name: 'Caster-crafted fillers',
    why: 'Caster crafts can add 5 to 10% FCR on a belt, amulet or boots and +1 Chaos skills on boots. Save a Perfect Amethyst from the Nightmare Hellforge for a craft.',
    sources: [leveling(), endgame()],
  },
  {
    name: 'Cheap runewords first while leveling',
    why: 'Stealth, Lore, Spirit, Ancients\' Pledge and Rhyme carry the whole campaign. Do not chase damage stats before these cheap upgrades are in place.',
    derived: true,
    sources: [leveling(), hcn(ts(139, 33))],
  },
]

export const KEEP: string[] = [
  '4-socket sword bases for Spirit: Crystal Sword 43 Strength, Broad Sword 48 Strength and Long Sword 55 Strength and 39 Dexterity. Cows guarantee 4 sockets on Broad, Crystal and Long Swords, and ethereal is fine because you do not swing it.',
  'Any white dagger can carry Warlock skills and is a Warlock runeword base. Keep daggers with +Miasma Bolt, +Miasma Chains, +Abyss or +Hex Siphon, and keep a Kriss (45 Dexterity) for Void.',
  'Book bases: Tome 14 Str level 6, Grimoire 25 Str level 18, Dark Tome 41 Str level 29, Possessed Grimoire 58 Str level 40, Forgotten Volume 77 Str level 44, Occult Tome 82 Str level 49, Occult Codex 91 Str level 50 and Blasphemous Grimoire 106 Str level 65. Books hold 2 sockets max, so keep 2-socket Books for Rhyme and any +Warlock skills Book.',
  '3-socket Kite Shield 47 Str or Large Shield 34 Str for Ancients\' Pledge, a 2-socket shield or Book for Rhyme, and a 4-socket Monarch 156 Str level 54 for a Spirit swap.',
  'Helm bases: 2-socket Cap 0 Str or Skull Cap 15 Str for Lore; 3-socket Mask 23 Str, Crown 55 Str, Great Helm 63 Str or Death Mask 55 Str level 25 for Temper, Ground, Cure and Bulwark.',
  'Body armor bases: 2-socket Quilted 12 Str, Leather 15, Hard Leather 20, Studded 27 or Ring Mail 36 Str for Stealth and Smoke; 3-socket Mage Plate 55 Str level 25 for Enigma.',
  'Polearms for the mercenary: 4-socket Partizan 113 Str and 67 Dex level 23 for an early Insight; Giant Thresher 188 Str and 140 Dex level 66 or Cryptic Axe 165 Str and 103 Dex level 59 for endgame Insight.',
  'Runes to keep: Tal and Eth for Stealth, Ort and Sol for Lore, Ral and Ort and Tal for Ancients\' Pledge, Tal and Thul and Ort and Amn for Spirit, Shael and Eth for Rhyme, Nef and Lum for Smoke, Shael and Thul and Lem for Treachery, Shael and Io plus Sol, Tal, Ort or Ral for helm runewords, El and Sol and Dol and Lo for Fortitude, Jah and Ith and Ber for Enigma, Amn and Ral and Mal and Ist and Ohm for Call to Arms, and Thul and Zod and Ist for Void.',
  'Gems and crafting: chipped gems plus an Ort rune and a charges item in the Cube repair Teleport and Lower Resist charges. Chipped gems reroll magic daggers for +skills, two skulls plus a Spiked Club and a Magic Book roll a chance at +Warlock skills, and save a Perfect Amethyst for a caster craft. A Perfect Topaz plus magic ring and Rejuvenation Potion made a coral ring in the HC Hell run.',
  'Charms: Warlock Chaos skiller Grand Charms, life and resistance small charms, Gheed\'s Fortune, a Warlock Hellfire Torch, Annihilus and one Black Cleft Magic Sunder charm.',
  'Jewelry keeps: 10% FCR rings with resistances, rings and amulets with +2 or +3 Warlock skills, Sling, Opalvein, Entropy Locket and Mara\'s Kaleidoscope.',
  'Set items to watch for: Bane\'s Garments at level 8 (Bane\'s Oathmaker Kriss, Bane\'s Wraithskin Hard Leather Armor, Bane\'s Authority Light Belt) and Horazon\'s Splendor (Horazon\'s Hold level 48, Horazon\'s Dominion level 55, Horazon\'s Secrets level 57, Horazon\'s Countenance level 62, Horazon\'s Legacy level 67).',
]

export const KEEP_SOURCES: SourceRef[] = [
  endgame(),
  leveling(),
  planner(),
  icyMagic(),
  icyGear(),
  icyRotw(),
  icySkills(),
  uw(ts(120, 18)),
  uw(ts(150, 8)),
  uw(ts(101, 50)),
  hcn(ts(132, 21)),
  hcn(ts(133, 39)),
  hcn(ts(135, 36)),
  hcn(ts(138, 25)),
  hcn(ts(139, 33)),
  hcnm(ts(109, 11)),
  hch(ts(7, 58)),
  hch(ts(8, 23)),
  hch(ts(115, 44)),
  d2data(),
]

export const GEAR_GUIDE: GearGuide = {
  title: 'What makes gear good',
  hint: 'The stats that matter on daggers, Books, armor and jewelry, and which bases to keep.',
  intro: 'Check new gear against these stats first, then keep the dagger, Book and runeword bases your plan still needs.',
  priorities: GEAR_PRIORITIES,
  keepTitle: 'Which daggers, books and gear to keep',
  keepIntro: 'Keep these bases, runes and crafts for your Chaos skills, resistance fixes and mercenary.',
  keep: KEEP,
  keepSources: KEEP_SOURCES,
}
