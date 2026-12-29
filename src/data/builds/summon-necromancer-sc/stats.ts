import type { StatPlan } from '../types'
import { SOURCE, src, hms } from './sources'

const guide = (at: number) => src(SOURCE.mlGuide, at)
const normal = (at: number) => src(SOURCE.mlNormal, at)
const nightmare = (at: number) => src(SOURCE.mlNm, at)
const hcNormal = (at: number) => src(SOURCE.mlHcNormal, at)
const leveling = () => src(SOURCE.mrLeveling)
const summoner = () => src(SOURCE.mrSummoner)
const lam = () => src(SOURCE.purediabloLam)
const d2data = () => src(SOURCE.d2data)

export const STAT_PLAN: StatPlan = {
  statRationale: [
    {
      stat: 'Strength',
      why: 'Strength only unlocks gear and never raises skeleton, mercenary or Corpse Explosion damage. Stop at 25 for a belt, 43 to 48 for a Spirit sword, 47 for a Kite Shield, 58 for Homunculus or 156 for a Spirit Monarch.',
      sources: [guide(277), guide(293), summoner(), leveling(), d2data()],
    },
    {
      stat: 'Dexterity',
      why: 'Dexterity only unlocks gear in Softcore, and base 25 covers every wand, necromancer head and Crystal or Broad Sword. Softcore has no block target, so Dexterity stays at base 25 unless a Long Sword (39) or Phase Blade (136) base is used.',
      sources: [guide(295), summoner(), d2data()],
    },
    {
      stat: 'Vitality',
      why: 'Vitality gives 2 life per point and is your main defense behind Clay Golem, revives and Amplify Damage. Put every spare point here after gear Strength, and keep it as the default even on Softcore.',
      sources: [summoner(), guide(295), normal(3345), d2data()],
    },
    {
      stat: 'Energy',
      why: 'Energy is not needed, and MrLlamaSC says Energy does not matter much because mana comes from Spirit, Lore and the mercenary Insight. Base 25 plus gear covers everything, so this plan puts no points into Energy.',
      sources: [normal(3345), nightmare(hms(1, 48, 31)), summoner(), d2data()],
    },
  ],
  early: [
    {
      id: 'early-vitality-start',
      fromLevel: 2,
      toLevel: 5,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      description:
        'Levels 2-5: put all five points into Vitality each level for 2 life per point while skeletons and the starting wand do the work.',
      derived: true,
      sources: [guide(295), summoner(), d2data()],
    },
    {
      id: 'early-strength-belt',
      fromLevel: 6,
      toLevel: 7,
      allocation: { strength: 5, dexterity: 0, vitality: 0, energy: 0 },
      description:
        'Levels 6-7: put all five points into Strength each level for 25 total Strength to wear early armor and a belt. Strength does not raise skeleton damage.',
      derived: true,
      sources: [guide(277), normal(1410), normal(1774), hcNormal(2416)],
    },
    {
      id: 'early-vitality-mid',
      fromLevel: 8,
      toLevel: 24,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      description:
        'Levels 8-24: put all five points into Vitality each level for 2 life per point while you wait for the next gear Strength targets.',
      derived: true,
      sources: [summoner(), d2data()],
    },
    {
      id: 'early-vitality-level25',
      fromLevel: 25,
      toLevel: 25,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      description:
        'Level 25: put all five level-up points into Vitality for 2 life per point.',
      sources: [summoner(), d2data()],
    },
    {
      id: 'early-lam-esen-vitality',
      fromLevel: 25,
      toLevel: 25,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      description:
        "Lam Esen's Tome in Act 3 Normal gives 5 stat points (game quest reward). Put them into Vitality; they carry into the level 75 respec.",
      derived: true,
      sources: [lam(), normal(hms(2, 7, 5))],
    },
    {
      id: 'early-strength-gear-one',
      fromLevel: 26,
      toLevel: 27,
      allocation: { strength: 5, dexterity: 0, vitality: 0, energy: 0 },
      description:
        "Levels 26-27: put all five points into Strength each level, working toward 47 Strength for a Kite Shield and Ancient's Pledge. Strength only unlocks gear.",
      derived: true,
      sources: [guide(277), normal(3242), d2data()],
    },
    {
      id: 'early-strength-vitality-split',
      fromLevel: 28,
      toLevel: 28,
      allocation: { strength: 3, dexterity: 0, vitality: 2, energy: 0 },
      description:
        'Level 28: put three points into Strength and two into Vitality, reaching 38 Strength and enough for a Large Shield base if you need one early.',
      derived: true,
      sources: [guide(277), d2data()],
    },
    {
      id: 'early-strength-gear-two',
      fromLevel: 29,
      toLevel: 29,
      allocation: { strength: 5, dexterity: 0, vitality: 0, energy: 0 },
      description:
        'Level 29: put all five points into Strength for 43 total Strength, enough for a Crystal Sword Spirit base.',
      derived: true,
      sources: [guide(277), d2data()],
    },
    {
      id: 'early-strength-gear-three',
      fromLevel: 30,
      toLevel: 30,
      allocation: { strength: 4, dexterity: 0, vitality: 1, energy: 0 },
      description:
        "Level 30: put four points into Strength and one into Vitality for 47 total Strength, enough for a Kite Shield base for Ancient's Pledge. Strength does not raise summon damage.",
      derived: true,
      sources: [guide(277), normal(3242), d2data()],
    },
    {
      id: 'early-vitality-late',
      fromLevel: 31,
      toLevel: 49,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      description:
        'Levels 31-49: put all five points into Vitality each level for 2 life per point. Move points from Vitality only when a gear base needs Strength.',
      sources: [summoner(), d2data()],
    },
    {
      id: 'early-strength-gear-four',
      fromLevel: 50,
      toLevel: 51,
      allocation: { strength: 5, dexterity: 0, vitality: 0, energy: 0 },
      description:
        'Levels 50-51: put all five points into Strength each level, building toward 58 Strength for Homunculus.',
      derived: true,
      sources: [guide(277), normal(hms(2, 24, 48)), d2data()],
    },
    {
      id: 'early-strength-vitality-split-two',
      fromLevel: 52,
      toLevel: 52,
      allocation: { strength: 1, dexterity: 0, vitality: 4, energy: 0 },
      description:
        'Level 52: put one point into Strength and four into Vitality for 58 Strength, enough for Homunculus (Heirophant Trophy 58 Strength).',
      derived: true,
      sources: [normal(hms(2, 24, 48)), d2data()],
    },
    {
      id: 'early-vitality-end',
      fromLevel: 53,
      toLevel: 74,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      description:
        "Levels 53-74: put all five points into Vitality each level for 2 life per point. At level 74 you have 370 points spent, including the 5 Normal Lam Esen points, before the level 75 respec.",
      sources: [summoner(), d2data()],
    },
  ],
  respecLevel: 75,
  respecAllocation: { strength: 141, dexterity: 0, vitality: 234, energy: 0 },
  respecNote:
    "The level 75 respec gives 375 stat points to reallocate: 370 level-up points plus 5 from Normal Lam Esen's Tome. The default target is 141 Strength for 156 total to wear a Spirit Monarch, 0 Dexterity, 234 Vitality for 249 total and 0 Energy. If you stay on a necromancer head such as Homunculus (58 Strength), put only 43 points into Strength (58 total) and the other 98 into Vitality for 332 Vitality points (347 total). Softcore has no block target, so Dexterity stays at base 25.",
  respecSources: [
    summoner(),
    leveling(),
    guide(277),
    guide(295),
    normal(3345),
    normal(hms(2, 7, 5)),
    lam(),
    d2data(),
  ],
  late: [
    {
      id: 'late-vitality',
      fromLevel: 75,
      toLevel: 75,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      description:
        'Levels 76-99: put all five points into Vitality each level for 2 life per point. Nightmare and Hell Lam Esen Tome adds 10 more stat points later and they go into Vitality too. Move points only if a gear base needs more Strength.',
      sources: [summoner(), guide(295), d2data()],
    },
  ],
  requirementReminder: [
    'Necromancer base stats: 15 Strength, 25 Dexterity, 15 Vitality and 25 Energy.',
    'Planned points are added on top of those base stats.',
    "Lam Esen's Tome in Act 3 Normal gives 5 stat points (game quest reward) and is counted at level 25. Nightmare and Hell copies give 5 each later, put them into Vitality.",
    'Strength and Dexterity do not increase skeleton, mercenary or Corpse Explosion damage; they only unlock gear, and Dexterity also raises block chance if you use a block shield.',
    'Softcore has no block target, so Dexterity stays at base 25 for the Spirit sword and shield path; a Long Sword Spirit needs 39 Dexterity and a Phase Blade 136.',
    'Level 6-7 reaches 25 Strength for a belt; levels 26-30 reach 47 Strength for a Kite Shield; levels 50-52 reach 58 Strength for Homunculus; the level 75 respec reaches 156 Strength for a Spirit Monarch.',
    'Wand and head bases: any wand 0 Strength; Preserved Head 12 Strength and level 3, Zombie Head 14 and level 6, Unraveller Head 18 and level 12, Gargoyle Head 20 and level 15, Demon Head 25 and level 18.',
    'Exceptional and elite heads: Heirophant Trophy 58 Strength and level 40 (Homunculus), Minion Skull 77 Strength and level 44, Overseer Skull 91 Strength and level 49, Cantor Trophy 50 Strength and level 36, Succubus Skull 95 Strength and level 60 (Boneflame), Bloodlord Skull 106 Strength and level 65 (Darkforge Spawn).',
    'Sword bases: Crystal Sword 43 Strength, Broad Sword 48 Strength, Long Sword 55 Strength and 39 Dexterity, Phase Blade 25 Strength and 136 Dexterity at level 54.',
    'Shield bases: Large Shield 34 Strength, Kite Shield 47 Strength, Gothic Shield 60 Strength, Dragon Shield 91 Strength and level 25, Scutum 71 Strength and level 25, Monarch 156 Strength and level 54.',
    '2-socket body armor: Quilted 12 Strength, Leather 15, Hard Leather 20, Studded 27, Ring Mail 36; 3-socket: Breast Plate 30, Ring Mail 36, Light Plate 41, Mage Plate 55 and level 25; 4-socket: Dusk Shroud 77 and level 49, Archon Plate 103 and level 63.',
    'Helm bases: Cap 0 Strength, Skull Cap 15, War Hat 20 and level 22, Mask 23, Bone Helm 25, Helm 26, Crown 55, Shako 50 and level 43, Death Mask 55 and level 25, Demonhead 102 and level 55, Bone Visage 106 and level 63, Tiara 0 and level 52, Diadem 0 and level 64.',
    'Gloves, belts and boots: Heavy Gloves 0 Strength, Light Gauntlets 45 (Magefist), Heavy Bracers 58 and level 25 (Trang-Oul\'s Claws), Chain Gloves 25, Heavy Gloves 0; Belt 25, Heavy Belt 45, Demonhide Sash 20 and level 24, Spiderweb Sash 50 and level 46; Heavy Boots 18, Chain Boots 30, Mesh Boots 65 and level 25, Battle Boots 95 and level 25, Scarabshell Boots 91 and level 49, Boneweave Boots 118 and level 54.',
    'Polearm bases for the mercenary: Scythe 41 Strength and 41 Dexterity, Battle Scythe 82/82 and level 25, Bill 95 Strength and level 25, Partizan 113 Strength and 67 Dexterity and level 23, Thresher 152 Strength and 118 Dexterity and level 53, Giant Thresher 188 Strength and 140 Dexterity and level 66.',
    'Energy gets no points after the respec. Base 25 plus Spirit, Lore and Insight covers mana.',
    "Nightmare and Hell Lam Esen's Tome add 10 more stat points (5 per difficulty); put them into Vitality.",
  ],
}
