import type { StatPlan } from '../types'
import { SOURCE, src, ts } from './sources'

const normal = (at: number) => src(SOURCE.normal, at)
const nightmare = (at: number) => src(SOURCE.nightmare, at)
const hell = (at: number) => src(SOURCE.hell, at)
const endgame = () => src(SOURCE.maxrollEndgame)
const planner = () => src(SOURCE.maxrollPlanner)
const icyPhysical = () => src(SOURCE.icyPhysical)
const icyHexPurge = () => src(SOURCE.icyHexPurge)
const icyLevel = () => src(SOURCE.icyLevel)
const d2data = () => src(SOURCE.d2data)

export const STAT_PLAN: StatPlan = {
  statRationale: [
    {
      stat: 'Strength',
      why: 'Strength only unlocks gear and never raises Echoing Strike or Hex Purge damage. This plan spends 95 points by level 75 for 110 total Strength, enough for the big two-handers the videos use, while Maxroll spends 32 points (47 total) at level 75 for a caster setup.',
      sources: [normal(ts(4, 2)), icyPhysical(), icyHexPurge(), endgame(), planner(), d2data()],
    },
    {
      stat: 'Dexterity',
      why: 'Dexterity unlocks gear and, since patch 3.2, supplies Attack Rating for Echoing Strike. The leveling plan spends 65 points for 85 total Dexterity, and Maxroll asks for 50 points at level 75 and about 100 at level 99 for Attack Rating; Softcore has no block target.',
      sources: [icyPhysical(), endgame(), planner(), normal(ts(3, 24)), d2data()],
    },
    {
      stat: 'Vitality',
      why: 'Vitality gives 3 life per point and is your main defense against hits that get through your demon tank and slow. This plan puts every spare point here, 205 points by level 75 for 230 total Vitality, and the 10 Nightmare and Hell Lam Esen points go here too.',
      sources: [normal(ts(3, 6)), icyPhysical(), icyHexPurge(), nightmare(ts(150, 47)), endgame(), d2data()],
    },
    {
      stat: 'Energy',
      why: 'Base 20 Energy is enough for the final build because Echoing Strike leeches mana and Insight or Spirit covers the pool. The leveling plan keeps 10 points for a small mana dip through Nightmare and removes them at the level 75 respec.',
      sources: [icyPhysical(), icyHexPurge(), normal(ts(33, 19)), normal(ts(143, 2)), nightmare(ts(150, 50)), d2data()],
    },
  ],
  early: [
    {
      id: 'early-vitality-act1',
      fromLevel: 2,
      toLevel: 5,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      description:
        'Levels 2-5: put all five points into Vitality each level for 3 life per point while Miasma Bolt clears Act 1.',
      sources: [normal(ts(3, 6)), d2data()],
    },
    {
      id: 'early-strength-scepter',
      fromLevel: 6,
      toLevel: 7,
      allocation: { strength: 5, dexterity: 0, vitality: 0, energy: 0 },
      description:
        'Levels 6-7: put all five points into Strength each level for 25 total, enough for a Scepter and early gear.',
      derived: true,
      sources: [normal(ts(7, 57)), d2data()],
    },
    {
      id: 'early-vitality-act1-to-act2',
      fromLevel: 8,
      toLevel: 12,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      description:
        'Levels 8-12: put all five points into Vitality each level. Echoing Strike unlocks at 12 and Strength stays at 25 for now.',
      sources: [normal(ts(21, 46)), d2data()],
    },
    {
      id: 'early-strength-big-weapons',
      fromLevel: 13,
      toLevel: 14,
      allocation: { strength: 5, dexterity: 0, vitality: 0, energy: 0 },
      description:
        'Levels 13-14: put all five points into Strength each level to move toward bigger two-handed weapons; Strength only unlocks gear.',
      derived: true,
      sources: [normal(ts(75, 23)), d2data()],
    },
    {
      id: 'early-energy-dip',
      fromLevel: 15,
      toLevel: 16,
      allocation: { strength: 0, dexterity: 0, vitality: 0, energy: 5 },
      description:
        'Levels 15-16: put five points into Energy each level for a 30 Energy mana pool. Echoing Strike costs about 16 mana per cast, so this dip carries you until leech and Insight, and you respec it out later.',
      derived: true,
      sources: [normal(ts(33, 19)), normal(ts(143, 2)), icyPhysical(), d2data()],
    },
    {
      id: 'early-strength-crystal-kite',
      fromLevel: 17,
      toLevel: 18,
      allocation: { strength: 5, dexterity: 0, vitality: 0, energy: 0 },
      description:
        'Levels 17-18: put all five points into Strength each level for 45 total. Levitate lowers gear requirements, so this covers a Crystal Sword, Kite Shield and Large Shield.',
      derived: true,
      sources: [normal(ts(4, 2)), normal(ts(142, 53)), d2data()],
    },
    {
      id: 'early-vitality-act2',
      fromLevel: 19,
      toLevel: 20,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      description:
        'Levels 19-20: put all five points into Vitality each level for 3 life per point in Act 2 Normal.',
      sources: [normal(ts(3, 6)), d2data()],
    },
    {
      id: 'early-strength-poleaxe',
      fromLevel: 21,
      toLevel: 23,
      allocation: { strength: 5, dexterity: 0, vitality: 0, energy: 0 },
      description:
        'Levels 21-23: put all five points into Strength each level. With Levitate 6 this covers a Poleaxe at 62 Strength.',
      derived: true,
      sources: [normal(ts(75, 23)), normal(ts(75, 46)), d2data()],
    },
    {
      id: 'early-vitality-act3-to-act4',
      fromLevel: 24,
      toLevel: 30,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      description:
        'Levels 24-30: put all five points into Vitality each level while you finish Act 3 to Act 5 Normal.',
      sources: [normal(ts(3, 6)), d2data()],
    },
    {
      id: 'early-lam-esen-strength',
      fromLevel: 25,
      toLevel: 25,
      allocation: { strength: 5, dexterity: 0, vitality: 0, energy: 0 },
      description:
        "Lam Esen's Tome in Act 3 Normal gives 5 stat points (game quest reward). Put them into Strength so you reach 50 hard Strength and 65 total, enough for a Poleaxe.",
      derived: true,
      sources: [icyLevel(), normal(ts(75, 23)), d2data()],
    },
    {
      id: 'early-strength-great-maul',
      fromLevel: 31,
      toLevel: 35,
      allocation: { strength: 5, dexterity: 0, vitality: 0, energy: 0 },
      description:
        'Levels 31-35: put all five points into Strength each level for 75 hard Strength and 90 total. Levitate lowers a Great Maul from 99 to about 80 Strength.',
      derived: true,
      sources: [normal(ts(142, 53)), d2data()],
    },
    {
      id: 'early-vitality-to-respec',
      fromLevel: 36,
      toLevel: 39,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      description:
        'Levels 36-39: put all five points into Vitality each level. At level 39 you have 195 points before the level 40 respec rebalances them.',
      sources: [normal(ts(3, 6)), d2data()],
    },
  ],
  respecLevel: 40,
  respecAllocation: { strength: 75, dexterity: 0, vitality: 115, energy: 10 },
  respecNote:
    "The level 40 respec gives 200 stat points to reallocate: 195 level-up points plus the 5 from Normal Lam Esen's Tome. Put 75 into Strength for 90 total, 0 into Dexterity, keep 10 in Energy for the mana dip, and put 115 into Vitality for 140 total. Strength covers a Bill Insight with Levitate 3 and a Great Maul or Martel de Fer later. Nightmare and Hell Lam Esen stat points are not part of these 200 and are saved for the Endgame page, where they go into Vitality.",
  respecSources: [nightmare(ts(41, 43)), normal(ts(142, 53)), endgame(), d2data()],
  late: [
    {
      id: 'late-strength-headroom',
      fromLevel: 40,
      toLevel: 44,
      allocation: { strength: 5, dexterity: 0, vitality: 0, energy: 0 },
      description:
        'Levels 41-44: put all five points into Strength each level for 95 hard Strength and 110 total, headroom for Poleaxes, Kite Shields and War Hammers after the respec.',
      derived: true,
      sources: [normal(ts(142, 53)), hell(ts(67, 18)), d2data()],
    },
    {
      id: 'late-vitality-nightmare',
      fromLevel: 45,
      toLevel: 48,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      description:
        'Levels 45-48: put all five points into Vitality each level for 3 life per point in Nightmare Act 1 and 2.',
      sources: [normal(ts(3, 6)), d2data()],
    },
    {
      id: 'late-dexterity-attack-rating',
      fromLevel: 49,
      toLevel: 56,
      allocation: { strength: 0, dexterity: 5, vitality: 0, energy: 0 },
      description:
        'Levels 49-56: put all five points into Dexterity each level for 40 hard Dexterity. Since patch 3.2 Echoing Strike relies on Attack Rating, so Dexterity is real damage now.',
      derived: true,
      sources: [icyPhysical(), endgame(), d2data()],
    },
    {
      id: 'late-vitality-late',
      fromLevel: 57,
      toLevel: 70,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      description:
        'Levels 57-70: put all five points into Vitality each level while you finish Nightmare and enter Hell.',
      sources: [normal(ts(3, 6)), d2data()],
    },
    {
      id: 'late-dexterity-finish',
      fromLevel: 71,
      toLevel: 75,
      allocation: { strength: 0, dexterity: 5, vitality: 0, energy: 0 },
      description:
        'Levels 71-75: put all five points into Dexterity each level for 65 hard Dexterity and 85 total. At level 75 you have 375 points: 95 Strength, 65 Dexterity, 205 Vitality and 10 Energy.',
      derived: true,
      sources: [icyPhysical(), endgame(), planner(), d2data()],
    },
  ],
  requirementReminder: [
    'Warlock base stats: 15 Strength, 20 Dexterity, 25 Vitality and 20 Energy.',
    'Planned points are added on top of those base stats. At level 75 the plan spends 375 points: 95 Strength, 65 Dexterity, 205 Vitality and 10 Energy, for character stats of 110 Strength, 85 Dexterity, 230 Vitality and 30 Energy before gear.',
    "Lam Esen's Tome in Act 3 Normal gives 5 stat points (game quest reward). Put them into Strength at level 25. Nightmare and Hell Lam Esen's Tome add 10 more points for the Endgame page, put them into Vitality.",
    'Strength and Dexterity never raise Echoing Strike or Hex Purge damage directly; Strength unlocks gear and Dexterity handles gear and Attack Rating. Vitality gives 3 life per point and is your main defense.',
    'The level 40 respec uses 200 points: 75 Strength, 115 Vitality and 10 Energy. Maxroll\'s level 75 caster respec uses 32 Strength, 50 Dexterity and 303 Vitality with all 15 Lam Esen points.',
    'Weapon bases: Dagger has no requirement and level 0, Kriss needs 45 Dexterity and level 0, Legend Spike 65 Strength and 67 Dexterity at level 66, Scepter 25 Strength, Poleaxe 62 Strength, Maul 69 Strength, Great Maul 99 Strength, Martel de Fer 169 Strength at level 25, Thunder Maul 253 Strength at level 65, Bill 95 Strength at level 25 and Partizan 113 Strength and 67 Dexterity at level 23.',
    'Book bases: Codex 18 Strength at level 12, Burnt Text 38 Strength at level 24, Possessed Compendium 50 Strength at level 36, Forgotten Volume 77 Strength at level 44, Occult Tome 82 Strength at level 49, Blasphemous Compendium 95 Strength at level 60 and Blasphemous Grimoire 106 Strength at level 65.',
    'Shield bases: Large Shield 34 Strength, Kite Shield 47 Strength, Grim Shield 58 Strength at level 25 and Monarch 156 Strength at level 54. Ancients\' Pledge needs level 21, Rhyme level 29 and Spirit level 25.',
    'Body armor bases: 2-socket Hard Leather 20 Strength, 3-socket Mage Plate 55 Strength at level 25. Enigma needs level 65.',
    'Helm bases: Skull Cap 15 Strength, Crown 55 Strength, Death Mask 55 Strength at level 25, Shako 50 Strength at level 43, Diadem no Strength or Dexterity at level 64.',
    'Key unique and set requirements: Trang-Oul\'s Claws 58 Strength and level 45, Raven Frost level 45, Hellwarden\'s Will 55 Strength and level 50, Sling and Opalvein level 50, Entropy Locket level 54, Harlequin Crest 50 Strength and level 62, Wraithstep 163 Strength and level 67, Mara\'s Kaleidoscope level 67, Gheed\'s Wager 151 Strength and level 71, Ars Dul\'Mephistos 82 Strength and level 78.',
    'Mercenary gear needs are on the mercenary: Partizan 113 Strength and 67 Dexterity at level 23, Thresher 152 Strength and 118 Dexterity at level 53, Giant Thresher 188 Strength and 140 Dexterity at level 66.',
    'Move points from Vitality only when a gear base needs more Strength or Dexterity, then re-check every requirement after a gear change.',
  ],
}
