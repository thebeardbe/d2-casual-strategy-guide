import type { StatRule, SourceRef } from '../types'
import { SOURCE, src } from './sources'

const maxroll = (): SourceRef => src(SOURCE.maxrollBlade)
const normal = (at: number): SourceRef => src(SOURCE.scNormal, at)
const nightmare = (at: number): SourceRef => src(SOURCE.scNightmare, at)
const hell1 = (at: number): SourceRef => src(SOURCE.scHell1, at)
const rotwNormal = (at: number): SourceRef => src(SOURCE.rotwNormal, at)
const rotwNightmare = (at: number): SourceRef => src(SOURCE.rotwNightmare, at)
const d2data = (): SourceRef => src(SOURCE.d2data)

const vitSources = [normal(233), d2data()]
const gearSources = [d2data()]

export const EARLY_STAT_RULES: StatRule[] = [
  {
    id: 'early-vitality-start', fromLevel: 2, toLevel: 3,
    allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
    description: 'Levels 2-3: put all five points into Vitality each level for 3 life per point.',
    derived: true, sources: [normal(355), rotwNormal(165), d2data()],
  },
  {
    id: 'early-strength-belt', fromLevel: 4, toLevel: 4,
    allocation: { strength: 5, dexterity: 0, vitality: 0, energy: 0 },
    description: 'Level 4: put all five points into Strength for 25 total Strength to wear a 3-row belt.',
    derived: true, sources: [rotwNormal(1511), d2data()],
  },
  {
    id: 'early-vitality-5-7', fromLevel: 5, toLevel: 7,
    allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
    description: 'Levels 5-7: put all five points into Vitality each level for 3 life per point.',
    derived: true, sources: vitSources,
  },
  {
    id: 'early-strength-barbed', fromLevel: 8, toLevel: 8,
    allocation: { strength: 5, dexterity: 0, vitality: 0, energy: 0 },
    description: 'Level 8: put all five points into Strength for 30 total Strength for a Barbed Club base.',
    derived: true, sources: gearSources,
  },
  {
    id: 'early-vitality-9', fromLevel: 9, toLevel: 9,
    allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
    description: 'Level 9: put all five points into Vitality for 3 life per point.',
    derived: true, sources: vitSources,
  },
  {
    id: 'early-dexterity-10', fromLevel: 10, toLevel: 10,
    allocation: { strength: 0, dexterity: 5, vitality: 0, energy: 0 },
    description: 'Level 10: put all five points into Dexterity for 25 total Dexterity and a little attack rating.',
    derived: true, sources: [normal(233), d2data()],
  },
  {
    id: 'early-vitality-11', fromLevel: 11, toLevel: 11,
    allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
    description: 'Level 11: put all five points into Vitality for 3 life per point.',
    derived: true, sources: vitSources,
  },
  {
    id: 'early-strength-12', fromLevel: 12, toLevel: 12,
    allocation: { strength: 5, dexterity: 0, vitality: 0, energy: 0 },
    description: 'Level 12: put all five points into Strength for 35 total Strength and gear headroom.',
    derived: true, sources: gearSources,
  },
  {
    id: 'early-vitality-13', fromLevel: 13, toLevel: 13,
    allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
    description: 'Level 13: put all five points into Vitality for 3 life per point.',
    derived: true, sources: vitSources,
  },
  {
    id: 'early-strength-14', fromLevel: 14, toLevel: 14,
    allocation: { strength: 5, dexterity: 0, vitality: 0, energy: 0 },
    description: 'Level 14: put all five points into Strength for 40 total Strength, near a Flail of 41 Strength.',
    derived: true, sources: [rotwNormal(3131), d2data()],
  },
  {
    id: 'early-dexterity-15', fromLevel: 15, toLevel: 15,
    allocation: { strength: 0, dexterity: 5, vitality: 0, energy: 0 },
    description: 'Level 15: put all five points into Dexterity for 30 total Dexterity.',
    derived: true, sources: [normal(233), d2data()],
  },
  {
    id: 'early-strength-16', fromLevel: 16, toLevel: 16,
    allocation: { strength: 5, dexterity: 0, vitality: 0, energy: 0 },
    description: 'Level 16: put all five points into Strength for 45 total Strength.',
    derived: true, sources: gearSources,
  },
  {
    id: 'early-dexterity-17', fromLevel: 17, toLevel: 17,
    allocation: { strength: 0, dexterity: 5, vitality: 0, energy: 0 },
    description: 'Level 17: put all five points into Dexterity for 35 total Dexterity, completing the Flail 41 Strength and 35 Dexterity requirement.',
    derived: true, sources: [rotwNormal(3131), d2data()],
  },
  {
    id: 'early-strength-18', fromLevel: 18, toLevel: 18,
    allocation: { strength: 5, dexterity: 0, vitality: 0, energy: 0 },
    description: 'Level 18: put all five points into Strength for 50 total Strength for a Kite Shield of 47 Strength.',
    derived: true, sources: gearSources,
  },
  {
    id: 'early-dexterity-19', fromLevel: 19, toLevel: 19,
    allocation: { strength: 0, dexterity: 5, vitality: 0, energy: 0 },
    description: 'Level 19: put all five points into Dexterity for 40 total Dexterity, enough for a Long Sword of 39 Dexterity.',
    derived: true, sources: gearSources,
  },
  {
    id: 'early-strength-20', fromLevel: 20, toLevel: 20,
    allocation: { strength: 5, dexterity: 0, vitality: 0, energy: 0 },
    description: 'Level 20: put all five points into Strength for 55 total Strength for a Long Sword of 55 Strength.',
    derived: true, sources: gearSources,
  },
  {
    id: 'early-vitality-21-22', fromLevel: 21, toLevel: 22,
    allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
    description: 'Levels 21-22: put all five points into Vitality each level for 3 life per point.',
    derived: true, sources: vitSources,
  },
  {
    id: 'early-strength-23', fromLevel: 23, toLevel: 23,
    allocation: { strength: 5, dexterity: 0, vitality: 0, energy: 0 },
    description: "Level 23: put all five points into Strength for 60 total Strength for a Grim Shield, Mesh Belt and Sigon's pieces at 58 to 60 Strength.",
    derived: true, sources: [hell1(1983), d2data()],
  },
  {
    id: 'early-strength-24', fromLevel: 24, toLevel: 24,
    allocation: { strength: 5, dexterity: 0, vitality: 0, energy: 0 },
    description: "Level 24: put all five points into Strength for 65 total Strength and headroom for Sigon's Sabot at 70 Strength.",
    derived: true, sources: gearSources,
  },
  {
    id: 'early-vitality-25-29', fromLevel: 25, toLevel: 29,
    allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
    description: 'Levels 25-29: put all five points into Vitality each level for 3 life per point.',
    derived: true, sources: vitSources,
  },
  {
    id: 'early-lam-esen-vitality', fromLevel: 25, toLevel: 25,
    allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
    description: "Lam Esen's Tome in Act 3 Normal gives 5 stat points (game quest reward). Put them into Vitality with your other points; they carry into the level 75 respec.",
    derived: true, sources: [normal(4918), nightmare(6534), d2data()],
  },
  {
    id: 'early-dexterity-30-31', fromLevel: 30, toLevel: 31,
    allocation: { strength: 0, dexterity: 5, vitality: 0, energy: 0 },
    description: 'Levels 30-31: put all five points into Dexterity each level for 50 total Dexterity, enough for Claws 46/46 and Blade Talons 50/50.',
    derived: true, sources: [normal(233), d2data()],
  },
  {
    id: 'early-vitality-32-36', fromLevel: 32, toLevel: 36,
    allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
    description: 'Levels 32-36: put all five points into Vitality each level for 3 life per point.',
    derived: true, sources: vitSources,
  },
  {
    id: 'early-dexterity-37', fromLevel: 37, toLevel: 37,
    allocation: { strength: 0, dexterity: 5, vitality: 0, energy: 0 },
    description: 'Level 37: put all five points into Dexterity for 55 total Dexterity.',
    derived: true, sources: [normal(233), d2data()],
  },
  {
    id: 'early-dex-vit-38', fromLevel: 38, toLevel: 38,
    allocation: { strength: 0, dexterity: 4, vitality: 1, energy: 0 },
    description: 'Level 38: put four points into Dexterity and one into Vitality for 59 total Dexterity, covering Quhab 57/57 and finishing the Dexterity target.',
    derived: true, sources: [normal(233), d2data()],
  },
  {
    id: 'early-vitality-39-45', fromLevel: 39, toLevel: 45,
    allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
    description: 'Levels 39-45: put all five points into Vitality each level for 3 life per point.',
    derived: true, sources: vitSources,
  },
  {
    id: 'early-strength-46', fromLevel: 46, toLevel: 46,
    allocation: { strength: 5, dexterity: 0, vitality: 0, energy: 0 },
    description: "Level 46: put all five points into Strength for 70 total Strength for Sigon's Sabot at 70 Strength.",
    derived: true, sources: [rotwNormal(6225), d2data()],
  },
  {
    id: 'early-vitality-47', fromLevel: 47, toLevel: 47,
    allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
    description: 'Level 47: put all five points into Vitality for 3 life per point.',
    derived: true, sources: vitSources,
  },
  {
    id: 'early-strength-48', fromLevel: 48, toLevel: 48,
    allocation: { strength: 5, dexterity: 0, vitality: 0, energy: 0 },
    description: 'Level 48: put all five points into Strength for 75 total Strength and gear headroom.',
    derived: true, sources: gearSources,
  },
  {
    id: 'early-vitality-49', fromLevel: 49, toLevel: 49,
    allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
    description: 'Level 49: put all five points into Vitality for 3 life per point.',
    derived: true, sources: vitSources,
  },
  {
    id: 'early-strength-50', fromLevel: 50, toLevel: 50,
    allocation: { strength: 5, dexterity: 0, vitality: 0, energy: 0 },
    description: 'Level 50: put all five points into Strength for 80 total Strength and headroom for Honor in a Twin Axe.',
    derived: true, sources: [rotwNightmare(2208), d2data()],
  },
  {
    id: 'early-vitality-51', fromLevel: 51, toLevel: 51,
    allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
    description: 'Level 51: put all five points into Vitality for 3 life per point.',
    derived: true, sources: vitSources,
  },
  {
    id: 'early-strength-52', fromLevel: 52, toLevel: 52,
    allocation: { strength: 5, dexterity: 0, vitality: 0, energy: 0 },
    description: 'Level 52: put all five points into Strength for 85 total Strength for a Twin Axe base of 85 Strength for Honor.',
    derived: true, sources: [rotwNightmare(2208), d2data()],
  },
  {
    id: 'early-vitality-53', fromLevel: 53, toLevel: 53,
    allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
    description: 'Level 53: put all five points into Vitality for 3 life per point.',
    derived: true, sources: vitSources,
  },
  {
    id: 'early-strength-54', fromLevel: 54, toLevel: 54,
    allocation: { strength: 5, dexterity: 0, vitality: 0, energy: 0 },
    description: 'Level 54: put all five points into Strength for 90 total Strength and headroom for Battle Boots.',
    derived: true, sources: gearSources,
  },
  {
    id: 'early-vitality-55', fromLevel: 55, toLevel: 55,
    allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
    description: 'Level 55: put all five points into Vitality for 3 life per point.',
    derived: true, sources: vitSources,
  },
  {
    id: 'early-strength-56', fromLevel: 56, toLevel: 56,
    allocation: { strength: 5, dexterity: 0, vitality: 0, energy: 0 },
    description: "Level 56: put all five points into Strength for 95 total Strength for Battle Boots at 95 Strength and War Traveler or Aldur's Advance.",
    derived: true, sources: gearSources,
  },
  {
    id: 'early-vitality-57', fromLevel: 57, toLevel: 57,
    allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
    description: 'Level 57: put all five points into Vitality for 3 life per point.',
    derived: true, sources: vitSources,
  },
  {
    id: 'early-strength-58', fromLevel: 58, toLevel: 58,
    allocation: { strength: 5, dexterity: 0, vitality: 0, energy: 0 },
    description: 'Level 58: put all five points into Strength for 100 total Strength and gear headroom.',
    derived: true, sources: gearSources,
  },
  {
    id: 'early-vitality-59', fromLevel: 59, toLevel: 59,
    allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
    description: 'Level 59: put all five points into Vitality for 3 life per point.',
    derived: true, sources: vitSources,
  },
  {
    id: 'early-str-vit-60', fromLevel: 60, toLevel: 60,
    allocation: { strength: 2, dexterity: 0, vitality: 3, energy: 0 },
    description: 'Level 60: put two points into Strength and three into Vitality for 102 total Strength, finishing the Strength target.',
    derived: true, sources: gearSources,
  },
  {
    id: 'early-vitality-61-74', fromLevel: 61, toLevel: 74,
    allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
    description: 'Levels 61-74: put all five points into Vitality each level for 3 life per point; at level 74 you have 370 points including the 5 Normal Lam Esen points.',
    derived: true, sources: vitSources,
  },
]

export const LATE_STAT_RULES: StatRule[] = [
  {
    id: 'late-vitality-75', fromLevel: 75, toLevel: 75,
    allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
    description: 'Level 75: put the five level-up points into Vitality, reaching 82 Strength, 39 Dexterity and 254 Vitality allocated for 375 points including Normal Lam Esen.',
    derived: true, sources: [maxroll(), d2data()],
  },
]
