import type { EndgameGearOption, EndgameGearSlot, GearSlot, GearTier, SourceRef } from '../types'
import { baseRequirement, runewordRequirement } from '../itemRequirements'
import { uniqueSetRequirement } from '../uniqueSetRequirements'
import { findRunewordById } from '../../runes/runewords'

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
  const req = extra?.unique
    ? uniqueSetRequirement(extra.unique, extra.itemLevel)
    : extra?.requirement
      ? { requirement: extra.requirement }
      : extra?.runewordId
        ? runewordRequirement(extra.base, extra.runewordId, sockets)
        : extra?.base
          ? baseRequirement(
              extra.base,
              sockets,
              extra.itemLevel !== undefined ? { levelOverride: extra.itemLevel } : {},
            )
          : (() => {
              throw new Error(`Missing requirement data for ${item}`)
            })()
  const requiredStrength = extra?.requiredStrength ?? req.requiredStrength
  const requiredDexterity = extra?.requiredDexterity ?? req.requiredDexterity
  return {
    tier,
    item,
    ...(extra?.base ? { base: extra.base } : {}),
    ...(extra?.runewordId ? { runewordId: extra.runewordId } : {}),
    ...(sockets !== undefined ? { sockets } : {}),
    why,
    requirement: req.requirement,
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
export const charmReq = 'Charm: no Strength or Dexterity requirement.'
