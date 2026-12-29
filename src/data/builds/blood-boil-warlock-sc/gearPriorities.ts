import type { GearGuide, GearPriority, SourceRef } from '../types'
import { SOURCE, src, ts } from './sources'

const endgame = (): SourceRef => src(SOURCE.maxrollEndgame)
const planner = (): SourceRef => src(SOURCE.maxrollPlanner)
const icyBB = (): SourceRef => src(SOURCE.icyBB)
const icyGear = (): SourceRef => src(SOURCE.icyGear)
const icyOverview = (): SourceRef => src(SOURCE.icyOverview)
const icyLevel = (): SourceRef => src(SOURCE.icyLevel)
const icyBinds = (): SourceRef => src(SOURCE.icyBinds)
const normal = (at: number): SourceRef => src(SOURCE.normal, at)
const nightmare = (at: number): SourceRef => src(SOURCE.nightmare, at)
const hell = (at: number): SourceRef => src(SOURCE.hell, at)
const d2data = (): SourceRef => src(SOURCE.d2data)

export const GEAR_PRIORITIES: GearPriority[] = [
  {
    name: '+ to all skills, Warlock skills and Demon skills',
    why: 'Skill ranks lift Blood Boil, Summon Tainted and every demon passive at once. Look for +skills on weapons, Books, helms, amulets, rings and charms.',
    sources: [nightmare(ts(0, 40)), endgame(), icyGear(), icyBinds()],
  },
  {
    name: '+Fire skill levels',
    why: 'Leaf gives +3 Fire skills early and Flickering Flame gives +3 later; both boost Summon Tainted and Blood Boil because both are Fire skills.',
    sources: [normal(ts(52, 55)), nightmare(ts(2, 43)), hell(ts(49, 12)), icyBB()],
  },
  {
    name: 'Faster Cast Rate to 75% and later 125%',
    why: 'Blood Boil has no cast delay and scales with FCR. Aim for 75% first and 125% on the Standard planner setup; Spirit, Stealth and FCR jewelry are the cheap route.',
    sources: [endgame(), planner(), icyBB(), nightmare(ts(103, 7))],
  },
  {
    name: '+% Fire Skill Damage and -% Enemy Fire Resistance',
    why: 'Both stats scale Blood Boil, but they do not scale the Tainted\'s fireballs. Fire Opalvein, Hellwarden\'s Will, Flickering Flame and the fire sunder cover these rolls.',
    sources: [endgame(), nightmare(ts(4, 10)), nightmare(ts(103, 31))],
  },
  {
    name: 'All Resistances, capped before Hell',
    why: 'Cap fire, lightning and cold at 75% before Hell. The playthrough\'s Hell kit is mostly plus skills plus resistances from Spirit, Lore, Ancients\' Pledge and charms.',
    sources: [hell(ts(0, 53)), hell(ts(75, 30)), icyGear()],
  },
  {
    name: 'Life and Vitality',
    why: 'Vitality gives 3 life per point, more life cuts hit recovery chance and raises Healing Potion crit chance. The run ended near 1,500 life at level 74.',
    sources: [d2data(), icyBB(), hell(ts(74, 32))],
  },
  {
    name: 'Strength and Dexterity for gear only',
    why: 'Neither stat raises Blood Boil or Summon Tainted damage. Raise only enough Strength for bases and Dexterity for a Kriss, then put spare points into Vitality.',
    sources: [endgame(), icyBB(), normal(ts(99, 21)), icyLevel()],
  },
  {
    name: 'Faster Hit Recovery toward 26%',
    why: 'Aim for at least 26% FHR. Spirit, rare boots, a crafted belt and the sunder charm carry the stat in the planner setups.',
    sources: [endgame(), icyBB()],
  },
  {
    name: 'A Book or shield in the off-hand',
    why: 'Books are the Warlock class item, work with a two-handed weapon and roll Warlock skills. Keep a 2-socket white Book for Rhyme or Splendor and any Book with +Warlock skills.',
    sources: [icyOverview(), icyGear(), nightmare(ts(28, 52))],
  },
  {
    name: 'Mana per kill, mana regen and Insight',
    why: 'Blood Boil and Tainted are cheap but you still want mana after each kill and mana regen early. An Insight mercenary covers the pool until Spirit and Call to Arms.',
    sources: [planner(), endgame(), nightmare(ts(17, 3))],
  },
  {
    name: 'Fire sunder plus -% enemy fire resistance at 75',
    why: 'Crafted Flame Rift sunders fire immunes at level 75, then stacked -% enemy fire resistance does the damage. A Cursed bound demon covers physical immunes if you add Bind Demon later.',
    sources: [endgame(), planner(), icyBB(), icyBinds()],
  },
  {
    name: 'Magic Find only after the FCR floor and resistances',
    why: 'Keep 75% FCR and capped resistances before adding magic find. The Maxroll Magic Find setup puts it on slots that do not cost FCR.',
    sources: [endgame(), planner(), icyGear()],
  },
  {
    name: 'Cheap runewords first while leveling',
    why: 'Stealth, Leaf, Spirit, Lore, Ancients\' Pledge, Authority and Rhyme carry the whole run. The playthrough called its Hell-completion gear pretty basic.',
    derived: true,
    sources: [hell(ts(75, 46)), hell(ts(75, 30)), endgame()],
  },
]

export const KEEP: string[] = [
  'Swords for Spirit: Crystal Sword 43 Strength, Broad Sword 48 Strength and Long Sword 55 Strength and 39 Dexterity. Wait for Act 5 or Nightmare Act 1 so the item level rolls 4 sockets, and stop picking up Crystal Swords later because they can roll six sockets. White or ethereal only.',
  'Staves for Leaf and Obsession: any 2-socket gray staff for Leaf, such as Battle Staff with no requirements. Keep 6-socket staves, especially Archon Staff with 34 Strength and level 66, for Obsession.',
  'Daggers: always check your daggers, because white and magic daggers roll Warlock skills from level 1. Keep a Kriss with 45 Dexterity for a Void base later.',
  'Books and grimoires: any white 2-socket Book for Rhyme or Splendor, and any Book with +Warlock or +Demon skills. Keep Codex 18 Strength and level 12 for Vigilance, Occult Tome 82 Strength and level 49, and Blasphemous Compendium 95 Strength and level 60 for the Ars Books.',
  'Shields before the Book: 3-socket white Kite Shield 47 Strength or Large Shield 34 Strength for Ancients\' Pledge, 2-socket shield or Book for Rhyme, and a 4-socket Monarch 156 Strength and level 54 only for a Call to Arms swap.',
  'Helm bases: 2-socket white Skull Cap 15 Strength or any 2-socket helm for Lore; 3-socket white helm for Coven or Bulwark, Cure, Temper and Ground; Diadem with no Strength requirement and level 64 for Coven.',
  'Body armor bases: 2-socket white or gray Leather Armor 15 Strength for Stealth; 3-socket light armor such as Breast Plate 30 Strength or Mage Plate 55 Strength and level 25 for Authority and Enigma; 4-socket Archon Plate 103 Strength and level 63 for mercenary Fortitude.',
  'Polearms for the mercenary: 4-socket Partizan 113 Strength and 67 Dexterity at level 23 for early Insight; Cryptic Axe 165 Strength and 103 Dexterity at level 59 or Giant Thresher 188 Strength and 140 Dexterity at level 66 for Insight or Infinity; Obedience requires level 41 as a budget step.',
  'Runes to keep: Tal and Eth for Stealth; Tir and Ral for Leaf; Ral, Ort and Tal for Ancients\' Pledge; Tal, Thul, Ort and Amn for Spirit; Ort and Sol for Lore; Shael and Eth for Rhyme; Eth and Lum for Splendor; Nef and Lum for Smoke; Hel, Shael and Ral for Authority; Shael, Thul and Lem for Treachery; Shael, Io plus Tal, Ral, Ort or Sol for Cure, Temper, Ground and Bulwark; Ist, Ral and Io for Coven; Dol and Gul for Vigilance; Thul, Zod and Ist for Void; Zod, Ist, Lem, Lum, Io and Nef for Obsession; El, Sol, Dol and Lo for Fortitude; Ral, Tir, Tal and Sol for Insight; Ber, Mal, Ber and Ist for Infinity; Amn, Ral, Mal, Ist and Ohm for Call to Arms; Jah, Ith and Ber for Enigma; Hel, Ko, Thul, Eth and Fal for Obedience.',
  'Gems and crafting: save a Perfect Amethyst for caster crafts. Tal plus a perfect ruby plus an unsocketed item in the cube rolls random sockets, used on a Book to try for 2. Bank chipped gems for rerolls and keep extra Books for rerolling.',
  'Charms: Demon skiller grand charms, life and resistance small charms, Gheed\'s Fortune, a Warlock Hellfire Torch, Annihilus and one fire sunder charm such as Crafted Flame Rift.',
  'Jewelry keeps: 10% FCR rings with resistances and life, +2 or +3 Warlock skills amulets, Entropy Locket, Mara\'s Kaleidoscope, Opalvein, Sling, Stone of Jordan and Bul-Kathos\' Wedding Band.',
  'Set items to watch for: Bane\'s Garments at level 8 (Bane\'s Authority Light Belt, Bane\'s Oathmaker Kriss, Bane\'s Wraithskin Hard Leather Armor) and Horazon\'s Splendor (Hold level 48, Dominion level 55, Secrets level 57, Countenance level 62, Legacy level 67).',
  'Mercenary gear keeps: any 3-socket helm base for Bulwark, Cure, Temper or Ground, any 3-socket armor for Treachery, Duriel\'s Shell, and anything with life leech or Cannot Be Frozen.',
]

export const KEEP_SOURCES: SourceRef[] = [
  endgame(),
  planner(),
  icyBB(),
  icyGear(),
  icyOverview(),
  icyLevel(),
  icyBinds(),
  normal(ts(31, 30)),
  normal(ts(37, 46)),
  normal(ts(38, 41)),
  normal(ts(40, 23)),
  normal(ts(51, 36)),
  normal(ts(52, 55)),
  normal(ts(94, 46)),
  normal(ts(112, 56)),
  nightmare(ts(0, 15)),
  nightmare(ts(2, 43)),
  nightmare(ts(17, 3)),
  nightmare(ts(18, 32)),
  nightmare(ts(21, 56)),
  nightmare(ts(24, 6)),
  nightmare(ts(28, 6)),
  nightmare(ts(28, 52)),
  nightmare(ts(32, 0)),
  nightmare(ts(46, 22)),
  nightmare(ts(47, 18)),
  hell(ts(45, 48)),
  hell(ts(49, 12)),
  hell(ts(59, 37)),
  hell(ts(63, 27)),
  hell(ts(73, 14)),
  hell(ts(75, 30)),
  hell(ts(75, 43)),
  hell(ts(75, 46)),
  d2data(),
]

export const GEAR_GUIDE: GearGuide = {
  title: 'What makes gear good',
  hint: 'The stats that matter on daggers, staves, Books and armor, and which bases to keep.',
  intro: 'Check new gear against these stats first, then keep the staff, sword, Book and runeword bases your plan still needs.',
  priorities: GEAR_PRIORITIES,
  keepTitle: 'Which daggers, staves, Books and gear to keep',
  keepIntro: 'Keep these bases, runes and crafts for Blood Boil, Summon Tainted, resistances and your mercenary.',
  keep: KEEP,
  keepSources: KEEP_SOURCES,
}
