import type { StatPlan } from '../types'
import { SOURCE, src, ts } from './sources'

const normal = (at: number) => src(SOURCE.normal, at)
const nightmare = (at: number) => src(SOURCE.nightmare, at)
const hell = (at: number) => src(SOURCE.hell, at)
const endgame = () => src(SOURCE.maxrollEndgame)
const planner = () => src(SOURCE.maxrollPlanner)
const icySkills = () => src(SOURCE.icySkills)
const icyLevel = () => src(SOURCE.icyLevel)
const d2data = () => src(SOURCE.d2data)

export const STAT_PLAN: StatPlan = {
  statRationale: [
    {
      stat: 'Strength',
      why: 'Strength only unlocks gear and never raises Blood Boil or Summon Tainted damage. This plan spends 33 points by level 75 for 48 total with the Normal Lam Esen points, enough for a Broad Sword Spirit base and a 47 Strength Kite Shield; 82 and 95 Strength Books rely on gear or moved points.',
      sources: [endgame(), planner(), icySkills(), normal(ts(99, 21)), normal(ts(122, 35)), nightmare(ts(10, 43)), d2data()],
    },
    {
      stat: 'Dexterity',
      why: 'Dexterity is gear and block only, never spell or demon damage. Softcore has no block target, so it stays at base 20 with zero allocated points; 39 covers a Long Sword, 45 a Kriss Void base and 136 a Phase Blade, while Hardcore would add points for block with Ars Tor\'Baalos.',
      sources: [endgame(), planner(), icySkills(), hell(ts(74, 30)), d2data()],
    },
    {
      stat: 'Vitality',
      why: 'Vitality gives 3 life per point and is your main defense while Blood Oath redirects hits to your demons. This plan puts every spare point here: 342 points at level 75 for 367 total Vitality, then the 10 Nightmare and Hell Lam Esen points go here for 377 total. More life also lowers hit recovery chance and raises Healing Potion crit chance.',
      sources: [d2data(), icySkills(), hell(ts(74, 32)), normal(ts(9, 15)), endgame(), planner()],
    },
    {
      stat: 'Energy',
      why: 'Base 20 Energy is enough and no source puts points here. Mana comes from potions early, then Spirit and an Insight mercenary cover the pool, while Blood Boil costs demon life as well as mana.',
      sources: [icySkills(), normal(ts(9, 15)), hell(ts(0, 32)), endgame(), d2data()],
    },
  ],
  early: [
    {
      id: 'early-vitality-opener',
      fromLevel: 2,
      toLevel: 9,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      description:
        'Levels 2-9: put all five points into Vitality each level for 3 life per point while Miasma Bolt and Summon Goatman clear Act 1.',
      sources: [normal(ts(9, 15)), d2data()],
    },
    {
      id: 'early-strength-belt',
      fromLevel: 10,
      toLevel: 11,
      allocation: { strength: 5, dexterity: 0, vitality: 0, energy: 0 },
      description:
        'Levels 10-11: put all five points into Strength each level for 25 total and a bigger belt; Strength only unlocks gear.',
      sources: [normal(ts(21, 34)), d2data()],
    },
    {
      id: 'early-vitality-to-act3',
      fromLevel: 12,
      toLevel: 26,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      description:
        'Levels 12-26: put all five points into Vitality each level for 3 life per point while Summon Tainted, Blood Boil and Engorge come online.',
      sources: [normal(ts(9, 15)), normal(ts(24, 31)), d2data()],
    },
    {
      id: 'early-lam-esen-vitality',
      fromLevel: 25,
      toLevel: 25,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      description:
        "Lam Esen's Tome in Act 3 Normal gives 5 stat points (game quest reward). Put them into Vitality with the rest of your points; you still reach 48 Strength from level-up points alone.",
      derived: true,
      sources: [icyLevel(), d2data()],
    },
    {
      id: 'early-strength-gear-push',
      fromLevel: 27,
      toLevel: 30,
      allocation: { strength: 5, dexterity: 0, vitality: 0, energy: 0 },
      description:
        'Levels 27-30: put all five points into Strength each level to reach 45 total for a Crystal Sword and Kite Shield; Strength only unlocks gear.',
      derived: true,
      sources: [normal(ts(99, 21)), normal(ts(122, 35)), d2data()],
    },
    {
      id: 'early-strength-finish',
      fromLevel: 31,
      toLevel: 31,
      allocation: { strength: 3, dexterity: 0, vitality: 2, energy: 0 },
      description:
        'Level 31: put three points into Strength and two into Vitality for 48 total Strength, enough for a Broad Sword Spirit base and a 47 Strength Kite Shield.',
      derived: true,
      sources: [normal(ts(99, 21)), normal(ts(122, 35)), d2data()],
    },
    {
      id: 'early-vitality-to-74',
      fromLevel: 32,
      toLevel: 74,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      description:
        'Levels 32-74: put all five points into Vitality each level for 3 life per point. At level 74 you have 370 points spent: 33 Strength, 332 Vitality and the 5 Normal Lam Esen points in Vitality.',
      sources: [normal(ts(9, 15)), hell(ts(74, 30)), d2data()],
    },
  ],
  respecLevel: 75,
  respecAllocation: { strength: 33, dexterity: 0, vitality: 342, energy: 0 },
  respecNote:
    "No respec is needed on this route. The level 75 page shows 375 stat points: 370 level-up points from levels 2 to 75 plus the 5 from Normal Lam Esen's Tome at level 25. Put 33 into Strength for 48 total, 0 into Dexterity so it stays at base 20, 0 into Energy and the remaining 342 into Vitality for 367 total Vitality. This is the same split you reach spending points as you go. The 10 Nightmare and Hell Lam Esen stat points (5 per difficulty) belong on the Endgame page and go into Vitality for 377 total. Move points from Vitality only when a gear base needs more Strength.",
  respecSources: [endgame(), planner(), normal(ts(99, 21)), hell(ts(74, 30)), d2data()],
  late: [
    {
      id: 'late-vitality',
      fromLevel: 75,
      toLevel: 75,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      description:
        'Level 75: the five level-up points go into Vitality for 3 life each. Nightmare and Hell Lam Esen Tome adds 10 more points later and they go into Vitality too.',
      sources: [endgame(), planner(), d2data()],
    },
  ],
  requirementReminder: [
    'Warlock base stats: 15 Strength, 20 Dexterity, 25 Vitality and 20 Energy.',
    'Planned points are added on top of those base stats. At level 75 the plan spends 375 points: 33 Strength, 0 Dexterity, 342 Vitality and 0 Energy, for character stats of 48 Strength, 20 Dexterity, 367 Vitality and 20 Energy before gear.',
    "Lam Esen's Tome in Act 3 Normal gives 5 stat points (game quest reward). Put them into Vitality at level 25. Nightmare and Hell Lam Esen's Tome add 10 more points for the Endgame page, put them into Vitality for 377 total.",
    'Strength and Dexterity never raise Blood Boil or Summon Tainted damage; Strength unlocks gear and Dexterity handles gear and block only. Warlock Vitality gives 3 life per point and is your main defense.',
    'Levels 10-11 reach 25 Strength for a 12-potion belt. Levels 27-31 reach 45 to 48 Strength for Crystal Sword, Broad Sword and Kite Shield; Maxroll Starter at 75 instead uses 32 hard Strength for 47 total.',
    'Dagger base: Dagger has no Strength or Dexterity requirement and level 0. Kriss needs 45 Dexterity and level 0 for the Void endgame weapon.',
    'Sword bases: Crystal Sword 43 Strength, Broad Sword 48 Strength, Long Sword 55 Strength and 39 Dexterity. Spirit requires level 25, Call to Arms level 57 and Heart of the Oak level 55.',
    'Shield bases: Large Shield 34 Strength, Kite Shield 47 Strength, Grim Shield 58 Strength and level 25, Monarch 156 Strength and level 54. Ancients\' Pledge needs level 21, Rhyme level 29, Splendor level 37 and Spirit level 25.',
    'Book bases: Codex 18 Strength and level 12, Compendium 20 Strength and level 15, Grimoire 25 Strength and level 18, Occult Tome 82 Strength and level 49, Occult Codex 91 Strength and level 50, Blasphemous Compendium 95 Strength and level 60, Blasphemous Grimoire 106 Strength and level 65. Books cap at 2 sockets.',
    'Body armor bases: 2-socket Leather Armor 15 Strength, 3-socket Breast Plate 30 Strength, 3-socket Mage Plate 55 Strength and level 25, 4-socket Archon Plate 103 Strength and level 63. Enigma needs level 65, Chains of Honor level 63 and Fortitude level 59.',
    'Helm bases: Skull Cap 15 Strength, Mask 23 Strength, Crown 55 Strength, Death Mask 55 Strength and level 25, Shako 50 Strength and level 43, Diadem no Strength or Dexterity and level 64, Demonhead 102 Strength and level 55, Corona 174 Strength and level 66.',
    'Gloves, belts and boots: Light Gauntlets 45 Strength (Magefist level 23), Heavy Bracers 58 Strength and level 25 (Trang-Oul\'s Claws level 45), Chain Gloves 25 Strength (Chance Guards level 15); Sharkskin Belt 20 Strength and level 25, Heavy Belt 45 Strength (Goldwrap level 27), Spiderweb Sash 50 Strength and level 46 (Arachnid Mesh level 80), Troll Belt 151 Strength and level 62 (Gheed\'s Wager level 71); Sharkskin Boots 47 Strength and level 25 (Waterwalk level 32), Mesh Boots 65 Strength and level 25 (Silkweave level 36), Battle Boots 95 Strength and level 25 (War Traveler level 42, Aldur\'s Advance level 45), Scarabshell Boots 91 Strength and level 49 (Sandstorm Trek level 64), Mirrored Boots 163 Strength and level 60 (Wraithstep level 67).',
    'Key unique and set requirements: Peasant Crown 20 Strength and level 28, Tarnhelm 15 Strength and level 15, Harlequin Crest 50 Strength and level 62, Hellwarden\'s Will 55 Strength and level 50, Horazon\'s Countenance 102 Strength and level 62, Crown of Ages 174 Strength and level 82, Skin of the Vipermagi 43 Strength and level 29, Skullder\'s Ire 97 Strength and level 42, Que-Hegan\'s Wisdom 55 Strength and level 51, Entropy Locket level 54, Mara\'s Kaleidoscope level 67, Sling and Opalvein level 50, Gheed\'s Fortune level 62, Hellfire Torch level 75, Annihilus level 70, Crafted Flame Rift level 75, Ars Tor\'Baalos 95 Strength and level 73, Ars Dul\'Mephistos 82 Strength and level 78, Stormshield 156 Strength and level 73.',
    'Mercenary gear needs are on the mercenary: Partizan 113 Strength and 67 Dexterity at level 23, Thresher 152 Strength and 118 Dexterity at level 53, Cryptic Axe 165 Strength and 103 Dexterity at level 59, Giant Thresher 188 Strength and 140 Dexterity at level 66, Demonhead 102 Strength at level 55, Archon Plate 103 Strength at level 63, Crown 55 Strength.',
    'Move points from Vitality only when a gear base needs more Strength or Dexterity, then re-check every requirement after a gear change.',
  ],
}
