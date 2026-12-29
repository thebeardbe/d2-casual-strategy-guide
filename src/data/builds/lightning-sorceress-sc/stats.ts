import type { StatPlan } from '../types'
import { SOURCE, src } from './sources'

const leveling = () => src(SOURCE.maxrollLeveling)
const maxroll = () => src(SOURCE.maxrollLightning)
const guide = (at: number) => src(SOURCE.lightningGuide, at)
const normal = (at: number) => src(SOURCE.normal, at)
const hell = (at: number) => src(SOURCE.hell, at)
const d2data = () => src(SOURCE.d2data)

export const STAT_PLAN: StatPlan = {
  statRationale: [
    {
      stat: 'Strength',
      why: 'Strength only unlocks gear and never raises Lightning or Chain Lightning damage. Targets are 25 for a 3-row belt, 47 for a Kite Shield and Crystal Sword, and 156 for a Spirit Monarch late in Hell.',
      sources: [leveling(), maxroll(), guide(264), guide(286), normal(89), normal(6018), d2data()],
    },
    {
      stat: 'Dexterity',
      why: 'Dexterity only unlocks gear and block, never lightning damage. Softcore spends 0 points and keeps base 25 because a Crystal or Broad Sword and a Large or Kite Shield need none; only a Long Sword at 39, a Flail at 35 or Wizardspike at 75 would need points.',
      sources: [leveling(), maxroll(), guide(266), hell(6042), d2data()],
    },
    {
      stat: 'Vitality',
      why: 'Vitality gives 2 life per point and is your main defense on a fragile class. Put every spare point here; 229 points plus the base 10 reaches 239 Vitality at level 75.',
      sources: [leveling(), maxroll(), guide(270), normal(1997), d2data()],
    },
    {
      stat: 'Energy',
      why: 'Energy gives 2 mana per point, but base 35 plus Spirit, Lore, Warmth and the mercenary Insight is enough, so the plan spends 0. MrLlama likes 5 to 15 Energy while leveling and carries 15 into Hell; this plan puts those points into Vitality.',
      sources: [leveling(), maxroll(), guide(302), normal(140), hell(6046), d2data()],
    },
  ],
  early: [
    {
      id: 'early-vitality-start',
      fromLevel: 2,
      toLevel: 10,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      description: 'Levels 2-10: put all five points into Vitality each level for 2 life per point.',
      sources: [leveling(), d2data()],
    },
    {
      id: 'early-strength-belt',
      fromLevel: 11,
      toLevel: 13,
      allocation: { strength: 5, dexterity: 0, vitality: 0, energy: 0 },
      description: 'Levels 11-13: put all five points into Strength each level for 25 total Strength and a 3-row belt; Strength never raises lightning damage.',
      sources: [leveling(), normal(89), d2data()],
    },
    {
      id: 'early-vitality-mid',
      fromLevel: 14,
      toLevel: 16,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      description: 'Levels 14-16: put all five points into Vitality each level for 2 life each.',
      sources: [leveling(), d2data()],
    },
    {
      id: 'early-strength-gear',
      fromLevel: 17,
      toLevel: 20,
      allocation: { strength: 5, dexterity: 0, vitality: 0, energy: 0 },
      derived: true,
      description: 'Levels 17-20: put all five points into Strength each level as part of 22 Strength over levels 17-21 for a Kite Shield and Crystal Sword.',
      sources: [leveling(), guide(286), d2data()],
    },
    {
      id: 'early-strength-vitality-split',
      fromLevel: 21,
      toLevel: 21,
      allocation: { strength: 2, dexterity: 0, vitality: 3, energy: 0 },
      derived: true,
      description: 'Level 21: put 2 into Strength and 3 into Vitality to reach 47 total Strength for a Kite Shield and Crystal Sword.',
      sources: [leveling(), guide(286), d2data()],
    },
    {
      id: 'early-vitality-late',
      fromLevel: 22,
      toLevel: 26,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      description: 'Levels 22-26: put all five points into Vitality each level for 2 life each while Strength stays at 47.',
      sources: [leveling(), maxroll(), d2data()],
    },
    {
      id: 'early-lam-esen-vitality',
      fromLevel: 25,
      toLevel: 25,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      derived: true,
      description: "Lam Esen's Tome in Act 3 Normal gives 5 stat points (game quest reward). Put them into Vitality with your other points; they carry into the level 26 respec.",
      sources: [leveling(), d2data()],
    },
  ],
  respecLevel: 26,
  respecAllocation: { strength: 37, dexterity: 0, vitality: 93, energy: 0 },
  respecNote:
    "The level 26 respec gives 130 stat points to reallocate: 125 level-up points plus 5 from Normal Lam Esen's Tome. Put 37 into Strength for 47 total, enough for a Kite Shield and Crystal Sword, and all remaining 93 points into Vitality for 2 life each. Softcore has no block target, so Dexterity stays at base 25.",
  respecSources: [leveling(), maxroll(), guide(264), normal(6018), d2data()],
  late: [
    {
      id: 'late-vitality',
      fromLevel: 26,
      toLevel: 52,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      description: 'Levels 27-52: put all five points into Vitality each level for 2 life each; 47 Strength covers the Kite Shield and Crystal Sword while you level.',
      sources: [leveling(), maxroll(), d2data()],
    },
    {
      id: 'late-strength-monarch',
      fromLevel: 53,
      toLevel: 73,
      allocation: { strength: 5, dexterity: 0, vitality: 0, energy: 0 },
      derived: true,
      description: 'Levels 53-73: put all five points into Strength each level to build toward 156 Strength for a Spirit Monarch; wait for late Hell before committing.',
      sources: [guide(264), guide(286), d2data()],
    },
    {
      id: 'late-strength-finish',
      fromLevel: 74,
      toLevel: 74,
      allocation: { strength: 4, dexterity: 0, vitality: 1, energy: 0 },
      derived: true,
      description: 'Level 74: put 4 into Strength and 1 into Vitality to land 156 total Strength for a Spirit Monarch.',
      sources: [guide(264), d2data()],
    },
    {
      id: 'late-vitality-end',
      fromLevel: 75,
      toLevel: 75,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      derived: true,
      description: 'Level 75: put all five points into Vitality. You end on 156 Strength, 25 Dexterity, 239 Vitality and 35 Energy with 375 points spent.',
      sources: [leveling(), maxroll(), d2data()],
    },
  ],
  requirementReminder: [
    'Sorceress base stats: 10 Strength, 25 Dexterity, 10 Vitality and 35 Energy.',
    'Planned points are added on top of those base stats.',
    "Lam Esen's Tome in Act 3 gives 5 extra stat points in each difficulty. Normal is on the level 25 rule; Nightmare and Hell add 10 more on the Endgame page, put them into Vitality.",
    'Strength and Dexterity never increase Lightning or Chain Lightning damage; they only unlock gear, and Dexterity also raises block chance with a block shield.',
    'Softcore has no block target, so Dexterity stays at base 25 for the Spirit sword and shield path.',
    'Early Strength targets: 25 total at level 13 for a 3-row belt, 47 total at level 21 for a Kite Shield and Crystal Sword, and 156 total at level 74 for a Spirit Monarch.',
    'Sword bases: Crystal Sword 43 Strength, Broad Sword 48 Strength, Long Sword 55 Strength and 39 Dexterity.',
    'Shield bases: Large Shield 34 Strength, Kite Shield 47, Grim Shield 58 and level 25, Round Shield 53 and level 25, Monarch 156 and level 54, Aegis 219 and level 59, Ward 185 and level 63.',
    'Helm bases: Cap 0 Strength, Skull Cap 15, Mask 23, Bone Helm 25, Helm 26, Casque 59 and level 25, Grim Helm 58 and level 25, Grand Crown 103 and level 25, Crown 55, Great Helm 63, Winged Helm 115 and level 25, Shako 50 and level 43, Diadem level 64.',
    'Body armor bases: Quilted 12 Strength, Leather 15, Hard Leather 20, Studded 27, Ring Mail 36, Breast Plate 30, Light Plate 41, Mage Plate 55 and level 25, Serpentskin Armor 43 and level 24, Ghost Armor 38 and level 22, Dusk Shroud 77 and level 49, Wyrmhide 84 and level 50, Scarab Husk 95 and level 51, Wire Fleece 111 and level 53, Archon Plate 103 and level 63.',
    'Gloves, belts and boots: Heavy Gloves 0 Strength, Light Gauntlets 45 Strength, Heavy Bracers 58 Strength and level 25, Belt 25 Strength, Heavy Belt 45 Strength, Mesh Belt 58 Strength and level 25, Battle Belt 88 Strength and level 25, War Belt 110 Strength and level 25, Heavy Boots 18 Strength, Demonhide Boots 20 Strength and level 24, Mesh Boots 65 Strength and level 25, Sharkskin Boots 47 Strength and level 25, Battle Boots 95 Strength and level 25, Scarabshell Boots 91 Strength and level 49, Boneweave Boots 118 Strength and level 54.',
    "Unique and set targets: Harlequin Crest 50 Str / level 62, Mara's Kaleidoscope level 67, Sandstorm Trek 91 Str / level 64, Griffon's Eye level 76, Ormus' Robes 77 Str / level 75, Crack of the Heavens level 75, Arachnid Mesh 50 Str / level 80, Andariel's Visage 102 Str / level 83, Thundergod's Vigor 110 Str / level 47, Stormshield 156 Str / level 73.",
    "Runeword levels: Stealth 17, Ancient's Pledge 21, Spirit 25, Lore 27, Insight 27, Bulwark 35, Smoke 37, Treachery 43, Duress 47, Heart of the Oak 55, Call to Arms 57, Fortitude 59, Chains of Honor 63, Infinity 63, Obsession 69, Crescent Moon 47 from the Um rune, Sanctuary 49 from the Mal rune.",
    'Energy gets no points. Move points from Vitality only when a gear base needs more Strength or Dexterity, then re-check every requirement after a gear change.',
  ],
}
