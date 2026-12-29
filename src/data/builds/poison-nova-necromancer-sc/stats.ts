import type { StatPlan } from '../types'
import { SOURCE, src, ms, hms } from './sources'

const guide = (at: number) => src(SOURCE.mlGuide, at)
const normal = (at: number) => src(SOURCE.mlNormal, at)
const nightmare = (at: number) => src(SOURCE.mlNm, at)
const hell = (at: number) => src(SOURCE.mlHell, at)
const leveling = () => src(SOURCE.mrLeveling)
const poison = () => src(SOURCE.mrPoison)
const lam = () => src(SOURCE.purediabloLam)
const d2data = () => src(SOURCE.d2data)

export const STAT_PLAN: StatPlan = {
  statRationale: [
    {
      stat: 'Strength',
      why: 'Strength only unlocks gear and never raises poison damage or Corpse Explosion. Stop at 47 for a Kite Shield and Crystal Sword, 58 for Homunculus, Trang-Oul\'s Claws or Lidless Wall, or 156 only for a Spirit Monarch or Stormshield.',
      sources: [guide(ms(5, 4)), hell(hms(2, 35, 50)), hell(ms(0, 55)), poison(), leveling(), d2data()],
    },
    {
      stat: 'Dexterity',
      why: 'Dexterity unlocks gear only in Softcore and there is no block target. Base 25 covers every wand and head, Crystal and Broad Sword, and Kite Shield, so leave Dexterity at 0 spent points; add 39 only for a Long Sword.',
      sources: [guide(ms(5, 40)), normal(ms(20, 17)), nightmare(ms(1, 29)), poison(), d2data()],
    },
    {
      stat: 'Vitality',
      why: 'Vitality gives 2 life per point and is your main defense on a Necromancer who gains only 1.5 life per level. Put every spare point here after gear Strength, because Strength and Dexterity do not scale Poison Nova or Corpse Explosion.',
      sources: [normal(ms(2, 2)), normal(hms(1, 10, 54)), poison(), guide(ms(5, 4)), d2data()],
    },
    {
      stat: 'Energy',
      why: 'Energy gets no points after the respec because Spirit, Lore and an Insight mercenary cover mana. The 2021 guide allows early Energy only if you respec it away, and the playthrough takes none.',
      sources: [guide(ms(5, 17)), nightmare(ms(1, 40)), nightmare(ms(4, 56)), poison(), d2data()],
    },
  ],
  early: [
    {
      id: 'early-vitality-start',
      fromLevel: 2,
      toLevel: 11,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      description:
        'Levels 2-11: put all five points into Vitality each level for 2 life per point while Poison Dagger carries single targets.',
      derived: true,
      sources: [guide(ms(5, 4)), poison(), normal(ms(2, 2)), d2data()],
    },
    {
      id: 'early-strength-belt',
      fromLevel: 12,
      toLevel: 13,
      allocation: { strength: 5, dexterity: 0, vitality: 0, energy: 0 },
      description:
        'Levels 12-13: put all five points into Strength each level for 25 total Strength to wear a belt. Strength only unlocks gear and adds no poison damage.',
      derived: true,
      sources: [normal(hms(1, 9, 11)), normal(hms(1, 15, 59)), d2data()],
    },
    {
      id: 'early-vitality-act2',
      fromLevel: 14,
      toLevel: 23,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      description:
        'Levels 14-23: put all five points into Vitality each level for life while Poison Explosion clears packs.',
      derived: true,
      sources: [poison(), d2data()],
    },
    {
      id: 'early-strength-gear-one',
      fromLevel: 24,
      toLevel: 27,
      allocation: { strength: 5, dexterity: 0, vitality: 0, energy: 0 },
      description:
        'Levels 24-27: put all five points into Strength each level for 45 total Strength, building toward the 47 Strength Kite Shield and Crystal Sword targets.',
      derived: true,
      sources: [normal(hms(4, 14, 22)), guide(ms(5, 4)), d2data()],
    },
    {
      id: 'early-lam-esen-vitality',
      fromLevel: 25,
      toLevel: 25,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      description:
        "Lam Esen's Tome in Act 3 Normal gives 5 stat points (game quest reward). Put them into Vitality; they show from level 25 and carry into the level 31 respec.",
      derived: true,
      sources: [lam()],
    },
    {
      id: 'early-strength-vitality-split',
      fromLevel: 28,
      toLevel: 28,
      allocation: { strength: 2, dexterity: 0, vitality: 3, energy: 0 },
      description:
        'Level 28: put two points into Strength and three into Vitality for 47 total Strength, enough for a Kite Shield and a Crystal Sword Spirit base.',
      derived: true,
      sources: [nightmare(ms(1, 12)), normal(hms(4, 14, 22)), d2data()],
    },
    {
      id: 'early-vitality-to-respec',
      fromLevel: 29,
      toLevel: 30,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      description:
        'Levels 29-30: put all five points into Vitality each level while Strength holds at 47 for the Kite Shield and Spirit sword base.',
      derived: true,
      sources: [poison(), d2data()],
    },
  ],
  respecLevel: 31,
  respecAllocation: { strength: 32, dexterity: 0, vitality: 123, energy: 0 },
  respecNote:
    "The level 31 respec gives 155 stat points to reallocate: 150 level-up points plus the 5 from Normal Lam Esen's Tome. Put 32 into Strength for 47 total, leave Dexterity at 0 so character Dexterity stays at base 25, and put 123 into Vitality for 138 total. This keeps 47 Strength for a Kite Shield and Crystal Sword Spirit and puts every other point into Vitality.",
  respecSources: [
    nightmare(ms(1, 12)),
    normal(hms(4, 14, 22)),
    guide(ms(5, 4)),
    lam(),
    d2data(),
  ],
  late: [
    {
      id: 'late-vitality-to-gear',
      fromLevel: 31,
      toLevel: 52,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      description:
        'Levels 31-52: put all five points into Vitality each level. Strength stays at 47 for the Kite Shield and Crystal Sword; only move points out of Vitality when a gear base needs more.',
      derived: true,
      sources: [poison(), nightmare(ms(1, 12)), d2data()],
    },
    {
      id: 'late-strength-gear',
      fromLevel: 53,
      toLevel: 54,
      allocation: { strength: 5, dexterity: 0, vitality: 0, energy: 0 },
      description:
        'Levels 53-54: put all five points into Strength each level for 57 total Strength, working toward 58 for Trang-Oul\'s Claws, Lidless Wall and Homunculus.',
      derived: true,
      sources: [guide(ms(8, 44)), d2data()],
    },
    {
      id: 'late-strength-vitality-split',
      fromLevel: 55,
      toLevel: 55,
      allocation: { strength: 1, dexterity: 0, vitality: 4, energy: 0 },
      description:
        'Level 55: put one point into Strength and four into Vitality for 58 total Strength, enough for Trang-Oul\'s Claws, Lidless Wall and Homunculus.',
      derived: true,
      sources: [guide(ms(8, 44)), guide(ms(14, 41)), d2data()],
    },
    {
      id: 'late-vitality-end',
      fromLevel: 56,
      toLevel: 75,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      description:
        'Levels 56-75: put all five points into Vitality each level. At level 75 you have 375 points spent: 43 Strength and 332 Vitality, with 58 Strength, 25 Dexterity, 347 Vitality and 25 Energy after base stats.',
      derived: true,
      sources: [poison(), guide(ms(5, 4)), d2data()],
    },
  ],
  requirementReminder: [
    'Necromancer base stats: 15 Strength, 25 Dexterity, 15 Vitality and 25 Energy.',
    'Planned points are added on top of those base stats.',
    "Lam Esen's Tome in Act 3 Normal gives 5 stat points (game quest reward). Put them into Vitality; they are counted from level 25 and carried into the level 31 respec. Nightmare and Hell Lam Esen's Tome give 5 more each, for 10 endgame points into Vitality.",
    'Strength and Dexterity do not raise Poison Nova, Poison Explosion, Poison Dagger or Corpse Explosion damage. Strength only unlocks gear; Dexterity only unlocks gear on Softcore because there is no block target.',
    'Strength targets: 25 for a belt at level 13, 47 for a Kite Shield and Crystal Sword at level 28, 58 for Trang-Oul\'s Claws, Lidless Wall and Homunculus at level 55, and 156 only for a Spirit Monarch or Stormshield with 98 more points moved from Vitality.',
    'Dexterity stays at base 25 with 0 spent points. A Long Sword needs 39 Dexterity and a Fanged Knife for Plague needs 86 Dexterity; a Flail needs 35 Dexterity.',
    'Wand bases: any wand needs 0 Strength; Burnt Wand 25 Strength and level 19; Unearthed Wand (Death\'s Web) 25 Strength and level 64; Bone Wand (White) 0 Strength and level 0.',
    'Necromancer head bases: Preserved Head 12 Strength and level 3, Zombie Head 14 and level 6, Unraveller Head 18 and level 12, Gargoyle Head 20 and level 15, Demon Head 25 and level 18, Cantor Trophy (Trang-Oul\'s Wing) 50 and level 36, Heirophant Trophy (Homunculus) 58 and level 40, Succubus Skull (Boneflame) 95 and level 60, Bloodlord Skull (Darkforce Spawn) 106 and level 65. All heads cap at 2 sockets.',
    'Sword bases for Spirit or Plague: Crystal Sword 43 Strength, Broad Sword 48 Strength, Long Sword 55 Strength and 39 Dexterity, Fanged Knife 42 Strength and 86 Dexterity at level 62. Spirit requires level 25, Call to Arms level 57, Heart of the Oak level 55 and Plague level 67.',
    'Shield bases: Large Shield 34 Strength, Kite Shield 47, Round Shield 53 Strength and level 25, Grim Shield 58 Strength and level 25, Gothic Shield 60, Dragon Shield 91 Strength and level 25, Monarch 156 Strength and level 54. Ancient\'s Pledge needs level 21, Rhyme level 29, Spirit level 25 and Splendor level 37.',
    'Body armor bases: Quilted 12 Strength, Leather 15, Hard Leather 20, Studded 27, Breast Plate 30, Ring Mail 36, Light Plate 41, Serpentskin Armor 43 Strength and level 24, Demonhide Armor 50 and level 25, Mage Plate 55 and level 25, Dusk Shroud 77 and level 49, Mesh Armor 92, Russet Armor 97 and level 25, Ancient Armor 100, Archon Plate 103 and level 63, Wire Fleece 111 and level 53, Templar Coat 118 and level 25, Chaos Armor 140 and level 25.',
    'Helm bases: Cap 0 Strength, Skull Cap 15, War Hat 20 and level 22, Mask 23, War Hat 20, Helm 26, Sallet 43 and level 25, Shako 50 and level 43, Death Mask 55 and level 25, Crown 55, Grim Helm 58 and level 25, Casque 59 and level 25, Demonhead 102 and level 55, Bone Visage 106 and level 63, Winged Helm 115 and level 25, Corona 174 and level 66, Spired Helm 192 and level 59.',
    'Gloves, belts and boots: Leather 0 Strength, Chain Gloves 25, Light Gauntlets 45 (Magefist), Gauntlets 60 (Frostburn), Heavy Bracers 58 and level 25 (Trang-Oul\'s Claws); Sash 0, Light Belt 0, Belt 25, Heavy Belt 45, Demonhide Sash 20 and level 24, Spiderweb Sash 50 and level 46, Mithril Coil 106 and level 56, War Belt 110 and level 25, Troll Belt 151 and level 62; Heavy Boots 18, Demonhide Boots 20 and level 24, Sharkskin Boots 47 and level 25, Mesh Boots 65 and level 25, Scarabshell Boots 91 and level 49, Battle Boots 95 and level 25.',
    'Polearm bases for the mercenary: Scythe 41 Strength and 41 Dexterity, Battle Scythe 82/82 and level 25, Bill 95 Strength and level 25, Partizan 113 Strength and 67 Dexterity and level 23, Thresher 152 Strength and 118 Dexterity and level 53, Colossus Voulge 210 Strength and 55 Dexterity and level 48, Cryptic Axe 165 Strength and 103 Dexterity and level 59.',
    'Energy gets no points after the respec. Base 25 plus Spirit, Lore and Insight covers mana.',
    "Nightmare and Hell Lam Esen's Tome add 10 more stat points (5 per difficulty); put them into Vitality.",
  ],
}
