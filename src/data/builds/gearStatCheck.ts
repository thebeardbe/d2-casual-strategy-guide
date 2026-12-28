import type { GearMilestone, StatAllocation } from './types'
import { getItemRequirement } from './itemRequirements'
import { findRunewordById } from '../runes/runewords'

type BaseEntry = readonly [name: string, reqstr: number]

const BODY_BASES: Record<number, readonly BaseEntry[]> = {
  2: [
    ['Quilted', 12],
    ['Leather', 15],
    ['Hard Leather', 20],
    ['Studded', 27],
    ['Ring Mail', 36],
  ],
  3: [
    ['Breast Plate', 30],
    ['Ring Mail', 36],
    ['Light Plate', 41],
    ['Mage Plate', 55],
  ],
  4: [
    ['Dusk Shroud', 77],
    ['Wyrmhide', 84],
    ['Scarab Husk', 95],
    ['Archon Plate', 103],
    ['Wire Fleece', 111],
  ],
}

const HELM_BASES: Record<number, readonly BaseEntry[]> = {
  2: [
    ['Cap', 0],
    ['Skull Cap', 15],
    ['Bone Helm', 25],
    ['Helm', 26],
    ['Full Helm', 41],
  ],
  3: [
    ['Mask', 23],
    ['Crown', 55],
    ['Great Helm', 63],
    ['Winged Helm', 115],
  ],
}

const SHIELD_BASES = [
  ['Targe', 16, 3],
  ['Rondache', 26, 6],
  ['Heraldic', 40, 12],
  ['Akaran Targe', 44, 26],
  ['Aerin', 50, 15],
  ['Akaran Rondache', 59, 30],
  ['Sacred Targe', 86, 47],
] as const

function fixedStatCheck(
  level: number,
  stats: StatAllocation,
  needStr: number,
  needDex: number,
): string {
  const needs: string[] = []
  if (needStr > 0) needs.push(`${needStr} Strength`)
  if (needDex > 0) needs.push(`${needDex} Dexterity`)
  if (needs.length === 0) {
    return `At level ${level} there is no Strength or Dexterity requirement.`
  }
  const needText = needs.join(' and ')
  const strShort = Math.max(0, needStr - stats.strength)
  const dexShort = Math.max(0, needDex - stats.dexterity)
  if (strShort === 0 && dexShort === 0) {
    return `At level ${level} your planned stats are ${stats.strength} Strength and ${stats.dexterity} Dexterity, which meets ${needText}.`
  }
  const moves: string[] = []
  if (strShort > 0) {
    moves.push(`${strShort} ${strShort === 1 ? 'point' : 'points'} from Vitality into Strength`)
  }
  if (dexShort > 0) {
    moves.push(`${dexShort} ${dexShort === 1 ? 'point' : 'points'} from Vitality into Dexterity`)
  }
  return `At level ${level} your planned stats are ${stats.strength} Strength and ${stats.dexterity} Dexterity, short of ${needText}. Move ${moves.join(' and ')}.`
}

function neededSockets(entry: GearMilestone): number | undefined {
  if (entry.sockets !== undefined) return entry.sockets
  const matches = [...(entry.base ?? '').matchAll(/(\d+)-socket/g)]
  if (matches.length > 0) {
    return Math.max(...matches.map((match) => Number(match[1])))
  }
  if (entry.runewordId) return findRunewordById(entry.runewordId)?.sockets
  return undefined
}

function shieldStatCheck(level: number, stats: StatAllocation, sockets?: number): string {
  const fits = SHIELD_BASES.filter(([, req]) => stats.strength >= req).map(([name]) => name)
  const short = SHIELD_BASES.filter(([, req]) => stats.strength < req)
  const socketCount = sockets ?? 4
  const socketLine = `Paladin shields have 4 sockets in d2data, so a Targe (16 Str, level 3) can hold 4 sockets${socketCount !== 4 ? ` (this runeword needs ${socketCount})` : ''}. Required level also applies: Targe 3, Rondache 6, Heraldic 12, Aerin 15, Akaran Targe 26.`
  if (short.length === 0) {
    return `At level ${level} you have ${stats.strength} Strength, which fits all listed Paladin shield bases including Sacred Targe (86). ${socketLine}`
  }
  const [nextName, nextReq] = short[0]
  const more = short
    .slice(1)
    .map(([name, req]) => `${name} ${req}`)
    .join(', ')
  const fitText = fits.length > 0 ? `fits ${fits.join(', ')}` : 'does not fit the listed low bases'
  const nextMove = nextReq - stats.strength
  const moreText = more ? `; ${more} need more Strength` : ''
  return `At level ${level} you have ${stats.strength} Strength, which ${fitText}. ${nextName} needs ${nextReq} Strength, so move ${nextMove} ${nextMove === 1 ? 'point' : 'points'} from Vitality or use a lower base${moreText}. ${socketLine}`
}

function baseVariesCheck(
  kind: 'body' | 'helm',
  level: number,
  stats: StatAllocation,
  sockets?: number,
): string {
  const socketCount = sockets ?? 2
  const label = kind === 'body' ? 'body armor' : 'helm'
  const source = kind === 'body' ? BODY_BASES : HELM_BASES
  const bases = source[socketCount] ?? source[2]
  const fits = bases.filter(([, req]) => stats.strength >= req).map(([name]) => name)
  const short = bases.filter(([, req]) => stats.strength < req)
  if (short.length === 0) {
    return `At level ${level} you have ${stats.strength} Strength, which fits all listed ${socketCount}-socket ${label} bases.`
  }
  const [nextName, nextReq] = short[0]
  const nextMove = nextReq - stats.strength
  const moveText = `move ${nextMove} ${nextMove === 1 ? 'point' : 'points'} from Vitality or use a lower base`
  if (fits.length === 0) {
    return `At level ${level} you have ${stats.strength} Strength, which does not fit any listed ${socketCount}-socket ${label} base yet. The lowest ${socketCount}-socket ${label} base is ${nextName} at ${nextReq} Strength, so move ${nextMove} ${nextMove === 1 ? 'point' : 'points'} from Vitality into Strength.`
  }
  return `At level ${level} you have ${stats.strength} Strength, which fits ${fits.join(', ')}. ${nextName} needs ${nextReq} Strength, so ${moveText}.`
}

export function statCheckFor(entry: GearMilestone, level: number, stats: StatAllocation): string {
  if (entry.requiredStrength !== undefined || entry.requiredDexterity !== undefined) {
    return fixedStatCheck(level, stats, entry.requiredStrength ?? 0, entry.requiredDexterity ?? 0)
  }
  const base = entry.base ?? ''
  const sockets = neededSockets(entry)
  if (/paladin shield/i.test(base)) return shieldStatCheck(level, stats, sockets)
  if (/body armor/i.test(base)) return baseVariesCheck('body', level, stats, sockets)
  if (/helm/i.test(base)) return baseVariesCheck('helm', level, stats, sockets)
  if (/staff with teleport/i.test(base)) {
    return `At level ${level} there is no Strength or Dexterity requirement; you only need character level 24.`
  }
  if (/sword/i.test(base) && /polearm/i.test(base)) {
    const crystal = getItemRequirement('Crystal Sword')
    const broad = getItemRequirement('Broad Sword')
    const bill = getItemRequirement('Bill')
    return `Low sword or axe bases: Crystal Sword ${crystal.reqstr} Strength, Broad Sword ${broad.reqstr} Strength; a polearm alternative such as a Bill needs ${bill.reqstr} Strength at level ${bill.levelreq}. ${fixedStatCheck(level, stats, crystal.reqstr, 0)}`
  }
  if (/polearm/i.test(base)) {
    const bill = getItemRequirement('Bill')
    return `A Bill base needs ${bill.reqstr} Strength at level ${bill.levelreq}. ${fixedStatCheck(level, stats, bill.reqstr, bill.reqdex)}`
  }
  if (/melee weapon/i.test(base)) {
    const flail = getItemRequirement('Flail')
    const naga = getItemRequirement('Naga')
    return `Flail needs ${flail.reqstr} Strength and ${flail.reqdex} Dexterity; Naga needs ${naga.reqstr} Strength. Choose a base you can equip. ${fixedStatCheck(level, stats, flail.reqstr, flail.reqdex)}`
  }
  if (/sword/i.test(base)) {
    const crystal = getItemRequirement('Crystal Sword')
    const broad = getItemRequirement('Broad Sword')
    const long = getItemRequirement('Long Sword')
    return `Low sword bases: Crystal Sword ${crystal.reqstr} Strength, Broad Sword ${broad.reqstr} Strength, Long Sword ${long.reqstr} Strength and ${long.reqdex} Dexterity. ${fixedStatCheck(level, stats, crystal.reqstr, 0)}`
  }
  return entry.statCheck ?? 'No single base is pinned; choose a base your planned stats can equip.'
}
