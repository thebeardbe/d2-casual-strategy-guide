import type { GearGuide, GearPriority, SourceRef } from '../types'
import { SOURCE, src, hms } from './sources'

const guide = (at: number): SourceRef => src(SOURCE.mlGuide, at)
const normal = (at: number): SourceRef => src(SOURCE.mlNormal, at)
const nightmare = (at: number): SourceRef => src(SOURCE.mlNm, at)
const hell = (at: number): SourceRef => src(SOURCE.mlHell, at)
const hcHell = (at: number): SourceRef => src(SOURCE.mlHcHell, at)
const leveling = (): SourceRef => src(SOURCE.mrLeveling)
const summoner = (): SourceRef => src(SOURCE.mrSummoner)
const breakpoints = (): SourceRef => src(SOURCE.mrBreakpoints)
const d2data = (): SourceRef => src(SOURCE.d2data)

export const GEAR_PRIORITIES: GearPriority[] = [
  {
    name: '+skills first',
    why: 'Every +1 skill raises Raise Skeleton, Skeleton Mastery, the golem, Summon Resist, Revive, Amplify Damage radius and Corpse Explosion at once.',
    sources: [nightmare(2675), normal(hms(3, 5, 57)), guide(425)],
  },
  {
    name: 'Faster Cast Rate to a breakpoint',
    why: 'Aim for 75% FCR on the Starter setup and 125% on the Standard endgame; the Necromancer breakpoints are 30, 48, 75 and 125 FCR.',
    sources: [summoner(), leveling(), guide(359)],
  },
  {
    name: 'Resistances before Hell',
    why: 'Cap fire, cold and lightning at 75% before Hell, and Maxroll Standard overcaps lightning up to 120%.',
    sources: [leveling(), summoner()],
  },
  {
    name: 'Life and Vitality',
    why: 'Vitality is the only stat after gear Strength, and life on charms and gear keeps you safe while your army tanks.',
    sources: [summoner(), guide(295)],
  },
  {
    name: 'Faster Hit Recovery',
    why: 'Maxroll aims for at least the 86% Faster Hit Recovery breakpoint once damage and resistances are set.',
    sources: [summoner(), breakpoints()],
  },
  {
    name: 'Faster Run/Walk while leveling',
    why: 'Faster run/walk on boots speeds up farming and shopping more than extra damage early.',
    sources: [guide(876), guide(893), leveling()],
  },
  {
    name: '+Necromancer or +Summoning skills on heads and amulets',
    why: 'A head or amulet with +Necromancer or +Summoning skills is a bigger upgrade than generic magic find.',
    sources: [normal(hms(2, 20, 45)), hell(hms(1, 35, 29)), summoner()],
  },
  {
    name: 'Magic Find when clear speed is safe',
    why: 'Magic Find works when your skeletons, revives or mercenary get the kill, so add it after clear speed and resistances are safe.',
    sources: [summoner(), hell(hms(1, 35, 57))],
  },
  {
    name: 'Teleport moves the army',
    why: 'Enigma, Naj\'s Puzzler or a teleport staff on swap moves the whole army and sets up Tele-stomping.',
    sources: [summoner(), hell(1051), hell(1062)],
  },
  {
    name: 'Mana sustain from gear',
    why: 'Spirit adds 89 to 112 mana, Lore adds 10 Energy and Insight gives Meditation, so you do not need Energy points.',
    sources: [d2data(), nightmare(hms(1, 48, 31))],
  },
  {
    name: 'Auras and curses carry the damage',
    why: 'Amplify Damage cuts physical resistance by 100, Might comes from an Act 2 Nightmare Offensive mercenary, and Fanaticism comes from Beast or Hustle.',
    sources: [summoner(), guide(907), hell(1298)],
  },
  {
    name: 'Sunder charms for immunes',
    why: 'Bone Break sunders physical immunes and Flame Rift sunders fire immunes for Corpse Explosion; Maxroll pairs Bone Break with Harlequin Crest.',
    sources: [summoner(), d2data()],
  },
  {
    name: 'Mercenary survival stats',
    why: 'The mercenary needs life steal, max resistances and Cannot Be Frozen to keep auras and Insight alive.',
    sources: [summoner(), guide(1020), guide(1027)],
  },
]

export const KEEP: string[] = [
  'Necromancer heads with +Raise Skeleton, +Skeleton Mastery, +Corpse Explosion or +Amplify Damage. Bases: Preserved Head 12 Strength and level 3, Zombie Head 14 and level 6, Unraveller Head 18 and level 12, Gargoyle Head 20 and level 15, Demon Head 25 and level 18; Heirophant Trophy 58 and level 40, Minion Skull 77 and level 44, Overseer Skull 91 and level 49, Cantor Trophy 50 and level 36, Succubus Skull 95 and level 60, Bloodlord Skull 106 and level 65. Heads have 2 sockets max, so they take Rhyme, Splendor or Spirit but never Ancient\'s Pledge.',
  'Bone Wands with 0 or 2 sockets and a white background for White: Dol + Io, level 35, with +3 Poison and Bone skills, +4 Skeleton Mastery, +2 Bone Spear and +3 Bone Armor.',
  'Magic wands with +Raise Skeleton, +Skeleton Mastery, +Corpse Explosion, +Amplify Damage, +Iron Maiden or +Decrepify staffmods, plus blue preserved heads for the Charsi imbue and crafting.',
  '4-socket sword bases for Spirit: Crystal Sword 43 Strength (6 sockets max, so only 4-socket ones or a Normal Cows Crystal Sword at Larzuk), Broad Sword 48 Strength and Long Sword 55 Strength and 39 Dexterity. Never Phase Blade unless you have 136 Dexterity.',
  '4-socket polearms for Insight and Infinity: Scythe 41 Strength and 41 Dexterity at level 0, Battle Scythe 82/82 at level 25, Bill 95 Strength at level 25, Partizan 113/67 at level 23, Thresher 152/118 at level 53, Cryptic Axe 165/103 at level 59, Ogre Axe 195/75 at level 45, Colossus Voulge 210/55 at level 48, Great Poleaxe 179/99 at level 63, Giant Thresher 188/140 at level 66 and Mancatcher 132/134 at level 55.',
  '3-socket shields for Ancient\'s Pledge: Kite Shield 47 Strength, Large Shield 34 Strength, Gothic Shield 60 Strength, Dragon Shield 91 Strength and level 25, Scutum 71 Strength and level 25. Also 2-socket shields or heads for Rhyme and Splendor, and a 4-socket Monarch 156 Strength and level 54 for Spirit.',
  '2-socket gray body armor for Stealth and Smoke: Quilted 12 Strength, Leather 15, Hard Leather 20, Studded 27, Ring Mail 36, Breast Plate 30, Scale Mail 44 and Light Plate 41.',
  '3-socket body armor for Treachery, Bone, Duress or Enigma: Breast Plate 30 Strength, Ring Mail 36, Light Plate 41, Mage Plate 55 and level 25, Dusk Shroud 77 and level 49, Archon Plate 103 and level 63, Chaos Armor 140 and level 25.',
  '2-socket helms for Lore: Cap 0 Strength, Skull Cap 15, Mask 23, Bone Helm 25, Helm 26 and Great Helm 63. 3-socket helms for Bulwark, Cure, Ground or Temper: Cap 0 Strength, Skull Cap 15, Mask 23, Crown 55, Death Mask 55 and Great Helm 63.',
  'Staves with Teleport charges at level 24: Gnarled Staff 0 Strength or Long Staff 0 Strength; check Ormus in Act 3 Normal.',
  'Chipped gems and cube materials: keep chipped gems, since 3 chipped gems plus a magic wand rerolls the wand and 3 Tal runes plus a chipped topaz makes an Amn. Save one chipped diamond for cube recipes.',
  'Runes to stash: Tal, Eth, Ral, Tir, Ort, Thul, Amn, Sol, Shael, Io, Lum, Ko, Fal, Lem, Pul, Um, Mal, Ist, Vex, Ohm, Lo, Sur, Ber, Jah and Cham. Countess drops drive Spirit, Lore, Insight, Smoke, Treachery, Bulwark and Hustle.',
  'Charms: +Necromancer or +Summoning skill grand charms, resist and life small charms, Gheed\'s Fortune, and the sunder charms Bone Break (physical) and Flame Rift (fire) at level 75.',
]

export const KEEP_SOURCES: SourceRef[] = [
  summoner(),
  leveling(),
  guide(560),
  guide(644),
  guide(800),
  guide(817),
  normal(1795),
  normal(5900),
  normal(8351),
  nightmare(1870),
  nightmare(2675),
  hell(hms(1, 36, 25)),
  hcHell(383),
  hcHell(457),
  d2data(),
]

export const GEAR_GUIDE: GearGuide = {
  title: 'What makes gear good',
  hint: 'The stats that matter on wands, heads, armor and jewellery, and which bases to keep.',
  intro: 'Check new gear against these stats first, then keep the wands, heads and runeword bases your summoner still needs.',
  priorities: GEAR_PRIORITIES,
  keepTitle: 'Which wands, heads and gear to keep',
  keepIntro: 'Keep these bases and socketed items for your skeletons, shields, mercenary and resistance crafts.',
  keep: KEEP,
  keepSources: KEEP_SOURCES,
}
