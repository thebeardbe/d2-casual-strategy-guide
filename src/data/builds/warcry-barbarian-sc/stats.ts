import type { StatPlan } from '../types'
import { SOURCE, src } from './sources'

const leveling = () => src(SOURCE.maxrollLeveling)
const maxroll = () => src(SOURCE.maxrollWarCry)
const guide = (at: number) => src(SOURCE.barbGuide, at)
const scNormal = (at: number) => src(SOURCE.scNormal, at)
const scNightmare = (at: number) => src(SOURCE.scNightmare, at)
const scHell = (at: number) => src(SOURCE.scHell, at)
const rotwNormal = (at: number) => src(SOURCE.rotwNormal, at)
const rotwNightmare = (at: number) => src(SOURCE.rotwNightmare, at)
const rotwHell = (at: number) => src(SOURCE.rotwHell, at)
const d2data = () => src(SOURCE.d2data)

const lamEsenSource = () =>
  src(SOURCE.maxrollLeveling, undefined, {
    derived: true,
    note: "Lam Esen's Tome in Act 3 Normal gives 5 stat points (game quest reward).",
  })

export const STAT_PLAN: StatPlan = {
  statRationale: [
    {
      stat: 'Strength',
      why: 'Strength only unlocks gear; War Cry damage scales with skill level and its synergies, not with Strength. 43 Strength covers a Crystal Sword and a Heart of the Oak Flail, and you raise it only for heavier bases.',
      sources: [leveling(), maxroll(), guide(329), d2data()],
    },
    {
      stat: 'Dexterity',
      why: 'Dexterity only unlocks gear on this dual-wield caster because War Cry always hits, so it never adds damage. The plan keeps the 70 Dexterity from the Maxroll respec and levels 32 to 40; a shield block setup would need more Dexterity.',
      sources: [leveling(), maxroll(), guide(334), scHell(10924), d2data()],
    },
    {
      stat: 'Vitality',
      why: 'Vitality gives 4 life per point, the highest of any class, and Battle Orders multiplies that life pool. Every spare point goes here, reaching 337 Vitality at level 75 with the Normal Lam Esen points.',
      sources: [scNormal(140), maxroll(), leveling(), d2data()],
    },
    {
      stat: 'Energy',
      why: 'Base 10 Energy is enough because Insight, Battle Orders and mana gear cover War Cry costs. A few optional points raise your mana pool and mana potion crit chance, but this leveling plan takes none.',
      sources: [scNormal(164), scNightmare(202), guide(336), rotwNightmare(8188), rotwHell(31), maxroll()],
    },
  ],
  early: [
    {
      id: 'early-vitality-one',
      fromLevel: 2,
      toLevel: 7,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      description:
        'Levels 2-7: put all five points into Vitality each level for 4 life per point, the best early survivability while Bash and Mace Mastery carry damage.',
      sources: [leveling(), scNormal(140)],
    },
    {
      id: 'early-dexterity-flail',
      fromLevel: 8,
      toLevel: 10,
      allocation: { strength: 0, dexterity: 5, vitality: 0, energy: 0 },
      description:
        'Levels 8-10: put all five points into Dexterity each level to reach 35 Dexterity, the Flail requirement, before you shop Flails from Fara at level 14.',
      sources: [leveling(), rotwNormal(319), d2data()],
    },
    {
      id: 'early-strength-flail',
      fromLevel: 11,
      toLevel: 12,
      allocation: { strength: 5, dexterity: 0, vitality: 0, energy: 0 },
      description:
        'Levels 11-12: put all five points into Strength each level to reach 40 Strength toward the 41 Strength Flail requirement.',
      sources: [leveling(), rotwNormal(319), d2data()],
    },
    {
      id: 'early-flail-split',
      fromLevel: 13,
      toLevel: 13,
      allocation: { strength: 1, dexterity: 0, vitality: 4, energy: 0 },
      description:
        'Level 13: put one point into Strength and four into Vitality to reach 41 Strength and 35 Dexterity, the exact Flail requirement, with 4 life per Vitality point.',
      sources: [leveling(), rotwNormal(319), d2data()],
    },
    {
      id: 'early-vitality-two',
      fromLevel: 14,
      toLevel: 15,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      description:
        'Levels 14-15: put all five points into Vitality each level now that Strength and Dexterity meet the Flail benchmark.',
      sources: [leveling()],
    },
    {
      id: 'early-vitality-three',
      fromLevel: 16,
      toLevel: 20,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      description:
        'Levels 16-20: put all five points into Vitality each level for 4 life per point; no gear upgrade in this stretch needs more Strength or Dexterity.',
      sources: [leveling()],
    },
    {
      id: 'early-vitality-four',
      fromLevel: 21,
      toLevel: 25,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      description:
        'Levels 21-25: put all five points into Vitality each level for 4 life per point before the level 31 respec.',
      sources: [leveling()],
    },
    {
      id: 'early-lam-esen-vitality',
      fromLevel: 25,
      toLevel: 25,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      description:
        "Level 25: Lam Esen's Tome in Act 3 Normal gives 5 stat points (game quest reward). Put them into Vitality with your level 25 points; they carry into the level 31 respec.",
      derived: true,
      sources: [lamEsenSource()],
    },
    {
      id: 'early-vitality-five',
      fromLevel: 26,
      toLevel: 30,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      description:
        'Levels 26-30: put all five points into Vitality each level for 4 life per point while you finish Act 5 Normal and the Cow runs.',
      sources: [leveling()],
    },
  ],
  respecLevel: 31,
  respecAllocation: { strength: 13, dexterity: 40, vitality: 102, energy: 0 },
  respecNote:
    "The level 31 respec gives 155 stat points to reallocate: 30 level-up levels plus the 5 from Lam Esen's Tome. Put 13 into Strength for 43 total to equip a Crystal Sword and Flail, 40 into Dexterity for 60 total as Maxroll lists, and the remaining 102 into Vitality for 127 total; Energy stays at base 10.",
  respecSources: [leveling(), maxroll(), guide(328), scNightmare(333), d2data()],
  late: [
    {
      id: 'late-respec',
      fromLevel: 31,
      toLevel: 31,
      allocation: { strength: 0, dexterity: 2, vitality: 3, energy: 0 },
      description:
        'Level 31: respec into the War Cry stat spread of 13 Strength, 40 Dexterity and 102 Vitality, which gives 43 Strength, 60 Dexterity and 127 Vitality with the class base stats.',
      sources: [leveling(), d2data()],
    },
    {
      id: 'late-dexterity-vitality',
      fromLevel: 32,
      toLevel: 36,
      allocation: { strength: 0, dexterity: 2, vitality: 3, energy: 0 },
      description:
        'Levels 32-36: put two points into Dexterity and three into Vitality each level to spread the 10 Dexterity Maxroll adds through level 40; the per-level split is derived.',
      derived: true,
      sources: [leveling()],
    },
    {
      id: 'late-vitality-forty',
      fromLevel: 37,
      toLevel: 40,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      description:
        'Levels 37-40: put all five points into Vitality each level to finish the 35 Vitality Maxroll adds from level 32 to 40.',
      derived: true,
      sources: [leveling()],
    },
    {
      id: 'late-vitality-rest',
      fromLevel: 41,
      toLevel: 75,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      description:
        'Levels 41-75: put all five points into Vitality each level for 4 life per point. Add no further Dexterity after level 40 because this dual-wield setup has no shield block, and Strength stays at 43 for Crystal Swords and Flails.',
      derived: true,
      sources: [leveling(), maxroll(), scHell(10924), rotwHell(6447)],
    },
  ],
  requirementReminder: [
    'Barbarian base stats: 30 Strength, 20 Dexterity, 25 Vitality and 10 Energy.',
    'Planned points are added on top of those base stats.',
    'Vitality gives 4 life per point, the highest of any class, and Energy gives 1 mana per point.',
    "Lam Esen's Tome in Act 3 Normal gives 5 stat points (game quest reward). They are included at level 25 and carried into the level 31 respec; the 10 Nightmare and Hell Lam Esen points (5 per difficulty) belong on the Endgame page and go into Vitality.",
    'Strength only unlocks gear; War Cry damage scales with skill level and synergies, not Strength.',
    'Dexterity only unlocks gear on this dual-wield caster; it does not add War Cry damage and only affects block if you carry a shield.',
    'Early Flail benchmark: 41 Strength and 35 Dexterity, reached at level 13 for Fara Flails at level 14.',
    'Level 31 respec totals with the class base: 43 Strength, 60 Dexterity, 127 Vitality and 10 Energy. Levels 32-40 add 10 Dexterity and 35 Vitality; levels 41-75 add 175 Vitality, ending at 43 Strength, 70 Dexterity, 337 Vitality and 10 Energy with 375 points spent.',
    'Weapon bases: Crystal Sword 43 Strength, Broad Sword 48 Strength, Long Sword 55 Strength and 39 Dexterity, Dimensional Blade 85 Strength and 60 Dexterity at level 25, Phase Blade 25 Strength and 136 Dexterity at level 54, Flail 41 Strength and 35 Dexterity, Knout 82 Strength and 73 Dexterity at level 25, Scourge 125 Strength and 77 Dexterity at level 57, Mace 27 Strength, Scepter 25 Strength, War Scepter 55 Strength.',
    'Berserker Axe for Call to Arms: 138 Strength and 59 Dexterity at level 64. Wizardspike Bone Knife: 38 Strength and 75 Dexterity at level 61.',
    'Shield bases: Bone Shield 25 Strength, Large Shield 34, Kite Shield 47, Grim Shield 58 Strength at level 25, Tower Shield 75, Monarch 156 Strength at level 54, Aegis 219 Strength at level 59.',
    '2-socket body armor: Quilted 12 Strength, Leather 15, Hard Leather 20, Studded 27, Ring Mail 36. 3-socket body armor: Breast Plate 30, Ring Mail 36, Light Plate 41, Mage Plate 55 at level 25. 4-socket body armor: Dusk Shroud 77 at level 49, Wyrmhide 84 at level 50, Archon Plate 103 at level 63, Wire Fleece 111 at level 53.',
    'Helm bases: 2-socket Cap 0 Strength, Skull Cap 15, Bone Helm 25, Mask 23, Helm 26. 3-socket Horned Helm 45 at level 12, Casque 59 at level 25, Destroyer Helm 151 at level 54, Demonhead 102 at level 55, Winged Helm 115 at level 25. Shako 50 Strength at level 43, Slayer Guard 118 Strength at level 40, Avenger Guard 65 Strength at level 18.',
    'Gloves and boots: Heavy Gloves 0 Strength, Light Gauntlets 45, Gauntlets 60, Heavy Bracers 58 at level 25, Chain Gloves 25. Heavy Boots 18 Strength, Chain Boots 30, Sharkskin Boots 47 at level 25, Mesh Boots 65 at level 25, Battle Boots 95 at level 25, Scarabshell Boots 91 at level 49, Boneweave Boots 118 at level 54.',
    'Belts: Sash 0 Strength, Demonhide Sash 20 Strength at level 24, Heavy Belt 45, Plated Belt 60, Spiderweb Sash 50 at level 46, Mithril Coil 106 at level 56, Troll Belt 151 at level 62.',
    'Mercenary polearm bases: Scythe 41 Strength and 41 Dexterity, War Scythe 80 Strength and 80 Dexterity, Bill 95 Strength at level 25, Partizan 113 Strength and 67 Dexterity at level 23, Thresher 152 Strength and 118 Dexterity at level 53, Cryptic Axe 165 Strength and 103 Dexterity at level 59, Great Poleaxe 179 Strength and 99 Dexterity at level 63, Giant Thresher 188 Strength and 140 Dexterity at level 66.',
    'Endgame Strength options: 50 for Harlequin Crest, 55 for a Mage Plate Enigma, 118 for Arreat\'s Face, 151 for an Echoing Destroyer Helm, 156 for a Spirit Monarch or Stormshield. Move those points from Vitality only if you choose that upgrade.',
    'Mana comes from Insight, Battle Orders, Spirit and mana gear; Energy stays at base 10 in the leveling plan, with optional points traded from Vitality if you want a bigger pool.',
  ],
}
