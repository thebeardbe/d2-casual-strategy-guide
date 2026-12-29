import type { StatPlan } from '../types'
import { SOURCE, src, ms, hms } from './sources'

const guide = (at: number) => src(SOURCE.mlGuide, at)
const normal = (at: number) => src(SOURCE.mlNormal, at)
const nightmare = (at: number) => src(SOURCE.mlNm, at)
const hell = (at: number) => src(SOURCE.mlHell, at)
const leveling = () => src(SOURCE.mrLeveling)
const bone = () => src(SOURCE.mrBone)
const lam = () => src(SOURCE.purediabloLam)
const d2data = () => src(SOURCE.d2data)

export const STAT_PLAN: StatPlan = {
  statRationale: [
    {
      stat: 'Strength',
      why: 'Strength only unlocks gear and never raises Bone Spear, Bone Spirit or Corpse Explosion damage. Stop at 47 for a Kite Shield and Crystal Sword, 58 for Homunculus or Trang-Oul\'s Claws, 103 for an Archon Plate Enigma or 156 only for a Spirit Monarch.',
      sources: [guide(ms(5, 46)), nightmare(hms(1, 28, 55)), hell(hms(2, 5, 38)), bone(), leveling(), d2data()],
    },
    {
      stat: 'Dexterity',
      why: 'Dexterity only unlocks gear in Softcore and there is no block target. Base 25 covers every wand, necromancer head, Crystal Sword and Kite Shield, so leave Dexterity at 0 spent points and add 39 only for a Long Sword or 75 for Wizardspike.',
      sources: [guide(ms(5, 46)), guide(ms(5, 50)), bone(), d2data()],
    },
    {
      stat: 'Vitality',
      why: 'Vitality gives 2 life per point and is your main defense on a Necromancer who gains only 1.5 life per level. Put every spare point into Vitality after gear Strength, because Strength and Dexterity do not scale bone damage or Corpse Explosion.',
      sources: [normal(ms(0, 46)), guide(ms(12, 34)), bone(), d2data()],
    },
    {
      stat: 'Energy',
      why: 'The leveling guide takes 10 Energy for early Teeth mana and keeps them to 75, but they are optional and the endgame guide allocates none. Spirit, Lore and an Insight mercenary cover mana, so these are the first points to respec out once you transition.',
      sources: [leveling(), guide(ms(5, 56)), normal(ms(25, 47)), bone(), d2data()],
    },
  ],
  early: [
    {
      id: 'early-energy-start',
      fromLevel: 2,
      toLevel: 3,
      allocation: { strength: 0, dexterity: 0, vitality: 0, energy: 5 },
      description:
        'Levels 2-3: put all five points into Energy each level for 10 total Energy. Teeth mana cost rises with rank, so this keeps early casts cheap.',
      derived: true,
      sources: [leveling(), normal(ms(5, 30)), normal(ms(25, 47)), d2data()],
    },
    {
      id: 'early-vitality-start',
      fromLevel: 4,
      toLevel: 11,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      description:
        'Levels 4-11: put all five points into Vitality each level for 2 life per point while Teeth carries damage.',
      derived: true,
      sources: [leveling(), normal(ms(0, 46)), d2data()],
    },
    {
      id: 'early-strength-belt',
      fromLevel: 12,
      toLevel: 13,
      allocation: { strength: 5, dexterity: 0, vitality: 0, energy: 0 },
      description:
        'Levels 12-13: put all five points into Strength each level for 25 total Strength to wear a belt. Strength only unlocks gear and adds no bone damage.',
      derived: true,
      sources: [guide(ms(6, 17)), leveling(), d2data()],
    },
    {
      id: 'early-vitality-act2',
      fromLevel: 14,
      toLevel: 16,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      description:
        'Levels 14-16: put all five points into Vitality each level for life while Bone Wall and Teeth carry damage.',
      derived: true,
      sources: [leveling(), d2data()],
    },
    {
      id: 'early-strength-kite',
      fromLevel: 17,
      toLevel: 20,
      allocation: { strength: 5, dexterity: 0, vitality: 0, energy: 0 },
      description:
        'Levels 17-20: put all five points into Strength each level for 45 total Strength, building toward the 47 Strength Kite Shield for Ancient\'s Pledge.',
      derived: true,
      sources: [leveling(), normal(hms(2, 42, 0)), d2data()],
    },
    {
      id: 'early-strength-vitality-split',
      fromLevel: 21,
      toLevel: 21,
      allocation: { strength: 2, dexterity: 0, vitality: 3, energy: 0 },
      description:
        'Level 21: put two points into Strength and three into Vitality for 47 total Strength, enough for a Kite Shield and a Crystal Sword Spirit base.',
      derived: true,
      sources: [leveling(), d2data()],
    },
    {
      id: 'early-vitality-act3',
      fromLevel: 22,
      toLevel: 26,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      description:
        'Levels 22-26: put all five points into Vitality each level while Strength holds at 47.',
      derived: true,
      sources: [leveling(), d2data()],
    },
    {
      id: 'early-lam-esen-vitality',
      fromLevel: 25,
      toLevel: 25,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      description:
        "Lam Esen's Tome in Act 3 Normal gives 5 stat points (game quest reward). Put them into Vitality; they show from level 25 and carry into the level 27 respec.",
      derived: true,
      sources: [lam()],
    },
  ],
  respecLevel: 27,
  respecAllocation: { strength: 32, dexterity: 0, vitality: 93, energy: 10 },
  respecNote:
    "The level 27 respec gives 135 stat points to reallocate: 130 level-up points plus the 5 from Normal Lam Esen's Tome. Put 32 into Strength for 47 total, leave Dexterity at 0 so character Dexterity stays at base 25, keep 10 in Energy for 35 total, and put 93 into Vitality for 108 total. This keeps 47 Strength for a Kite Shield and Crystal Sword Spirit and puts the rest into Vitality.",
  respecSources: [leveling(), nightmare(hms(1, 28, 55)), guide(ms(5, 46)), lam(), d2data()],
  late: [
    {
      id: 'late-vitality',
      fromLevel: 27,
      toLevel: 75,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      description:
        'Levels 27-75: put all five points into Vitality each level. At level 75 you have 375 points spent: 32 Strength, 0 Dexterity, 333 Vitality and 10 Energy, for 47 Strength, 25 Dexterity, 348 Vitality and 35 Energy after base stats. Move points out of Vitality only when a gear base needs more Strength.',
      derived: true,
      sources: [leveling(), bone(), guide(ms(5, 46)), d2data()],
    },
  ],
  requirementReminder: [
    'Necromancer base stats: 15 Strength, 25 Dexterity, 15 Vitality and 25 Energy.',
    'Planned points are added on top of those base stats.',
    "Lam Esen's Tome in Act 3 Normal gives 5 stat points (game quest reward). Put them into Vitality; they are counted from level 25 and carried into the level 27 respec. Nightmare and Hell Lam Esen's Tome give 5 more each, for 10 endgame points into Vitality.",
    'Strength and Dexterity do not raise Bone Spear, Bone Spirit, Teeth or Corpse Explosion damage. Strength only unlocks gear; Dexterity only unlocks gear on Softcore because there is no block target.',
    'Strength targets: 25 for a belt at level 13, 47 for a Kite Shield and Crystal Sword at level 21, 58 for Homunculus, Trang-Oul\'s Claws or Lidless Wall, 103 for an Archon Plate Enigma base, 106 for Darkforce Spawn, and 156 only for a Spirit Monarch or Stormshield.',
    'Dexterity stays at base 25 with 0 spent points. A Long Sword needs 39 Dexterity and Wizardspike needs 75 Dexterity for its Bone Knife base; a Flail needs 35 Dexterity.',
    'Wand bases: any normal wand needs 0 Strength; Unearthed Wand 25 Strength and level 64; Grim Wand 0 Strength and level 0; Bone Wand 0 Strength and level 0; Bone Knife 38 Strength and 75 Dexterity at level 43.',
    'Necromancer head bases: Demon Head 25 Strength and level 18, Cantor Trophy 50 and level 36, Heirophant Trophy 58 and level 40, Succubus Skull 95 and level 60, Bloodlord Skull 106 and level 65. All heads cap at 2 sockets.',
    'Sword bases for Spirit or Heart of the Oak: Crystal Sword 43 Strength, Broad Sword 48 Strength, Long Sword 55 Strength and 39 Dexterity, Flail 41 Strength and 35 Dexterity. Spirit requires level 25, Heart of the Oak level 55 and Call to Arms level 57.',
    'Shield bases: Large Shield 34 Strength, Kite Shield 47, Gothic Shield 60, Grim Shield 58 Strength and level 25, Monarch 156 Strength and level 54. Ancient\'s Pledge needs level 21, Spirit level 25, Rhyme level 29 and Splendor level 37.',
    'Body armor bases: Quilted 12 Strength, Leather 15, Hard Leather 20, Studded 27, Ring Mail 36, Light Plate 41, Serpentskin Armor 43 and level 24, Mage Plate 55 and level 25, Dusk Shroud 77 and level 49, Russet Armor 97 and level 25, Archon Plate 103 and level 63, Chaos Armor 140 and level 25, Sacred Armor 232 and level 66.',
    'Helm bases: Cap 0 Strength, Skull Cap 15, War Hat 20 and level 22, Mask 23, Helm 26, Sallet 43 and level 25, Shako 50 and level 43, Death Mask 55 and level 25, Crown 55, Grim Helm 58 and level 25, Casque 59 and level 25, Demonhead 102 and level 55, Bone Visage 106 and level 63, Winged Helm 115 and level 25, Spired Helm 192 and level 59, Corona 174 and level 66.',
    'Gloves, belts and boots: Chain Gloves 25 Strength, Light Gauntlets 45 (Magefist), Heavy Bracers 58 and level 25 (Trang-Oul\'s Claws); Belt 25, Heavy Belt 45, Demonhide Sash 20 and level 24, Spiderweb Sash 50 and level 46, Mithril Coil 106 and level 56, Troll Belt 151 and level 62; Heavy Boots 18, Demonhide Boots 20 and level 24, Sharkskin Boots 47 and level 25, Mesh Boots 65 and level 25, Scarabshell Boots 91 and level 49, Battle Boots 95 and level 25, Boneweave Boots 118 and level 54.',
    'Polearm bases for the mercenary: Scythe 41 Strength and 41 Dexterity, Battle Scythe 82/82 and level 25, Bill 95 Strength and level 25, Partizan 113 Strength and 67 Dexterity and level 23, Thresher 152 Strength and 118 Dexterity and level 53, Giant Thresher 188 Strength and 140 Dexterity and level 66, Colossus Voulge 210 Strength and 55 Dexterity and level 48, Cryptic Axe 165 Strength and 103 Dexterity and level 59.',
    "Nightmare and Hell Lam Esen's Tome add 10 more stat points (5 per difficulty). Put them into Vitality on the Endgame page.",
  ],
}
