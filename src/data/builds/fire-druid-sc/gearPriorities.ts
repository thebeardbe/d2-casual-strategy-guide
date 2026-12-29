import type { GearGuide, GearPriority, SourceRef } from '../types'
import { SOURCE, src, ts } from './sources'

const leveling = (): SourceRef => src(SOURCE.maxrollLeveling)
const endgame = (): SourceRef => src(SOURCE.maxrollFissure)
const breakpoints = (): SourceRef => src(SOURCE.maxrollBreakpoints)
const d2data = (): SourceRef => src(SOURCE.d2data)
const fireGuide = (minutes: number, seconds: number): SourceRef =>
  src(SOURCE.fireGuide, ts(minutes, seconds))
const normal = (minutes: number, seconds: number): SourceRef =>
  src(SOURCE.scNormal, ts(minutes, seconds))
const nightmare = (minutes: number, seconds: number): SourceRef =>
  src(SOURCE.scNightmare, ts(minutes, seconds))
const hell = (minutes: number, seconds: number): SourceRef =>
  src(SOURCE.scHell, ts(minutes, seconds))
const rotwNormal = (minutes: number, seconds: number): SourceRef =>
  src(SOURCE.rotwNormal, ts(minutes, seconds))
const rotwNightmare = (minutes: number, seconds: number): SourceRef =>
  src(SOURCE.rotwNightmare, ts(minutes, seconds))

export const GEAR_PRIORITIES: GearPriority[] = [
  {
    name: '+ to skills first',
    why: '+All Skills, +Elemental Skills and +Fire Skills raise every fire skill and Oak Sage at once. Fissure, Firestorm, Volcano, Armageddon and Grizzly staffmods are all valuable.',
    sources: [endgame(), fireGuide(8, 13), fireGuide(9, 17)],
  },
  {
    name: '-enemy fire resistance',
    why: 'Ravenlore, Flickering Flame, Phoenix, fire facets and Infinity Conviction scale the whole fire kit. It does not break immunities until you pair it with a sunder or Lower Resist.',
    sources: [endgame(), fireGuide(5, 12), hell(33, 55)],
  },
  {
    name: '+% fire skill damage',
    why: 'Flickering Flame, fire facets and a rare pelt with +fire damage are direct multipliers on Firestorm, Fissure, Volcano and Armageddon.',
    sources: [endgame()],
  },
  {
    name: 'Strength only to unlock gear',
    why: 'Strength unlocks bases and never adds fire or physical skill damage. Stop at 43 to 48 for a Spirit sword, 55 for a Mage Plate, 60 for Hell shop gear and only go higher for a Monarch.',
    sources: [endgame(), normal(1, 7), fireGuide(4, 7)],
  },
  {
    name: 'Dexterity only for gear or block',
    why: 'Softcore Starter uses 0 Dexterity and no block because blocking interrupts casting. Maxroll Standard and Magic Find ask for 50% block as an optional endgame choice; treat it as a variant, not a leveling requirement.',
    sources: [endgame(), normal(1, 20), fireGuide(4, 44)],
  },
  {
    name: 'Life and Oak Sage scaling',
    why: 'Vitality gives only 2 life per point, and Oak Sage multiplies maximum life by a percentage. Life charms and +Vitality gear get better with Oak Sage up.',
    sources: [endgame(), fireGuide(3, 4), normal(9, 5)],
  },
  {
    name: 'Resistances to 75 in Hell',
    why: 'Cap fire, cold and lightning at 75 before Hell with resist charms, shields and boots. Hardcore stacks 85 over cap to negate Conviction and Lower Resist.',
    sources: [endgame(), hell(2, 1), hell(100, 42)],
  },
  {
    name: 'FCR to a useful breakpoint',
    why: 'Aim for 99% Faster Cast Rate on the Standard kit. FCR speeds the cast animation but not the fire skill cooldowns, so extra FCR past 99 is low value on Softcore.',
    sources: [endgame(), breakpoints(), rotwNightmare(62, 32), nightmare(62, 51)],
  },
  {
    name: 'Faster Hit Recovery',
    why: 'Target at least 29% FHR; the Standard kit reaches 42. A Spirit sword and Stealth together give 80 FHR and cross the 63 threshold on the one-handed table.',
    sources: [endgame(), breakpoints()],
  },
  {
    name: 'Mana sustain',
    why: 'Tir runes in Leaf or Spirit give mana after each kill, Lore adds more, Insight adds Meditation and Phoenix adds Redemption. Fissure is cheap and refunds mana in packs.',
    sources: [normal(38, 8), endgame(), fireGuide(5, 12)],
  },
  {
    name: 'Magic Find on farming swaps',
    why: 'Shako, Skullder\'s, Goldwrap, Chance Guards, Nagelrings, War Traveler and Gheed\'s add magic find. The Magic Find variant swaps damage pieces while keeping 99 FCR and resistances.',
    sources: [fireGuide(6, 54), endgame()],
  },
  {
    name: 'Fire-immunity tools',
    why: 'Keep a Lower Resist charge wand, Flame Rift sunder, Infinity Conviction, physical damage skills and Reaper\'s Toll Decrepify for fire immunes. Skip unique packs immune to both fire and physical.',
    sources: [endgame(), hell(7, 24), hell(9, 0), hell(169, 57)],
  },
  {
    name: 'Cheap bases and socket guarantees',
    why: 'Prefer low requirement bases: Crystal Sword 43 Strength, Broad Sword 48, Kite Shield 47, Large Shield 34, Hard Leather 20, Mage Plate 55, Antlers 24. A white Normal Cow Crystal Sword always gets 4 sockets from Larzuk.',
    sources: [normal(145, 31), normal(149, 36), leveling(), d2data()],
  },
]

export const KEEP: string[] = [
  '2-socket grey staves: Short Staff, Long Staff and Battle Staff have no requirements and make Leaf for +3 fire skills until Acts 3 to 4 Nightmare.',
  '2-socket grey body armor: Quilted 12 Strength, Leather 15, Hard Leather 20, Studded 27 and Ring Mail 36 for Stealth. Keep them non-magic.',
  '2-socket grey helms and Druid pelts: Hawk Helm 20 Strength, Antlers 24 (level 12), Falcon Mask 28, Spirit Mask 30 (level 18), Alpha Helm 44, Totemic Mask 65 (level 41), Blood Spirit 86, Sky Spirit 113 (level 62), Dream Spirit 118 (level 66).',
  'Keep any pelt with +Fissure, +Firestorm, +Volcano, +Armageddon, +Oak Sage or +Grizzly staffmods. Save 3 white pelts for Charsi imbue and 3-socket pelts for Flickering Flame.',
  '3-socket grey shields: Large Shield 34 Strength, Kite Shield 47 and Bone Shield 25 for Ancients\' Pledge. Keep them non-magic.',
  '4-socket grey shields: Monarch 156 Strength and level 54 for Spirit, Phoenix, 4 Ist or 4 fire facets. Keep lower 4-socket shields if you want Spirit before 156 Strength.',
  'Swords: white Crystal Sword 43 Strength from Normal Cows for 4-socket Spirit, plus Broad Sword 48 or Long Sword 55 Strength and 39 Dexterity from Nightmare. Keep a spare Crystal Sword for Call to Arms.',
  '4-socket Flail 41 Strength and 35 Dexterity for Heart of the Oak. Any white Flail with 4 sockets works.',
  'Polearms for Insight, Infinity and Obedience: Partizan 113 Strength and 67 Dexterity (level 23), Bill 95 (level 25), Thresher 152 and 118 (level 53), Cryptic Axe 165 and 103 (level 59), Colossus Voulge 210 and 55 (level 48), Giant Thresher 188 and 140 (level 66). Ethereal is preferred.',
  '3-socket Mage Plate 55 Strength and other low requirement armors for Treachery, 2-socket body armor for Smoke and 4-socket armor for Fortitude on the mercenary.',
  'Runes to hoard: Tal, Eth, Tir and Ral for Stealth and Leaf; Ort and Sol for Lore and Insight; Shael, Thul and Lem for Treachery; Lum and Nef for Smoke; Ko, Vex, Pul and Thul for Heart of the Oak; Nef, Pul and Vex for Flickering Flame; Ber, Mal, Ist, Lo, Ohm and Jah for Infinity, Enigma, Fortitude, Call to Arms, Phoenix and Chains of Honor.',
  'Jewels and charms: keep 5/5 fire facets at level 49, 15 IAS and 40 ED jewels for Andariel\'s Visage, elemental skillers with life, 5 all resistance and 7 magic find small charms, Gheed\'s Fortune and Flame Rift sunder charms.',
  'Unique and set keepers: Jalal\'s Mane (65 Strength, level 42), Skin of the Vipermagi (43 Strength, level 29), Magefist (45 Strength, level 23), Bloodfist (level 9), Que-Hegan\'s Wisdom (55 Strength, level 51), Lidless Wall (58 Strength, level 41), Moser\'s Blessed Circle (53 Strength, level 31), Suicide Branch (25 Strength, level 33), Ravenlore (113 Strength, level 74), Harlequin Crest (50 Strength, level 62), Stone of Jordan (level 29), Mara\'s Kaleidoscope (level 67), Arachnid Mesh (50 Strength, level 80), Verdungo\'s Hearty Cord (106 Strength, level 63), War Traveler (95 Strength, level 42), Aldur\'s Advance (95 Strength, level 45), Sandstorm Trek (91 Strength, level 64) and Stormshield (156 Strength, level 73) for Hardcore.',
  'Runewords do not work in magic items, so only white or grey bases with the right sockets will take them.',
]

export const KEEP_SOURCES: SourceRef[] = [
  endgame(),
  leveling(),
  d2data(),
  fireGuide(5, 12),
  fireGuide(7, 43),
  fireGuide(8, 13),
  fireGuide(11, 47),
  fireGuide(12, 56),
  fireGuide(13, 25),
  normal(38, 8),
  normal(145, 31),
  normal(146, 17),
  normal(149, 2),
  normal(149, 36),
  nightmare(8, 11),
  nightmare(35, 16),
  nightmare(146, 15),
  hell(22, 11),
  hell(44, 26),
  hell(174, 15),
  rotwNormal(114, 29),
  rotwNightmare(35, 16),
]

export const GEAR_GUIDE: GearGuide = {
  title: 'What makes gear good',
  hint: 'The stats that matter on weapons, pelts and jewellery, and which bases to keep.',
  intro: 'Check new gear against these stats first, then keep the pelts, staves and runeword bases your plan still needs.',
  priorities: GEAR_PRIORITIES,
  keepTitle: 'Which pelts, staves and bases to keep',
  keepIntro: 'Keep these bases, pelts and socketed items for Leaf, Spirit, Heart of the Oak, Flickering Flame and your mercenary.',
  keep: KEEP,
  keepSources: KEEP_SOURCES,
}
