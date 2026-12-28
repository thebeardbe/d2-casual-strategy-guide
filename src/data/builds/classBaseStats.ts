import type { ClassId } from '../runes/types'
import type { StatAllocation } from './types'
import { D2DATA_SOURCE_ID, D2DATA_SOURCE_URL } from './itemRequirements'

export const CLASS_BASE_STATS: Record<ClassId, StatAllocation> = {
  amazon: { strength: 20, dexterity: 25, vitality: 20, energy: 15 },
  assassin: { strength: 20, dexterity: 20, vitality: 20, energy: 25 },
  barbarian: { strength: 30, dexterity: 20, vitality: 25, energy: 10 },
  druid: { strength: 15, dexterity: 20, vitality: 25, energy: 20 },
  necromancer: { strength: 15, dexterity: 25, vitality: 15, energy: 25 },
  paladin: { strength: 25, dexterity: 20, vitality: 25, energy: 15 },
  sorceress: { strength: 10, dexterity: 25, vitality: 10, energy: 35 },
  warlock: { strength: 15, dexterity: 20, vitality: 25, energy: 20 },
}

export const CLASS_BASE_STATS_SOURCE_URL = D2DATA_SOURCE_URL
export const CLASS_BASE_STATS_SOURCE_ID = D2DATA_SOURCE_ID

export function baseStatsFor(classId: ClassId): StatAllocation {
  return { ...CLASS_BASE_STATS[classId] }
}
