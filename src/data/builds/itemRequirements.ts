import type { SourceRef } from './types'

export const D2DATA_SOURCE_URL = 'https://github.com/blizzhackers/d2data'
export const D2DATA_SOURCE_ID = 'd2data'

export interface ItemRequirement {
  /** Strength required by the base item, from d2data reqstr. */
  reqstr: number
  /** Dexterity required by the base item, from d2data reqdex. */
  reqdex: number
  /** Character level required by the base item, from d2data levelreq. */
  levelreq: number
  /** Maximum sockets from d2data gemsockets, for armor, helms and shields. */
  gemsockets?: number
}

export const ITEM_REQUIREMENTS: Record<string, ItemRequirement> = {
  Scimitar: { reqstr: 0, reqdex: 21, levelreq: 0 },
  Scepter: { reqstr: 25, reqdex: 0, levelreq: 0 },
  'Crystal Sword': { reqstr: 43, reqdex: 0, levelreq: 0 },
  'Broad Sword': { reqstr: 48, reqdex: 0, levelreq: 0 },
  'Long Sword': { reqstr: 55, reqdex: 39, levelreq: 0 },
  Naga: { reqstr: 121, reqdex: 0, levelreq: 25 },
  'Phase Blade': { reqstr: 25, reqdex: 136, levelreq: 54 },
  'Berserker Axe': { reqstr: 138, reqdex: 59, levelreq: 64 },
  Bill: { reqstr: 95, reqdex: 0, levelreq: 25 },
  Flail: { reqstr: 41, reqdex: 35, levelreq: 0 },
  'Battle Staff': { reqstr: 0, reqdex: 0, levelreq: 0 },
  'Quilted Armor': { reqstr: 12, reqdex: 0, levelreq: 0, gemsockets: 2 },
  'Leather Armor': { reqstr: 15, reqdex: 0, levelreq: 0, gemsockets: 2 },
  'Hard Leather Armor': { reqstr: 20, reqdex: 0, levelreq: 0, gemsockets: 2 },
  'Studded Leather': { reqstr: 27, reqdex: 0, levelreq: 0, gemsockets: 2 },
  'Ring Mail': { reqstr: 36, reqdex: 0, levelreq: 0, gemsockets: 3 },
  'Breast Plate': { reqstr: 30, reqdex: 0, levelreq: 0, gemsockets: 3 },
  'Light Plate': { reqstr: 41, reqdex: 0, levelreq: 0, gemsockets: 3 },
  'Mage Plate': { reqstr: 55, reqdex: 0, levelreq: 25, gemsockets: 3 },
  'Dusk Shroud': { reqstr: 77, reqdex: 0, levelreq: 49, gemsockets: 4 },
  Wyrmhide: { reqstr: 84, reqdex: 0, levelreq: 50, gemsockets: 4 },
  'Scarab Husk': { reqstr: 95, reqdex: 0, levelreq: 51, gemsockets: 4 },
  'Wire Fleece': { reqstr: 111, reqdex: 0, levelreq: 53, gemsockets: 4 },
  'Archon Plate': { reqstr: 103, reqdex: 0, levelreq: 63, gemsockets: 4 },
  Cap: { reqstr: 0, reqdex: 0, levelreq: 0, gemsockets: 2 },
  'Skull Cap': { reqstr: 15, reqdex: 0, levelreq: 0, gemsockets: 2 },
  Helm: { reqstr: 26, reqdex: 0, levelreq: 0, gemsockets: 2 },
  Mask: { reqstr: 23, reqdex: 0, levelreq: 0, gemsockets: 3 },
  'Full Helm': { reqstr: 41, reqdex: 0, levelreq: 0, gemsockets: 2 },
  'Great Helm': { reqstr: 63, reqdex: 0, levelreq: 0, gemsockets: 3 },
  'Bone Helm': { reqstr: 25, reqdex: 0, levelreq: 0, gemsockets: 2 },
  Crown: { reqstr: 55, reqdex: 0, levelreq: 0, gemsockets: 3 },
  'Winged Helm': { reqstr: 115, reqdex: 0, levelreq: 25, gemsockets: 3 },
  Casque: { reqstr: 59, reqdex: 0, levelreq: 25, gemsockets: 2 },
  Targe: { reqstr: 16, reqdex: 0, levelreq: 3, gemsockets: 4 },
  Rondache: { reqstr: 26, reqdex: 0, levelreq: 6, gemsockets: 4 },
  'Heraldic Shield': { reqstr: 40, reqdex: 0, levelreq: 12, gemsockets: 4 },
  'Aerin Shield': { reqstr: 50, reqdex: 0, levelreq: 15, gemsockets: 4 },
  'Crown Shield': { reqstr: 65, reqdex: 0, levelreq: 18, gemsockets: 4 },
  'Akaran Targe': { reqstr: 44, reqdex: 0, levelreq: 26, gemsockets: 4 },
  'Akaran Rondache': { reqstr: 59, reqdex: 0, levelreq: 30, gemsockets: 4 },
  'Protector Shield': { reqstr: 69, reqdex: 0, levelreq: 34, gemsockets: 4 },
  'Gilded Shield': { reqstr: 89, reqdex: 0, levelreq: 38, gemsockets: 4 },
  'Royal Shield': { reqstr: 114, reqdex: 0, levelreq: 41, gemsockets: 4 },
  'Sacred Targe': { reqstr: 86, reqdex: 0, levelreq: 47, gemsockets: 4 },
  'Sacred Rondache': { reqstr: 109, reqdex: 0, levelreq: 52, gemsockets: 4 },
  'Ancient Shield': { reqstr: 110, reqdex: 0, levelreq: 25, gemsockets: 3 },
  'Zakarum Shield': { reqstr: 142, reqdex: 0, levelreq: 61, gemsockets: 4 },
  'Vortex Shield': { reqstr: 148, reqdex: 0, levelreq: 66, gemsockets: 4 },
}

export const ITEM_REQUIREMENTS_SOURCE: SourceRef = {
  sourceId: D2DATA_SOURCE_ID,
  note: 'Base item reqstr, reqdex, levelreq and gemsockets values from blizzhackers d2data.',
}

export function getItemRequirement(name: string): ItemRequirement {
  const requirement = ITEM_REQUIREMENTS[name]
  if (!requirement) throw new Error(`Unknown base item requirement: ${name}`)
  return requirement
}

const FIXED_SHORT_NAMES: Record<string, string> = {
  'Quilted Armor': 'Quilted',
  'Leather Armor': 'Leather',
  'Hard Leather Armor': 'Hard Leather',
  'Studded Leather': 'Studded',
  'Heraldic Shield': 'Heraldic',
  'Aerin Shield': 'Aerin',
}

function shortName(name: string): string {
  return FIXED_SHORT_NAMES[name] ?? name
}

export function formatItemRequirement(name: string, includeLevel = true): string {
  const item = getItemRequirement(name)
  const parts: string[] = []
  if (item.reqstr > 0) parts.push(`${item.reqstr} Str`)
  if (item.reqdex > 0) parts.push(`${item.reqdex} Dex`)
  if (includeLevel && item.levelreq > 0) parts.push(`level ${item.levelreq}`)
  return parts.length > 0 ? parts.join(' / ') : 'No Str or Dex requirement'
}

function varies(names: string[]): string {
  const parts = names.map((name) => `${shortName(name)} ${getItemRequirement(name).reqstr}`)
  return `Base varies: ${parts.join(', ')} Str`
}

function variesWithLevels(names: string[]): string {
  const parts = names.map((name) => {
    const item = getItemRequirement(name)
    const level = item.levelreq > 0 ? ` / level ${item.levelreq}` : ''
    return `${shortName(name)} ${item.reqstr} Str${level}`
  })
  return `Base varies: ${parts.join(', ')}`
}

const BODY_BASES_BY_SOCKETS: Record<number, string[]> = {
  2: ['Quilted Armor', 'Leather Armor', 'Hard Leather Armor', 'Studded Leather', 'Ring Mail'],
  3: ['Breast Plate', 'Ring Mail', 'Light Plate', 'Mage Plate'],
  4: ['Dusk Shroud', 'Wyrmhide', 'Scarab Husk', 'Archon Plate', 'Wire Fleece'],
}
const HELM_BASES_BY_SOCKETS: Record<number, string[]> = {
  2: ['Cap', 'Skull Cap', 'Bone Helm', 'Helm', 'Full Helm'],
  3: ['Mask', 'Crown', 'Great Helm', 'Winged Helm'],
}
const SHIELD_BASES = [
  'Targe',
  'Rondache',
  'Heraldic Shield',
  'Aerin Shield',
  'Akaran Targe',
  'Akaran Rondache',
  'Sacred Targe',
]
export const BODY_ARMOR_BASE_VARIES = varies(BODY_BASES_BY_SOCKETS[2])
export const HELM_BASE_VARIES = varies(HELM_BASES_BY_SOCKETS[2])
export const PALADIN_SHIELD_BASE_VARIES = paladinShieldRequirement(4)
export const SWORD_BASE_VARIES = 'Base varies: Crystal Sword 43, Broad Sword 48, Long Sword 55 Str / 39 Dex'
export const SWORD_AXE_POLEARM_BASE_VARIES =
  'Base varies: Crystal Sword 43, Broad Sword 48, Long Sword 55 Str / 39 Dex; axe or polearm alternatives such as Bill 95 Str / level 25'
export const MELEE_BASE_VARIES = 'Base varies: Flail 41 Str / 35 Dex, Naga 121 Str / level 25'
export const POLEARM_BASE_VARIES = 'Base varies: Bill 95 Str / level 25'

function bodyArmorRequirement(sockets: number): string {
  if (sockets === 2) return BODY_ARMOR_BASE_VARIES
  const names = BODY_BASES_BY_SOCKETS[sockets] ?? BODY_BASES_BY_SOCKETS[2]
  const parts = names.map((name) => `${shortName(name)} ${getItemRequirement(name).reqstr}`)
  return `Base varies for ${sockets} sockets: ${parts.join(', ')} Str`
}

function helmRequirement(sockets: number): string {
  if (sockets === 2) return HELM_BASE_VARIES
  const names = HELM_BASES_BY_SOCKETS[sockets] ?? HELM_BASES_BY_SOCKETS[2]
  const parts = names.map((name) => `${shortName(name)} ${getItemRequirement(name).reqstr}`)
  return `Base varies for ${sockets} sockets: ${parts.join(', ')} Str`
}

function paladinShieldRequirement(sockets?: number): string {
  const socketText = sockets ? `${sockets}-socket Paladin shield` : 'Paladin shield'
  return `${socketText} bases (all Paladin shields have 4 sockets and base level applies): ${variesWithLevels(SHIELD_BASES).replace('Base varies: ', '')}`
}

function socketCountFromBase(base: string): number | undefined {
  const matches = [...base.matchAll(/(\d+)-socket/g)]
  if (matches.length === 0) return undefined
  return Math.max(...matches.map((match) => Number(match[1])))
}

const SINGLE_BASE_ALIASES: Record<string, string> = {
  '2-socket Scimitar': 'Scimitar',
  'Ethereal Berserker Axe': 'Berserker Axe',
}

function singleBaseName(base: string): string | undefined {
  if (ITEM_REQUIREMENTS[base]) return base
  const alias = SINGLE_BASE_ALIASES[base]
  if (alias) return alias
  const socketed = base.match(/^[2345]-socket (.+)$/)
  const socketedBase = socketed?.[1]
  if (socketedBase) {
    if (ITEM_REQUIREMENTS[socketedBase]) return socketedBase
    if (SINGLE_BASE_ALIASES[socketedBase]) return SINGLE_BASE_ALIASES[socketedBase]
  }
  return undefined
}

export interface BaseRequirement {
  requirement: string
  requiredStrength?: number
  requiredDexterity?: number
}

export function baseRequirement(base: string, sockets?: number): BaseRequirement {
  const single = singleBaseName(base)
  if (single) {
    const item = getItemRequirement(single)
    return {
      requirement: formatItemRequirement(single),
      requiredStrength: item.reqstr,
      requiredDexterity: item.reqdex,
    }
  }
  const neededSockets = sockets ?? socketCountFromBase(base)
  if (/body armor/i.test(base)) {
    return { requirement: bodyArmorRequirement(neededSockets ?? 2) }
  }
  if (/helm/i.test(base)) {
    return { requirement: helmRequirement(neededSockets ?? 2) }
  }
  if (/paladin shield/i.test(base)) {
    return { requirement: paladinShieldRequirement(neededSockets) }
  }
  if (/sword/i.test(base) && /polearm/i.test(base)) {
    return { requirement: SWORD_AXE_POLEARM_BASE_VARIES }
  }
  if (/polearm/i.test(base)) return { requirement: POLEARM_BASE_VARIES }
  if (/sword, axe or mace/i.test(base)) return { requirement: MELEE_BASE_VARIES }
  if (/sword/i.test(base)) return { requirement: SWORD_BASE_VARIES }
  if (/melee weapon/i.test(base)) return { requirement: MELEE_BASE_VARIES }
  if (/staff with teleport/i.test(base)) {
    return {
      requirement: `${formatItemRequirement('Battle Staff')}; shop staves need level 24 for Teleport charges`,
    }
  }
  return { requirement: 'No single base is pinned; use the base you find.' }
}
