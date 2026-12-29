import type { EndgameGearOption, EndgameGearSlot, GearSlot, GearTier, SourceRef } from '../types'
import { SOURCE, src } from './sources'
import { baseRequirement, runewordRequirement } from '../itemRequirements'
import { uniqueSetRequirement } from '../uniqueSetRequirements'
import { findRunewordById } from '../../runes/runewords'

export const maxroll = () => src(SOURCE.maxrollPS)
export const normal = (at: number) => src(SOURCE.scNormal, at)
export const nightmare = (at: number) => src(SOURCE.scNightmare, at)
export const hell = (at: number) => src(SOURCE.scHell, at)
export const rotwNormal = (at: number) => src(SOURCE.rotwNormal, at)
export const rotwNightmare = (at: number) => src(SOURCE.rotwNightmare, at)
export const rotwHell = (at: number) => src(SOURCE.rotwHell, at)
export const d2data = () => src(SOURCE.d2data)

export interface OptExtra {
  base?: string
  runewordId?: string
  requirement?: string
  sockets?: number
  unique?: string | string[]
  itemLevel?: number
  requiredStrength?: number
  requiredDexterity?: number
}

export function opt(
  tier: GearTier,
  item: string,
  why: string,
  sources: SourceRef[],
  extra?: OptExtra,
): EndgameGearOption {
  const sockets =
    extra?.sockets ?? (extra?.runewordId ? findRunewordById(extra.runewordId)?.sockets : undefined)
  let requirement: { requirement: string; requiredStrength?: number; requiredDexterity?: number }
  if (extra?.requirement) {
    requirement = { requirement: extra.requirement }
  } else if (extra?.unique) {
    requirement = uniqueSetRequirement(extra.unique, extra.itemLevel)
  } else if (extra?.runewordId) {
    requirement = runewordRequirement(extra.base, extra.runewordId, sockets)
  } else if (extra?.base) {
    requirement = baseRequirement(
      extra.base,
      sockets,
      extra.itemLevel !== undefined ? { levelOverride: extra.itemLevel } : {},
    )
  } else {
    requirement = { requirement: 'No single base is pinned; use the base you find.' }
  }
  const requiredStrength = extra?.requiredStrength ?? requirement.requiredStrength
  const requiredDexterity = extra?.requiredDexterity ?? requirement.requiredDexterity
  return {
    tier,
    item,
    ...(extra?.base ? { base: extra.base } : {}),
    ...(extra?.runewordId ? { runewordId: extra.runewordId } : {}),
    ...(sockets !== undefined ? { sockets } : {}),
    why,
    requirement: requirement.requirement,
    ...(requiredStrength !== undefined ? { requiredStrength } : {}),
    ...(requiredDexterity !== undefined ? { requiredDexterity } : {}),
    sources,
  }
}

export function slot(slotId: GearSlot, label: string, options: EndgameGearOption[]): EndgameGearSlot {
  return { slot: slotId, label, options }
}

export const noReq = 'No Strength or Dexterity requirement.'
export const craftedReq = 'Crafted item: no Strength or Dexterity requirement.'

