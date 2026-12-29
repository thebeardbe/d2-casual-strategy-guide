import type { GearGuide, GearPriority, SourceRef } from '../types'
import { SOURCE, src, ms, hms } from './sources'

const normal = (at: number): SourceRef => src(SOURCE.mlNormal, at)
const nm = (at: number): SourceRef => src(SOURCE.mlNm, at)
const hell = (at: number): SourceRef => src(SOURCE.mlHell, at)
const leveling = (): SourceRef => src(SOURCE.mrLeveling)
const summoner = (): SourceRef => src(SOURCE.mrSummoner)
const breakpoints = (): SourceRef => src(SOURCE.mrBreakpoints)
const d2data = (): SourceRef => src(SOURCE.d2data)

export const GEAR_PRIORITIES: GearPriority[] = [
  {
    name: '+skills first',
    why: 'Every +1 to Necromancer or Summoning skills raises both mage damage skills and the mage count threshold; more +skills is the real upgrade.',
    derived: true,
    sources: [nm(ms(8, 3)), d2data()],
  },
  {
    name: 'Skeleton Mastery beats Raise Skeletal Mage per point',
    why: 'Each Skeleton Mastery point adds +1 hidden missile level and each Raise Skeletal Mage point adds +0.5, so a +4 Mastery White wand can beat a +2 all skills Spirit for mage damage.',
    derived: true,
    sources: [d2data(), normal(hms(1, 58, 40)), normal(hms(2, 37, 24))],
  },
  {
    name: 'Lower Resist levels or charges',
    why: 'Lower Resist is the only damage curse that works on elemental mages; shop a Lower Resist wand if you do not want to pay the seven-point curse chain.',
    sources: [nm(hms(1, 2, 39)), normal(hms(3, 1, 18)), d2data()],
  },
  {
    name: 'Resistances at 75% before Hell',
    why: 'Fire, cold and lightning at 75% come before damage; he regrets not wearing Ancient\'s Pledge and picks tri-resistance boots over faster run/walk.',
    sources: [leveling(), hell(hms(4, 30, 12)), hell(hms(4, 30, 56))],
  },
  {
    name: 'Mana and mana per kill',
    why: 'A full mage pack costs 8+ mana per cast and packs die constantly, so Spirit mana and Lore mana per kill are real upgrades.',
    sources: [normal(hms(1, 56, 2)), hell(hms(3, 49, 30)), nm(ms(41, 26))],
  },
  {
    name: 'Faster Hit Recovery before Faster Cast Rate',
    why: 'FHR keeps you alive while you re-raise the pack; FCR only speeds up curses and Teleport stomps. Aim for 56 then 86 FHR, and 75 then 125 FCR.',
    derived: true,
    sources: [summoner(), breakpoints(), d2data()],
  },
  {
    name: 'Faster run/walk is comfort only',
    why: 'He trades faster run/walk for resistance on boots, so treat movement speed as a bonus after resistances and FHR.',
    sources: [hell(hms(4, 30, 56))],
  },
  {
    name: 'Magic find is free',
    why: 'Your minions and mercenary get the full benefit of your magic find, so magic find on gear has no clear-speed cost.',
    sources: [summoner(), hell(hms(4, 30, 40))],
  },
  {
    name: 'Strength is a tax, not a stat',
    why: 'Buy only enough Strength for the next base: 25 for a belt, 43 to 48 for a Spirit sword, 58 for Homunculus and 156 only for a Spirit Monarch.',
    sources: [hell(hms(4, 29, 25)), summoner(), d2data()],
  },
  {
    name: 'Dexterity is a tax you can skip',
    why: 'Pick a Crystal Sword (43 Strength) or Broad Sword (48 Strength) over a Long Sword (55 Strength, 39 Dexterity) or Phase Blade (136 Dexterity).',
    sources: [nm(hms(2, 41, 53)), d2data()],
  },
  {
    name: 'Attack-speed auras are almost worthless',
    why: 'Fanaticism from a Hustle weapon reaches mages but only for about 6%; Hustle armor on the mercenary is the better use of the runes.',
    sources: [nm(ms(23, 18)), nm(ms(24, 4))],
  },
  {
    name: 'Lightning and Hydra spawns are the real gear check',
    why: 'Charged bolts and Hydras wipe the pack faster than DPS checks, so chase lightning and fire resistance plus absorb.',
    derived: true,
    sources: [hell(hms(4, 0, 37)), hell(hms(3, 55, 27))],
  },
  {
    name: 'Sunder charms upgrade the whole pack',
    why: 'Sunder charms break immunities for your mages too; Bone Break and Flame Rift are the relevant ones at level 75.',
    sources: [normal(hms(4, 31, 16)), nm(ms(17, 43)), summoner()],
  },
]

export const KEEP: string[] = [
  'Necromancer heads every time: Preserved Head 12 Strength and level 3, Zombie Head 14 and level 6, Unraveller Head 18 and level 12, Gargoyle Head 20 and level 15, Demon Head 25 and level 18; all have 2 sockets max. Check for +Skeletal Mage, +Skeleton Mastery, +Summon Resist, +Lower Resist and +Revive.',
  '4-socket one-handed swords for Spirit: Crystal Sword 43 Strength (6 sockets max, so only a low item-level one is safe) or Broad Sword 48 Strength (4 sockets max). Skip Long Sword 55 Strength and 39 Dexterity unless you pay the Dexterity.',
  '2-socket gray body armor for Stealth and 3-socket body armor for Treachery, Bone or Enigma. Keep a Chaos Armor 140 Strength and level 25 for Trang-Oul\'s Scales, where -40% requirements makes it 84 effective Strength.',
  '2-socket gray helms for Lore, Bulwark, Cure, Ground or Temper: Cap 0 Strength, Skull Cap 15, Mask 23, Bone Helm 25, Helm 26; 3-socket Cap 0, Mask 23, Crown 55 and Death Mask 55 with level 25.',
  'Bone Wands with 0 Strength and 0 or 2 sockets and +Skeletal Mage, +Skeleton Mastery or +Summon Resist; they are the White base and the Cube reroll target.',
  'Staffs with Teleport charges at level 24: Gnarled Staff 0 Strength, Long Staff 0 Strength or Battle Staff 0 Strength; check only red-background staves at Ormus.',
  '4-socket polearms for Insight and Infinity: Scythe 41 Strength and 41 Dexterity, War Scythe 80/80, Bill 95 Strength and level 25, Battle Scythe 82/82 and level 25, Partizan 113/67 and level 23, Colossus Voulge 210/55 and level 48, Thresher 152/118 and level 53, Cryptic Axe 165/103 and level 59, Great Poleaxe 179/99 and level 63, Giant Thresher 188/140 and level 66. Spears such as Mancatcher 132/134 are not valid bases.',
  '3-socket shields for Ancient\'s Pledge: Large Shield 34 Strength, Kite Shield 47, Gothic Shield 60. 2-socket heads or shields for Rhyme and Splendor, and a 4-socket Monarch 156 Strength and level 54 for Spirit.',
  'Any 3-socket body armor in a low-Strength base for Hustle or Treachery: Breast Plate 30, Light Plate 41, Mage Plate 55 and level 25, Dusk Shroud 77 and level 49, Archon Plate 103 and level 63.',
  'Every chipped gem for wand rerolls, plus perfect topazes and amethysts for the Amn cube and belt or armor upgrades.',
  'Every ring and amulet to check for 10% faster cast rate and resistances; he found two FCR rings this way.',
  '+Summoning skill grand charms, especially with life, and sunder charms for fire, cold and lightning immunity breaking on your mages.',
  'Base runes to hoard with their level requirements: Tal 17, Eth 15, Ral 19, Ort 21, Thul 23, Amn 25, Sol 27, Shael 29, Dol 31, Io 35, Lum 37, Ko 39, Lem 43 and Um 47.',
]

export const KEEP_SOURCES: SourceRef[] = [
  leveling(),
  summoner(),
  normal(hms(3, 19, 37)),
  normal(hms(4, 31, 16)),
  hell(hms(4, 31, 27)),
  nm(ms(17, 43)),
  nm(ms(38, 54)),
  nm(ms(41, 26)),
  hell(hms(4, 30, 5)),
  hell(hms(4, 31, 47)),
  hell(hms(4, 31, 57)),
  d2data(),
]

export const GEAR_GUIDE: GearGuide = {
  title: 'What makes gear good',
  hint: 'The stats that matter on wands, heads, armor and jewellery, and which bases to keep.',
  intro: 'Check new gear against these priorities first, then keep the wands, heads and runeword bases your mage pack still needs.',
  priorities: GEAR_PRIORITIES,
  keepTitle: 'Which wands, heads and gear to keep',
  keepIntro: 'Keep these bases and socketed items for mages, heads, mercenary gear and resistance crafts.',
  keep: KEEP,
  keepSources: KEEP_SOURCES,
}
