import type { StatAllocation, StatPlan, StatRule, SourceRef } from '../types'
import { SOURCE, src, hms } from './sources'

const normal = (at: number) => src(SOURCE.mlNormal, at)
const nm = (at: number) => src(SOURCE.mlNm, at)
const hell = (at: number) => src(SOURCE.mlHell, at)
const leveling = () => src(SOURCE.mrLeveling)
const summoner = () => src(SOURCE.mrSummoner)
const lam = () => src(SOURCE.purediabloLam)
const d2data = () => src(SOURCE.d2data)

const strength5: StatAllocation = { strength: 5, dexterity: 0, vitality: 0, energy: 0 }
const vitality5: StatAllocation = { strength: 0, dexterity: 0, vitality: 5, energy: 0 }

function rule(
  id: string,
  fromLevel: number,
  toLevel: number,
  allocation: StatAllocation,
  description: string,
  sources: SourceRef[],
  derived = false,
): StatRule {
  return {
    id,
    fromLevel,
    toLevel,
    allocation,
    description,
    ...(derived ? { derived: true } : {}),
    sources,
  }
}

export const STAT_PLAN: StatPlan = {
  statRationale: [
    {
      stat: 'Strength',
      why: 'Strength only unlocks gear and never raises mage, golem, revive or mercenary damage. Stop at 25 for a belt, 48 for a Broad Sword Spirit base, 58 for Homunculus or 156 only for a Spirit Monarch.',
      sources: [hell(hms(4, 29, 25)), summoner(), leveling(), d2data()],
    },
    {
      stat: 'Dexterity',
      why: 'Dexterity only unlocks gear in Softcore and base 25 covers every wand, necromancer head, Crystal Sword and Broad Sword. Softcore has no block target, so it stays at 25 unless you pay 39 for a Long Sword or 136 for a Phase Blade.',
      sources: [hell(hms(4, 29, 25)), summoner(), d2data()],
    },
    {
      stat: 'Vitality',
      why: 'Vitality gives 2 life per point and is your main defense behind Clay Golem and the mage pack. Put every spare point here after gear Strength, reaching 357 total Vitality and 856 life at level 75.',
      sources: [summoner(), hell(hms(4, 29, 25)), normal(hms(1, 56, 3)), d2data()],
    },
    {
      stat: 'Energy',
      why: 'Put no points into Energy because Spirit, Lore and an Insight mercenary cover mana. The build is still mana-starved because a full mage pack costs 8+ mana per cast and mages die often, so a few Energy points are a defensible Softcore deviation.',
      sources: [normal(hms(1, 56, 2)), hell(hms(3, 49, 30)), d2data()],
    },
  ],
  early: [
    rule(
      'early-vitality-start',
      2,
      5,
      vitality5,
      'Levels 2-5: put all five points into Vitality each level for 2 life per point while the starting skeleton and wand carry Act 1.',
      [hell(hms(4, 29, 25)), summoner(), d2data()],
      true,
    ),
    rule(
      'early-strength-belt',
      6,
      7,
      strength5,
      'Levels 6-7: put all five points into Strength each level for 25 total Strength for an early belt and Bone Helm. Strength only unlocks gear.',
      [normal(711), hell(hms(4, 29, 25)), d2data()],
      true,
    ),
    rule(
      'early-vitality-act1',
      8,
      24,
      vitality5,
      'Levels 8-24: put all five points into Vitality each level for 2 life per point while mages come online at 12.',
      [summoner(), hell(hms(4, 29, 25)), d2data()],
      true,
    ),
    rule(
      'early-vitality-level25',
      25,
      25,
      vitality5,
      'Level 25: put all five level-up points into Vitality for 2 life per point.',
      [summoner(), d2data()],
    ),
    rule(
      'early-lam-esen-vitality',
      25,
      25,
      vitality5,
      "Lam Esen's Tome in Act 3 Normal gives 5 stat points (game quest reward). Put them into Vitality.",
      [lam(), leveling()],
      true,
    ),
    rule(
      'early-strength-crystal',
      26,
      29,
      strength5,
      'Levels 26-29: put all five points into Strength each level for 45 total Strength, enough for a Crystal Sword Spirit base.',
      [hell(hms(4, 29, 25)), d2data()],
      true,
    ),
    rule(
      'early-strength-broad',
      30,
      30,
      { strength: 3, dexterity: 0, vitality: 2, energy: 0 },
      'Level 30: put three points into Strength and two into Vitality for 48 total Strength, enough for a Broad Sword Spirit base and a 47 Strength Kite Shield.',
      [nm(hms(2, 41, 47)), hell(hms(4, 29, 25)), d2data()],
      true,
    ),
    rule(
      'early-vitality-late',
      31,
      74,
      vitality5,
      'Levels 31-74: put all five points into Vitality each level for 2 life per point. Move points out only when a gear base needs more Strength.',
      [summoner(), hell(hms(4, 29, 25)), d2data()],
      true,
    ),
  ],
  respecLevel: 75,
  respecAllocation: { strength: 33, dexterity: 0, vitality: 342, energy: 0 },
  respecNote:
    "No respec is needed on the default path. If you use Akara's free respec at 75, the 375 points are 370 level-up points plus 5 from Normal Lam Esen's Tome: 33 Strength for 48 total, 0 Dexterity for base 25, 342 Vitality for 357 total and 0 Energy for base 25. That matches the level pages exactly. For Homunculus (58 Strength) put 43 points into Strength and 332 into Vitality for 58 / 25 / 347 / 25; for a Spirit Monarch (156 Strength) put 141 into Strength and 234 into Vitality for 156 / 25 / 249 / 25. Nightmare and Hell Lam Esen's Tome adds 10 more Endgame points for Vitality.",
  respecSources: [
    summoner(),
    leveling(),
    nm(hms(2, 41, 47)),
    hell(hms(4, 29, 25)),
    lam(),
    d2data(),
  ],
  late: [
    rule(
      'late-vitality',
      75,
      75,
      vitality5,
      'Levels 75 and beyond: put all five points into Vitality each level for 2 life per point. Nightmare and Hell Lam Esen Tome adds 10 more stat points later and they go into Vitality too.',
      [summoner(), hell(hms(4, 29, 25)), d2data()],
    ),
  ],
  requirementReminder: [
    'Necromancer base stats: 15 Strength, 25 Dexterity, 15 Vitality and 25 Energy.',
    'Planned points are added on top of those base stats.',
    "Lam Esen's Tome in Act 3 Normal gives 5 stat points (game quest reward) and is counted at level 25. Nightmare and Hell copies give 5 each later, put them into Vitality.",
    'Strength and Dexterity only unlock gear and never raise mage, golem, revive or mercenary damage; Dexterity also raises block chance if you use a block shield.',
    'Softcore has no block target, so Dexterity stays at base 25 for the Spirit sword path; a Long Sword Spirit needs 39 Dexterity and a Phase Blade 136.',
    'The level 75 plan has 375 points: 33 Strength, 0 Dexterity, 342 Vitality and 0 Energy for 48 / 25 / 357 / 25 with base stats and 856 life.',
    'Strength gear ladder: 12 Preserved Head, 25 Belt or Bone Helm, 34 Large Shield, 43 Crystal Sword, 47 Kite Shield, 48 Broad Sword, 50 Bramble Mitts, 55 Mage Plate, 58 Homunculus, 77 Dusk Shroud, 95 Boneflame, 103 Archon Plate, 118 Marrowwalk, 156 Monarch.',
    'Wand and head bases: any wand 0 Strength; Preserved Head 12 Strength and level 3, Zombie Head 14 and level 6, Unraveller Head 18 and level 12, Gargoyle Head 20 and level 15, Demon Head 25 and level 18, Heirophant Trophy 58 and level 40, Minion Skull 77 and level 44, Overseer Skull 91 and level 49, Cantor Trophy 50 and level 36, Succubus Skull 95 and level 60, Bloodlord Skull 106 and level 65. All heads have 2 sockets max.',
    'Sword bases: Crystal Sword 43 Strength, Broad Sword 48 Strength, Long Sword 55 Strength and 39 Dexterity, Phase Blade 25 Strength and 136 Dexterity at level 54.',
    'Shield bases: Large Shield 34 Strength, Kite Shield 47 Strength, Gothic Shield 60 Strength, Monarch 156 Strength and level 54, plus Bone Shield 25 Strength for Rhyme.',
    'Body armor bases: 2-socket Quilted 12 Strength, Leather 15, Hard Leather 20, Studded 27 and Ring Mail 36; 3-socket Breast Plate 30, Ring Mail 36, Light Plate 41 and Mage Plate 55 Strength at level 25; 4-socket Dusk Shroud 77 Strength at level 49 and Archon Plate 103 Strength at level 63; Chaos Armor 140 Strength at level 25 for Trang-Oul\'s Scales.',
    'Helm bases: Cap 0 Strength, Skull Cap 15, War Hat 20 and level 22, Mask 23, Bone Helm 25, Helm 26, Crown 55, Great Helm 63, Shako 50 and level 43, Winged Helm 115 and level 25, Grim Helm 58 and level 25, Bone Visage 106 and level 63.',
    'Gloves, belts and boots: Heavy Gloves 0 Strength, Chain Gloves 25, Light Gauntlets 45, Heavy Bracers 58 and level 25, Bramble Mitts 50 and level 42; Belt 25, Heavy Belt 45, Demonhide Sash 20 and level 24, Spiderweb Sash 50 and level 46, Troll Belt 151 and level 62; Heavy Boots 18, Chain Boots 30, Mesh Boots 65 and level 25, Scarabshell Boots 91 and level 49, Boneweave Boots 118 and level 54.',
    'Polearm bases for the mercenary: Scythe 41 Strength and 41 Dexterity at level 0, War Scythe 80/80, Bill 95 Strength and level 25, Battle Scythe 82/82 and level 25, Partizan 113/67 and level 23, Thresher 152/118 and level 53, Cryptic Axe 165/103 and level 59, Giant Thresher 188/140 and level 66.',
    'Energy gets no points. Base 25 plus Spirit, Lore and Insight covers mana.',
    "Nightmare and Hell Lam Esen's Tome add 10 more stat points (5 per difficulty); put them into Vitality.",
  ],
}
