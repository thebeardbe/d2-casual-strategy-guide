import type { StatPlan } from '../types'
import { SOURCE, src, ts } from './sources'

const leveling = () => src(SOURCE.leveling)
const maxroll = () => src(SOURCE.meteorb)
const guide = (minutes: number, seconds: number) =>
  src(SOURCE.mrllamaGuide, ts(minutes, seconds))
const fire = (minutes: number, seconds: number) =>
  src(SOURCE.fireGuide, ts(minutes, seconds))
const normal = (minutes: number, seconds: number) =>
  src(SOURCE.normal, ts(minutes, seconds))
const nightmare = (minutes: number, seconds: number) =>
  src(SOURCE.nightmare, ts(minutes, seconds))
const d2data = () => src(SOURCE.d2data)

export const STAT_PLAN: StatPlan = {
  statRationale: [
    {
      stat: 'Strength',
      why: 'Strength only unlocks gear and never raises Frozen Orb or Meteor damage. Targets are 47 for a Kite Shield and Crystal Sword, then 156 for a Spirit Monarch.',
      sources: [
        leveling(),
        maxroll(),
        guide(4, 42),
        fire(4, 27),
        nightmare(4, 37),
        d2data(),
      ],
    },
    {
      stat: 'Dexterity',
      why: 'Dexterity only unlocks gear and block, never spell damage. Softcore spends 0 points and keeps base 25 because no planned item needs it; Wizardspike 75, Spectral Shard 51, Long Sword 39 and Flail 35 are avoidable.',
      sources: [maxroll(), guide(4, 46), nightmare(20, 23), fire(4, 33), d2data()],
    },
    {
      stat: 'Vitality',
      why: 'Vitality gives 2 life per point and is your main defense because the Sorceress is fragile. Put every spare point here; a Spirit sword, Spirit Monarch, Lore and Insight cover mana.',
      sources: [leveling(), maxroll(), guide(4, 46), d2data()],
    },
    {
      stat: 'Energy',
      why: 'Energy gives 2 mana per point, but base 35 plus Spirit, Lore and Insight is enough, so the plan spends 0. MrLlama likes a few Energy points while leveling; this plan puts them into Vitality, and the level 30 respec would return them anyway.',
      sources: [
        maxroll(),
        guide(4, 57),
        guide(5, 3),
        normal(43, 22),
        fire(3, 51),
        d2data(),
      ],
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
      description: 'Levels 11-13: put all five points into Strength each level for 25 total Strength and a 3-row belt; Strength never raises spell damage.',
      sources: [leveling(), d2data()],
    },
    {
      id: 'early-vitality-mid',
      fromLevel: 14,
      toLevel: 16,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      description: 'Levels 14-16: put all five points into Vitality each level for 2 life each.',
      sources: [leveling()],
    },
    {
      id: 'early-strength-gear',
      fromLevel: 17,
      toLevel: 20,
      allocation: { strength: 5, dexterity: 0, vitality: 0, energy: 0 },
      derived: true,
      description: 'Levels 17-20: put all five points into Strength each level as part of 22 Strength over levels 17-21 for a Kite Shield and Crystal Sword.',
      sources: [leveling(), normal(94, 54)],
    },
    {
      id: 'early-strength-vitality-split',
      fromLevel: 21,
      toLevel: 21,
      allocation: { strength: 2, dexterity: 0, vitality: 3, energy: 0 },
      derived: true,
      description: 'Level 21: put 2 into Strength and 3 into Vitality to reach 47 total Strength for a Kite Shield and Crystal Sword.',
      sources: [leveling(), normal(94, 54)],
    },
    {
      id: 'early-vitality-late',
      fromLevel: 22,
      toLevel: 30,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      description: 'Levels 22-30: put all five points into Vitality each level while Strength stays at 47.',
      sources: [leveling(), maxroll()],
    },
    {
      id: 'early-lam-esen-vitality',
      fromLevel: 25,
      toLevel: 25,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      derived: true,
      description: "Lam Esen's Tome in Act 3 Normal gives 5 stat points (game quest reward). Put them into Vitality with your other points; they carry into the level 30 respec.",
      sources: [d2data()],
    },
  ],
  respecLevel: 30,
  respecAllocation: { strength: 37, dexterity: 0, vitality: 113, energy: 0 },
  respecNote:
    "The level 30 respec gives 150 stat points to reallocate: 145 level-up points plus 5 from Normal Lam Esen's Tome. Put 37 into Strength for 47 total, enough for a Kite Shield and Crystal Sword, and all remaining 113 points into Vitality for 2 life each. Softcore has no block target, so Dexterity stays at base 25.",
  respecSources: [leveling(), maxroll(), normal(94, 54), d2data()],
  late: [
    {
      id: 'late-vitality',
      fromLevel: 30,
      toLevel: 52,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      description: 'Levels 30-52: put all five points into Vitality each level for 2 life each; 47 Strength covers the Kite Shield and Crystal Sword while you level.',
      sources: [leveling(), maxroll(), d2data()],
    },
    {
      id: 'late-strength-monarch',
      fromLevel: 53,
      toLevel: 73,
      allocation: { strength: 5, dexterity: 0, vitality: 0, energy: 0 },
      derived: true,
      description: 'Levels 53-73: put all five points into Strength each level to build toward 156 Strength for a Spirit Monarch; wait for late Hell before committing.',
      sources: [leveling(), nightmare(4, 37), d2data()],
    },
    {
      id: 'late-strength-finish',
      fromLevel: 74,
      toLevel: 74,
      allocation: { strength: 4, dexterity: 0, vitality: 1, energy: 0 },
      derived: true,
      description: 'Level 74: put 4 into Strength and 1 into Vitality to land 156 total Strength for a Spirit Monarch.',
      sources: [nightmare(4, 37), d2data()],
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
    'Strength and Dexterity never increase Frozen Orb or Meteor damage; they only unlock gear, and Dexterity also raises block chance with a block shield.',
    'Softcore has no block target, so Dexterity stays at base 25 for the Spirit sword and shield path.',
    'Early Strength targets: 25 total at level 13 for a 3-row belt, 47 total at level 21 for a Kite Shield and Crystal Sword, and 156 total at level 74 for a Spirit Monarch.',
    'Sword bases: Crystal Sword 43 Strength, Broad Sword 48 Strength, Long Sword 55 Strength and 39 Dexterity.',
    'Shield bases: Large Shield 34 Strength, Kite Shield 47, Bone Shield 25, Round Shield 53 and level 25, Grim Shield 58 and level 25, Monarch 156 and level 54, Aegis 219 and level 59, Ward 185 and level 63.',
    'Weapon bases: Flail 41 Strength and 35 Dexterity, Battle Staff 0/0, Swirling Crystal 0/0 and level 37, Dimensional Shard 0/0 and level 66, Bone Knife 38 Strength and 75 Dexterity and level 43, Blade 35 Strength and 51 Dexterity, Burnt Wand 25 Strength and level 19, Tulwar 70 Strength and 42 Dexterity and level 25, Archon Staff 34 Strength and level 66.',
    'Helm bases: Cap 0 Strength, Skull Cap 15, Mask 23, Bone Helm 25, Helm 26, Full Helm 41, Crown 55, Great Helm 63, Sallet 43 and level 25, Casque 59 and level 25, Death Mask 55 and level 25, Grim Helm 58 and level 25, Winged Helm 115 and level 25, Grand Crown 103 and level 25, Demonhead 102 and level 55, Shako 50 and level 43, Spired Helm 192 and level 59, Corona 174 and level 66, Diadem level 64, Tiara level 52.',
    'Body armor bases: Quilted 12 Strength, Leather 15, Hard Leather 20, Studded 27, Light Plate 41, Field Plate 55, Full Plate 80, Ancient Armor 100, Mage Plate 55 and level 25, Ghost Armor 38 and level 22, Serpentskin Armor 43 and level 24, Russet Armor 97 and level 25, Mesh Armor 92 and level 25, Cuirass 65 and level 25, Chaos Armor 140 and level 25, Lacquered Plate 208 and level 62, Dusk Shroud 77 and level 49, Wyrmhide 84 and level 50, Scarab Husk 95 and level 51, Wire Fleece 111 and level 53, Archon Plate 103 and level 63.',
    'Gloves, belts and boots: Heavy Gloves 0, Chain Gloves 25, Light Gauntlets 45, Gauntlets 60, Heavy Bracers 58 and level 25; Sash 0, Belt 25, Heavy Belt 45, Plated Belt 60, Demonhide Sash 20 and level 24, Mesh Belt 58 and level 25, Battle Belt 88 and level 25, War Belt 110 and level 25, Mithril Coil 106 and level 56, Spiderweb Sash 50 and level 46, Troll Belt 151 and level 62; Chain Boots 30, Heavy Boots 18, Plate Boots 70, Demonhide Boots 20 and level 24, Sharkskin Boots 47 and level 25, Mesh Boots 65 and level 25, Battle Boots 95 and level 25, Scarabshell Boots 91 and level 49, Boneweave Boots 118 and level 54.',
    "Unique and set targets: Tarnhelm 15 Str / level 15, Magefist 45 Str / level 23, Skin of the Vipermagi 43 Str / level 29, Rockstopper 43 Str / level 31, Moser's Blessed Circle 53 Str / level 31, The Oculus level 42, Harlequin Crest 50 Str / level 62, Sandstorm Trek 91 Str / level 64, Mara's Kaleidoscope level 67, Tal Rasha's Fine-Spun Cloth 47 Str effective / level 53, Tal Rasha's Guardianship 84 Str effective / level 71, Death's Fathom level 73, Ormus' Robes 77 Str / level 75, Arachnid Mesh 50 Str / level 80, Andariel's Visage 102 Str / level 83.",
    'Runeword levels: Stealth 17, Ancient\'s Pledge 21, Spirit 25, Lore 27, Insight 27, Rhyme 29, Bulwark 35, Smoke 37, Obedience 41, Treachery 43, Duress 47, Coven 51, Heart of the Oak 55, Call to Arms 57, Fortitude 59, Chains of Honor 63, Infinity 63, Obsession 69.',
    'Energy gets no points. Move points from Vitality only when a gear base needs more Strength or Dexterity, then re-check every requirement after a gear change.',
  ],
}
