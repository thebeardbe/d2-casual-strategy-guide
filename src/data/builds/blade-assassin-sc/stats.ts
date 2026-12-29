import type { StatPlan } from '../types'
import { SOURCE, src } from './sources'
import { EARLY_STAT_RULES, LATE_STAT_RULES } from './statRules'

const maxroll = () => src(SOURCE.maxrollBlade)
const leveling = () => src(SOURCE.maxrollLeveling)
const normal = (at: number) => src(SOURCE.scNormal, at)
const nightmare = (at: number) => src(SOURCE.scNightmare, at)
const hell1 = (at: number) => src(SOURCE.scHell1, at)
const hell2 = (at: number) => src(SOURCE.scHell2, at)
const rotwNormal = (at: number) => src(SOURCE.rotwNormal, at)
const rotwNightmare = (at: number) => src(SOURCE.rotwNightmare, at)
const d2data = () => src(SOURCE.d2data)

export const STAT_PLAN: StatPlan = {
  statRationale: [
    {
      stat: 'Strength',
      why: "Strength mostly unlocks gear; on a claw it adds a little weapon damage because claws carry 0.75% enhanced damage per point of Strength. The level 75 plan has 82 points for 102 total Strength, enough for a 3-row belt at 25, Sigon's Sabot at 70, Battle Boots at 95 and a Twin Axe at 85, and more only for a Monarch at 156 or Scissors Suwayyah at 118/118.",
      sources: [maxroll(), normal(122), normal(501), rotwNormal(9771), d2data()],
    },
    {
      stat: 'Dexterity',
      why: 'Dexterity unlocks claws and raises attack rating because the Assassin has a ToHitFactor of 15; it also adds 0.75% enhanced damage per point on claws and gives no softcore block target. Claws need equal Strength and Dexterity, and the level 75 plan has 39 points for 59 total Dexterity, enough for Quhab 57/57, a Long Sword at 39 and a Flail at 35.',
      sources: [maxroll(), normal(233), nightmare(4891), rotwNormal(9771), d2data()],
    },
    {
      stat: 'Vitality',
      why: 'Vitality gives 3 life per point and is the default dump for every spare point because the build has no block target and fights in close range. The level 75 plan allocates 254 points to Vitality, including the 5 Normal Lam Esen points, for 274 total Vitality before gear and 284 after the Nightmare and Hell Lam Esen points.',
      sources: [maxroll(), normal(233), rotwNormal(165), d2data()],
    },
    {
      stat: 'Energy',
      why: 'Base 25 Energy is enough; the blade skills cost 7 to 8 mana early, a 3-row belt and mana potions cover the early game, and Insight on the mercenary ends mana problems later. No source puts points into Energy, so the plan allocates 0.',
      sources: [normal(252), normal(2002), nightmare(55), nightmare(3990), d2data()],
    },
  ],
  early: EARLY_STAT_RULES,
  respecLevel: 75,
  respecAllocation: { strength: 82, dexterity: 39, vitality: 254, energy: 0 },
  respecNote:
    "No respec is needed for the blade route, but the optional level 75 respec gives 375 stat points to reallocate: 370 level-up points plus 5 from Normal Lam Esen's Tome. Put 82 into Strength for 102 total, 39 into Dexterity for 59 total, 0 into Energy and the remaining 254 into Vitality for 274 total before gear; the 10 Nightmare and Hell Lam Esen points add 10 more Vitality later. Strength and Dexterity only unlock gear and add a little damage or attack rating, and the plan reaches 102 Strength and 59 Dexterity; add more only for a Monarch at 156 Strength, Scissors Suwayyah at 118/118, Phase Blade at 136 Dexterity or Fanged Knife at 86 Dexterity.",
  respecSources: [
    maxroll(),
    leveling(),
    normal(233),
    normal(4918),
    rotwNormal(9771),
    rotwNightmare(2208),
    hell1(317),
    hell2(6992),
    d2data(),
  ],
  late: LATE_STAT_RULES,
  requirementReminder: [
    'Assassin base stats: 20 Strength, 20 Dexterity, 20 Vitality and 25 Energy.',
    'Planned points are added on top of those base stats; the level 75 plan totals 375 points, including the 5 Normal Lam Esen points.',
    "Lam Esen's Tome in Act 3 Normal gives 5 stat points (game quest reward) at level 25. Nightmare and Hell add 10 more stat points (5 per difficulty) on the Endgame page, put them into Vitality.",
    'Strength and Dexterity mostly unlock gear; on a claw each adds 0.75% enhanced damage per point, and Dexterity also raises attack rating. Vitality gives 3 life per point and Energy stays at base 25.',
    'Softcore has no block target; dual claws get Weapon Block without Dexterity, and Dexterity is for gear and attack rating only.',
    'Claw bases need equal Strength and Dexterity: Katar 20/20, Wrist Blade 33/33, Hatchet Hands 37/37, Cestus 42/42, Claws 46/46, Blade Talons 50/50, Quhab 57/57 level 21, Wrist Spike 66/66 level 24, Hand Scythe 73/73 level 30, Greater Claws 76/76 level 33, Greater Talons 79/79 level 37, Scissors Quhab 82/82 level 40, Suwayyah 99/99 level 44, Wrist Sword 105/105 level 46, War Fist 108/108 level 51, Battle Cestus 110/110 level 54, Feral Claws 113/113 level 58, Runic Talons 115/115 level 60 and Scissors Suwayyah 118/118 level 64.',
    'One-handed weapons on the plan: Flail 41 Strength and 35 Dexterity, Long Sword 55/39, Crystal Sword 43, Broad Sword 48, Phase Blade 25 Strength and 136 Dexterity at level 54, Twin Axe 85 Strength at level 25, Naga 121 Strength at level 25, Barbed Club 30 Strength at level 20, Battle Hammer 100 Strength at level 25, Ettin Axe 145/45 at level 52, Berserker Axe 138/59 at level 64, Scourge 125/77 at level 57 and Fanged Knife 42/86 at level 62.',
    'Shield bases: Small Shield 22, Bone Shield 25, Large Shield 34 (5% movement penalty), Kite Shield 47, Grim Shield 58/level 25, Monarch 156/level 54; Kite Shield has no movement penalty and Monarch has 22% block.',
    '2-socket body armor: Quilted 12, Leather 15, Hard Leather 20, Studded Leather 27, Ring Mail 36; 3-socket: Breast Plate 30, Ring Mail 36, Light Plate 41, Mage Plate 55 at level 25; 4-socket: Dusk Shroud 77 at level 49, Archon Plate 103 at level 63.',
    'Helm bases: Cap 0, Skull Cap 15, Mask 23, Bone Helm 25, Helm 26, Full Helm 41, Crown 55, Great Helm 63, Winged Helm 115 at level 25, Shako 50 at level 43, Circlet 0 at level 16, Coronet 0 at level 39, Tiara 0 at level 52, Diadem 0 at level 64.',
    'Gloves, belts and boots: Heavy Gloves 0, Chain Gloves 25, Light Gauntlets 45, Gauntlets 60, Demonhide Gloves 20 at level 21, Bramble Mitts 50 at level 42, Vampirebone Gloves 50 at level 47, Ogre Gauntlets 185 at level 64; Belt 25, Sash 0, Demonhide Sash 20 at level 24, Plated Belt 60, Mesh Belt 58 at level 25, Mithril Coil 106 at level 56, Spiderweb Sash 50 at level 46; Heavy Boots 18, Chain Boots 30, Greaves 70, Sharkskin Boots 47 at level 25, Battle Boots 95 at level 25, Mesh Boots 65 at level 25, War Boots 125 at level 25, Scarabshell Boots 91 at level 49, Mirrored Boots 163 at level 60.',
    'Mercenary polearms: Bill 95 Strength at level 25, Partizan 113/67 at level 23, Thresher 152/118 at level 53; Sacred Armor 232 Strength at level 66 for a mercenary Fortitude.',
    'The plan meets 25 Strength at level 4, 50 total at level 18 for Kite Shield 47, 55 at level 20, 85 at level 52, 95 at level 56 and 102 at level 60; Dexterity meets 35 total at level 17 for the Flail, 50 total at level 31 and 59 total at level 38.',
    'Energy gets no points. Base 25 plus a 3-row belt, mana potions, Wisdom or Insight covers mana; re-check every requirement after a gear change.',
  ],
}
