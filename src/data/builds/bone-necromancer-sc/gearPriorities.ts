import type { GearGuide, GearPriority, SourceRef } from '../types'
import { SOURCE, src, ms, hms } from './sources'

const guide = (at: number): SourceRef => src(SOURCE.mlGuide, at)
const normal = (at: number): SourceRef => src(SOURCE.mlNormal, at)
const nightmare = (at: number): SourceRef => src(SOURCE.mlNm, at)
const hell = (at: number): SourceRef => src(SOURCE.mlHell, at)
const leveling = (): SourceRef => src(SOURCE.mrLeveling)
const bone = (): SourceRef => src(SOURCE.mrBone)
const breakpoints = (): SourceRef => src(SOURCE.mrBreakpoints)
const d2data = (): SourceRef => src(SOURCE.d2data)

export const GEAR_PRIORITIES: GearPriority[] = [
  {
    name: '+Skills first',
    why: '+1 to all skills or +1 Poison and Bone raises Bone Spear, Bone Spirit, Teeth, their synergies, Bone Wall and Bone Prison wall life and Corpse Explosion radius at once.',
    sources: [bone(), guide(ms(11, 27)), d2data()],
  },
  {
    name: 'Faster Cast Rate to a breakpoint',
    why: 'Aim for 75% FCR on the Starter kit and 125% on the Standard kit. Only exact breakpoints change your cast frames.',
    sources: [bone(), guide(ms(6, 36)), nightmare(hms(2, 52, 46)), breakpoints()],
  },
  {
    name: 'Faster Hit Recovery',
    why: 'Aim for at least 86% FHR; Spirit sword and Spirit Monarch each give 55 FHR as a cheap source.',
    sources: [bone(), breakpoints(), d2data()],
  },
  {
    name: 'Resistances before Hell',
    why: 'Cap fire, cold and lightning at 75 before Hell. Ancient\'s Pledge and shopped gloves, boots and belt are the budget answer.',
    sources: [leveling(), normal(hms(2, 42, 0)), hell(ms(0, 55))],
  },
  {
    name: 'Magic damage is the payoff',
    why: 'Most monsters have very little Magic Damage Reduction and only a handful are immune, so +skills beats adding new damage types.',
    sources: [bone()],
  },
  {
    name: 'Corpse Explosion needs a corpse and Amplify Damage',
    why: 'Cast Amplify Damage before Corpse Explosion to boost its physical half, and use it to kill magic-immune packs off other bodies.',
    sources: [bone(), hell(ms(42, 49)), hell(hms(1, 47, 25))],
  },
  {
    name: 'Teleport before Enigma',
    why: 'A Staff of Teleportation on swap is the only escape tool because Bone Prison can box you in.',
    sources: [bone(), normal(hms(1, 26, 37))],
  },
  {
    name: 'Mana sustain',
    why: 'Insight on the mercenary gives Meditation, while Spirit mana and Lore Energy cover the rest so you need no Energy points.',
    sources: [bone(), leveling(), d2data()],
  },
  {
    name: 'Life and Vitality',
    why: 'Strength and Dexterity only unlock gear, and every spare point goes into Vitality on a class with 2 life per point.',
    sources: [bone(), guide(ms(5, 46)), d2data()],
  },
  {
    name: 'Magic Find in moderation',
    why: 'Magic Find shows up on Harlequin Crest, Nagelring, Gheed\'s Fortune, Enigma and small charms; add it once clear speed is comfortable.',
    sources: [bone(), guide(ms(9, 49))],
  },
  {
    name: 'Block is Hardcore only',
    why: 'Faster Block Rate and block are Hardcore concerns with Stormshield or Homunculus. Softcore leaves Dexterity at base 25.',
    sources: [bone(), guide(ms(5, 50))],
  },
  {
    name: 'Mercenary survival stats',
    why: 'The mercenary needs max resistances, life leech, high damage, defense or damage reduction and Cannot Be Frozen to keep Insight alive.',
    sources: [bone()],
  },
  {
    name: 'Sunders for the Corpse Explosion half',
    why: 'Bone Break removes physical immunes and raises Corpse Explosion damage, and Flame Rift removes fire immunes.',
    sources: [bone(), d2data()],
  },
]

export const KEEP: string[] = [
  'White or gray 2-socket Bone Wands (0 Str, level 0) with +2 or +3 Bone Spear for White; only Bone Wands roll 2 sockets. Endgame re-roll: a 2-socket Unearthed Wand (25 Str, level 64) with +3 Bone Spear.',
  'Wands to check for staffmods: any wand with +Bone Spear, +Corpse Explosion, +Decrepify, +Bone Spirit or +Bone Armor. The planner keeps +3 Decrepify, +3 Bone Spear and +3 Corpse Explosion on its White.',
  '4-socket sword bases for Spirit: Crystal Sword 43 Str and level 0 (6 sockets max, so only 4-socket ones or a Normal Cows base at Larzuk), Broad Sword 48 Str (4 max) and Long Sword 55 Str and 39 Dex (4 max).',
  '4-socket Monarch 156 Str and level 54 for Spirit or Stormshield only if you commit to 156 Strength.',
  '3-socket shields for Ancient\'s Pledge: Kite Shield 47 Str and level 0 (the leveling pick), Large Shield 34 Str, Gothic Shield 60 Str and Dragon Shield 91 Str and level 25.',
  '2-socket shields and necromancer heads for Rhyme or Splendor: Demon Head 25 Str and level 18, Cantor Trophy 50 Str and level 36, Heirophant Trophy 58 Str and level 40. All heads cap at 2 sockets, so they never take Ancient\'s Pledge. Keep heads with +Bone Spear, +Corpse Explosion, +Bone Spirit or +Poison and Bone.',
  '2-socket gray body armor for Stealth or Smoke: Quilted 12 Str, Leather 15, Hard Leather 20, Studded 27, Breast Plate 30, Ring Mail 36 and Light Plate 41.',
  '3-socket body armor for Enigma: Mage Plate 55 Str and level 25, Dusk Shroud 77 and level 49, Archon Plate 103 and level 63. Never magic.',
  '2-socket helms for Lore: Cap 0 Str, Skull Cap 15, Mask 23, Helm 26, Crown 55 and Great Helm 63.',
  '3-socket helms for Bulwark, Cure, Ground, Temper or Coven: Cap 0 Str, Mask 23, Death Mask 55 and level 25, Crown 55, Demonhead 102 and level 55, and Diadem 0 Str and level 64 for Coven.',
  '4-socket polearms for Insight and Infinity: Scythe 41/41 and level 0, Bill 95 Str and level 25, Partizan 113/67 and level 23, Battle Scythe 82/82 and level 25, Thresher 152/118 and level 53, Giant Thresher 188/140 and level 66, Colossus Voulge 210/55 and level 48, Cryptic Axe 165/103 and level 59. Ethereal bases are preferred for the mercenary.',
  'Circlet bases (Circlet level 16, Coronet 39, Tiara 52, Diadem 64, all 0 Str) for a rare or +3 Poison and Bone magic helm, and any staff for a level 24 Staff of Teleportation.',
  'Runes, gems and charms to stash: Tal, Eth, Ral, Ort, Tir, Thul, Amn, Sol, Shael, Dol, Io, Lum, Ko, Fal, Lem, Um, Mal, Ist, Ohm, Vex, Pul, Jah, Ith, Ber, Cham; chipped gems and a chipped Diamond for the Io cube recipe; Poison and Bone skillers, resist and life small charms, Gheed\'s Fortune, Hellfire Torch, Annihilus and Bone Break.',
]

export const KEEP_SOURCES: SourceRef[] = [
  bone(),
  leveling(),
  guide(ms(6, 36)),
  guide(ms(8, 59)),
  guide(ms(10, 23)),
  guide(ms(12, 21)),
  guide(ms(12, 49)),
  guide(ms(13, 24)),
  guide(ms(13, 39)),
  guide(ms(14, 17)),
  guide(ms(15, 44)),
  normal(ms(35, 17)),
  normal(hms(1, 26, 37)),
  normal(hms(2, 8, 59)),
  normal(hms(2, 42, 0)),
  normal(hms(2, 43, 15)),
  nightmare(hms(1, 30, 25)),
  nightmare(hms(2, 52, 46)),
  d2data(),
]

export const GEAR_GUIDE: GearGuide = {
  title: 'What makes gear good',
  hint: 'The stats that matter on wands, heads, armor and jewellery, and which bases to keep.',
  intro: 'Check new gear against these stats first, then keep the wands, heads and runeword bases your bone necromancer still needs.',
  priorities: GEAR_PRIORITIES,
  keepTitle: 'Which wands, heads and gear to keep',
  keepIntro: 'Keep these bases and socketed items for bone damage, shields, mercenary runewords and resistance crafts.',
  keep: KEEP,
  keepSources: KEEP_SOURCES,
}
