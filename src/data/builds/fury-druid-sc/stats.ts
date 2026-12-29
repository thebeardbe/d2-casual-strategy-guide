import type { StatAllocation, StatPlan, StatRule, SourceRef } from '../types'
import { SOURCE, src, ts } from './sources'

const leveling = (): SourceRef => src(SOURCE.maxrollLeveling)
const endgame = (): SourceRef => src(SOURCE.maxrollFury)
const d2data = (): SourceRef => src(SOURCE.d2data)
const guide = (minutes: number, seconds: number): SourceRef =>
  src(SOURCE.furyGuide, ts(minutes, seconds))
const normal = (minutes: number, seconds: number): SourceRef =>
  src(SOURCE.scNormal, ts(minutes, seconds))
const nightmare = (minutes: number, seconds: number): SourceRef =>
  src(SOURCE.scNightmare, ts(minutes, seconds))
const hell = (minutes: number, seconds: number): SourceRef =>
  src(SOURCE.scHell, ts(minutes, seconds))
const rotwNormal = (minutes: number, seconds: number): SourceRef =>
  src(SOURCE.rotwNormal, ts(minutes, seconds))
const rotwHell = (minutes: number, seconds: number): SourceRef =>
  src(SOURCE.rotwHell, ts(minutes, seconds))

const strength5: StatAllocation = { strength: 5, dexterity: 0, vitality: 0, energy: 0 }
const dexterity5: StatAllocation = { strength: 0, dexterity: 5, vitality: 0, energy: 0 }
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
      why: 'Strength unlocks gear and adds physical damage to Fury. The levelling plan stops at 125 for gear, with 200 to 300 Strength as an optional endgame damage push.',
      sources: [guide(6, 33), endgame(), rotwHell(0, 26), d2data()],
    },
    {
      stat: 'Dexterity',
      why: 'Dexterity unlocks weapons and adds attack rating, so a little helps early. Stop around 45 for gear like a Battle Sword or Bearded Axe; a Phase Blade needs 136.',
      sources: [hell(1, 2), normal(6, 15), nightmare(17, 19), d2data()],
    },
    {
      stat: 'Vitality',
      why: 'Everything spare goes into Vitality, the main life stat at 2 life per point. Lycanthropy and Oak Sage multiply that life pool.',
      sources: [guide(6, 41), rotwNormal(31, 29), endgame(), d2data()],
    },
    {
      stat: 'Energy',
      why: 'Put nothing in Energy. Base 20 is enough and mana gear or potions cover the rest.',
      sources: [guide(6, 47), rotwHell(0, 26), d2data()],
    },
  ],
  early: [
    rule('early-strength-open', 2, 4, strength5, 'Levels 2 to 4: put all five points into Strength, building toward 35 Strength for a Large Axe.', [rotwNormal(18, 27), rotwNormal(18, 56)], true),
    rule('early-dex-five', 5, 5, dexterity5, 'Level 5: put all five points into Dexterity for 25 total and a little attack rating.', [normal(6, 15), hell(1, 2)], true),
    rule('early-strength-axe', 6, 6, strength5, 'Level 6: put all five points into Strength for 35 total, enough for a Large Axe.', [rotwNormal(18, 27), rotwNormal(18, 56)], true),
    rule('early-vitality-1', 7, 11, vitality5, 'Levels 7 to 11: put all five points into Vitality each level for life.', [guide(6, 41), rotwNormal(31, 29)], true),
    rule('early-strength-2', 12, 12, strength5, 'Level 12: put all five points into Strength toward the next axe base.', [normal(6, 15)], true),
    rule('early-vitality-2', 13, 16, vitality5, 'Levels 13 to 16: put all five points into Vitality each level for life.', [guide(6, 41)], true),
    rule('early-strength-3', 17, 17, strength5, 'Level 17: put all five points into Strength toward a Maul base.', [d2data()], true),
    rule('early-vitality-3', 18, 19, vitality5, 'Levels 18 to 19: put all five points into Vitality each level for life.', [guide(6, 41)], true),
    rule('early-strength-4', 20, 20, strength5, 'Level 20: put all five points into Strength.', [d2data()], true),
    rule('early-vitality-4', 21, 21, vitality5, 'Level 21: put all five points into Vitality.', [guide(6, 41)], true),
    rule('early-strength-5', 22, 22, strength5, 'Level 22: put all five points into Strength.', [d2data()], true),
    rule('early-vitality-5', 23, 23, vitality5, 'Level 23: put all five points into Vitality.', [guide(6, 41)], true),
    rule('early-strength-6', 24, 24, strength5, 'Level 24: put all five points into Strength for 60 total.', [d2data()], true),
    rule('early-vitality-6', 25, 25, vitality5, 'Level 25: put all five points into Vitality for 95 total before the Tome.', [guide(6, 41)], true),
    rule(
      'early-lam-esen-vitality',
      25,
      25,
      vitality5,
      "Lam Esen's Tome in Act 3 Normal gives 5 stat points (game quest reward). Put them into Vitality with your other points.",
      [leveling(), rotwHell(0, 26)],
      true,
    ),
    rule('early-strength-7', 26, 26, strength5, 'Level 26: put all five points into Strength for 65 total, enough for Jalal\'s Mane or a Totemic Mask.', [d2data()], true),
    rule('early-vitality-7', 27, 27, vitality5, 'Level 27: put all five points into Vitality.', [guide(6, 41)], true),
    rule('early-strength-8', 28, 28, strength5, 'Level 28: put all five points into Strength for 70 total, enough for a Maul base.', [d2data()], true),
    rule('early-vitality-8', 29, 29, vitality5, 'Level 29: put all five points into Vitality.', [guide(6, 41)], true),
    rule('early-strength-9', 30, 30, strength5, 'Level 30: put all five points into Strength for 75 total.', [d2data()], true),
    rule('early-dex-two', 31, 31, dexterity5, 'Level 31: put all five points into Dexterity for 30 total and more attack rating.', [hell(1, 2)], true),
    rule('early-vitality-9', 32, 32, vitality5, 'Level 32: put all five points into Vitality.', [guide(6, 41)], true),
    rule('early-strength-10', 33, 33, strength5, 'Level 33: put all five points into Strength for 80 total.', [d2data()], true),
    rule('early-vitality-10', 34, 34, vitality5, 'Level 34: put all five points into Vitality.', [guide(6, 41)], true),
    rule('early-strength-11', 35, 35, strength5, 'Level 35: put all five points into Strength for 85 total.', [d2data()], true),
    rule('early-vitality-11', 36, 36, vitality5, 'Level 36: put all five points into Vitality.', [guide(6, 41)], true),
    rule('early-strength-12', 37, 37, strength5, 'Level 37: put all five points into Strength for 90 total.', [d2data()], true),
    rule('early-dex-three', 38, 38, dexterity5, 'Level 38: put all five points into Dexterity for 35 total, close to the 43 a Battle Sword wants.', [d2data()], true),
    rule('early-strength-13', 39, 39, strength5, 'Level 39: put all five points into Strength for 95 total.', [d2data()], true),
    rule('early-dex-four', 40, 40, dexterity5, 'Level 40: put all five points into Dexterity for 40 total, toward the 43 a Battle Sword wants.', [d2data()], true),
    rule('early-vitality-12', 41, 41, vitality5, 'Level 41: put all five points into Vitality.', [guide(6, 41)], true),
    rule('early-strength-14', 42, 42, strength5, 'Level 42: put all five points into Strength for 100 total.', [d2data()], true),
    rule('early-dex-final', 43, 43, dexterity5, 'Level 43: put all five points into Dexterity for 45 total, enough for a Bearded Axe and Headstriker.', [d2data()], true),
    rule('early-vitality-13', 44, 44, vitality5, 'Level 44: put all five points into Vitality.', [guide(6, 41)], true),
    rule('early-strength-15', 45, 45, strength5, 'Level 45: put all five points into Strength for 105 total.', [d2data()], true),
    rule('early-vitality-14', 46, 46, vitality5, 'Level 46: put all five points into Vitality.', [guide(6, 41)], true),
    rule('early-strength-16', 47, 47, strength5, 'Level 47: put all five points into Strength for 110 total.', [d2data()], true),
    rule('early-vitality-15', 48, 48, vitality5, 'Level 48: put all five points into Vitality.', [guide(6, 41)], true),
    rule('early-strength-17', 49, 49, strength5, 'Level 49: put all five points into Strength for 115 total.', [d2data()], true),
    rule('early-vitality-16', 50, 50, vitality5, 'Level 50: put all five points into Vitality.', [guide(6, 41)], true),
    rule('early-strength-18', 51, 51, strength5, 'Level 51: put all five points into Strength for 120 total.', [d2data()], true),
    rule('early-vitality-17', 52, 52, vitality5, 'Level 52: put all five points into Vitality.', [guide(6, 41)], true),
    rule('early-strength-19', 53, 53, strength5, 'Level 53: put all five points into Strength for 125 total, enough for Gore Rider and high gear bases.', [d2data()], true),
    rule('early-vitality-close', 54, 74, vitality5, 'Levels 54 to 74: put all five points into Vitality each level. Move points out only if a new gear base needs Strength or Dexterity.', [guide(6, 41), rotwHell(0, 26), endgame()], true),
  ],
  respecLevel: 75,
  respecAllocation: { strength: 110, dexterity: 25, vitality: 240, energy: 0 },
  respecNote:
    "No respec is needed on the default path. If you use Akara's free respec at 75, the 375 points are 370 level-up points plus 5 from Normal Lam Esen's Tome: 110 Strength for 125 total, 25 Dexterity for 45 total, 240 Vitality for 265 total and 0 Energy. That matches the level pages exactly. Nightmare and Hell Lam Esen's Tome adds 10 more Endgame points for Vitality. For a Feral Axe at 196 Strength or Colossus Blade at 189 Strength, push Strength late or respec; the Maxroll Standard and Magic Find variants instead put 200 to 300 stat points into Strength for Fury damage.",
  respecSources: [endgame(), guide(6, 33), rotwHell(0, 26), d2data()],
  late: [
    rule(
      'late-vitality',
      75,
      75,
      vitality5,
      'Levels 75 and beyond: put all five points into Vitality each level. Move points out only for a heavier gear base such as 189 Strength for a Colossus Blade or 196 Strength for a Feral Axe.',
      [endgame(), guide(6, 33), rotwHell(0, 26), d2data()],
    ),
  ],
  requirementReminder: [
    'Druid base stats: 15 Strength, 20 Dexterity, 25 Vitality and 20 Energy.',
    'Planned points are added on top of those base stats.',
    "Lam Esen's Tome in Act 3 Normal gives 5 stat points (game quest reward). Put them into Vitality; they are counted from level 25. Nightmare and Hell Lam Esen's Tome adds 10 Endgame points for Vitality.",
    'Strength and Dexterity unlock gear; Strength also adds physical damage to Fury, and Dexterity adds attack rating. Vitality is the main life stat at 2 life per point.',
    'The level 75 plan has 375 points: 110 Strength, 25 Dexterity, 240 Vitality and 0 Energy for 125 / 45 / 265 / 20 with base stats.',
    'Strength gear ladder: 35 Large Axe, 50 Goblin Toe, 65 Jalal\'s Mane, 69 Maul, 92 Headstriker or Bearded Axe, 99 Steeldriver, 115 Guillaume\'s Face, 125 Gore Rider, 156 Stormshield, 189 Colossus Blade, 196 Feral Axe.',
    'Dexterity gear ladder: 43 Battle Sword, 45 general target, 103 Cryptic Axe, 110 Colossus Blade, 118 Thresher, 136 Phase Blade.',
    'Two-handed axe bases: Large Axe 35 Strength, Battle Axe 54, Giant Axe 70, Great Axe 63 Strength and 39 Dexterity, Bearded Axe 92 Strength and level 25, Tabar 101, Gothic Axe 115 / 79, Ancient Axe 125, Decapitator 189 / 33, Feral Axe 196 Strength and level 42.',
    'Maul bases: Maul 69 Strength, Great Maul 99, War Club 124, Ogre Maul 225, Thunder Maul 253.',
    'Polearm bases: Voulge 50 Strength, Scythe 41 / 41, Halberd 75 / 47, Bill 95 Strength and level 25, Partizan 113 / 67, Thresher 152 / 118, Cryptic Axe 165 / 103, Ogre Axe 195 / 75, Colossus Voulge 210 / 55.',
    'Staff bases: Quarterstaff 25 Strength and level 23, Stalagmite 63 / 35 and level 49, Archon Staff 34 Strength and level 66.',
    'Pelt bases: Wolf Head 16 Strength, Hawk Helm 20, Antlers 24, Falcon Mask 28, Spirit Mask 30, Hunter\'s Guise 56, Totemic Mask 65, Blood Spirit 86, Earth Spirit 104, Destroyer Helm 151.',
    'Body armor bases: 2-socket Quilted 12, Leather 15, Hard Leather 20, Studded 27 and Ring Mail 36 Strength; 3-socket Breast Plate 30, Ring Mail 36, Light Plate 41 and Mage Plate 55 Strength and level 25; 4-socket Dusk Shroud 77 Strength and level 49, Archon Plate 103 and level 63.',
    'Helm bases: Cap 0 Strength, Skull Cap 15, War Hat 20 and level 22, Mask 23, Bone Helm 25, Helm 26, Crown 55, Great Helm 63, Winged Helm 115 and level 25, Shako 50 and level 43, Grim Helm 58 and level 25.',
    'Other gear bases: Bramble Mitts 50 Strength and level 42, Vampirebone Gloves 50 / 47, Demonhide Sash 20 / 24, Mithril Coil 106 Strength and level 56, War Belt 110 / 25, War Boots 125 / 25, Battle Boots 95 / 25, Scarabshell Boots 91 / 49, Light Plated Boots 50, Greaves 70.',
    'Maxroll\'s Standard and Magic Find variants put 200 to 300 stat points into Strength to increase Fury damage. The Starter and Ubers variants, plus the MrLlamaSC runs, stop at gear requirements and put the rest into Vitality.',
    'Move points from Vitality only when a gear base needs more Strength or Dexterity, then re-check every requirement after a gear change.',
  ],
}
