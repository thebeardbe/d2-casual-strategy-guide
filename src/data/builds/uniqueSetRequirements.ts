import type { SourceRef } from './types'
import {
  D2DATA_SOURCE_ID,
  D2DATA_SOURCE_URL,
  formatRequirementValues,
} from './itemRequirements'

/** d2data source files used for the unique and set item values below. */
export const UNIQUE_SET_DATA_URLS = {
  unique: 'https://raw.githubusercontent.com/blizzhackers/d2data/master/json/uniqueitems.json',
  set: 'https://raw.githubusercontent.com/blizzhackers/d2data/master/json/setitems.json',
} as const

export const UNIQUE_SET_DATA_SOURCE: SourceRef = {
  sourceId: D2DATA_SOURCE_ID,
  note: `Unique and set item level requirements and base item Strength/Dexterity from blizzhackers d2data (${D2DATA_SOURCE_URL}).`,
}

export interface UniqueSetItemRequirement {
  kind: 'unique' | 'set'
  /** Base item name from d2data armor.json or weapons.json. */
  base: string
  /** Base item reqstr from d2data. */
  reqstr: number
  /** Base item reqdex from d2data. */
  reqdex: number
  /** Unique or set item level requirement from d2data lvl req. */
  levelreq: number
}

/**
 * Local subset of d2data uniqueitems.json and setitems.json for items referenced
 * in the Trap Assassin endgame gear list. Values are copied from the source files
 * above, not guessed.
 */
export const UNIQUE_SET_ITEMS: Record<string, UniqueSetItemRequirement> = {
  Wizardspike: { kind: 'unique', base: 'Bone Knife', reqstr: 38, reqdex: 75, levelreq: 61 },
  Stormshield: { kind: 'unique', base: 'Monarch', reqstr: 156, reqdex: 0, levelreq: 73 },
  'Peasant Crown': { kind: 'unique', base: 'War Hat', reqstr: 20, reqdex: 0, levelreq: 28 },
  Tarnhelm: { kind: 'unique', base: 'Skull Cap', reqstr: 15, reqdex: 0, levelreq: 15 },
  'Harlequin Crest': { kind: 'unique', base: 'Shako', reqstr: 50, reqdex: 0, levelreq: 62 },
  "Griffon's Eye": { kind: 'unique', base: 'Diadem', reqstr: 0, reqdex: 0, levelreq: 76 },
  'Crown of Ages': { kind: 'unique', base: 'Corona', reqstr: 174, reqdex: 0, levelreq: 82 },
  'Veil of Steel': { kind: 'unique', base: 'Spired Helm', reqstr: 192, reqdex: 0, levelreq: 73 },
  'Lidless Wall': { kind: 'unique', base: 'Grim Shield', reqstr: 58, reqdex: 0, levelreq: 41 },
  "Skullder's Ire": { kind: 'unique', base: 'Russet Armor', reqstr: 97, reqdex: 0, levelreq: 42 },
  'Skin of the Vipermagi': { kind: 'unique', base: 'Serpentskin Armor', reqstr: 43, reqdex: 0, levelreq: 29 },
  Bloodfist: { kind: 'unique', base: 'Heavy Gloves', reqstr: 0, reqdex: 0, levelreq: 9 },
  'Chance Guards': { kind: 'unique', base: 'Chain Gloves', reqstr: 25, reqdex: 0, levelreq: 15 },
  'Laying of Hands': { kind: 'set', base: 'Bramble Mitts', reqstr: 50, reqdex: 0, levelreq: 63 },
  "Trang-Oul's Claws": { kind: 'set', base: 'Heavy Bracers', reqstr: 58, reqdex: 0, levelreq: 45 },
  Magefist: { kind: 'unique', base: 'Light Gauntlets', reqstr: 45, reqdex: 0, levelreq: 23 },
  Goldwrap: { kind: 'unique', base: 'Heavy Belt', reqstr: 45, reqdex: 0, levelreq: 27 },
  'String of Ears': { kind: 'unique', base: 'Demonhide Sash', reqstr: 20, reqdex: 0, levelreq: 29 },
  "Verdungo's Hearty Cord": { kind: 'unique', base: 'Mithril Coil', reqstr: 106, reqdex: 0, levelreq: 63 },
  'Arachnid Mesh': { kind: 'unique', base: 'Spiderweb Sash', reqstr: 50, reqdex: 0, levelreq: 80 },
  "Hsarus' Iron Heel": { kind: 'set', base: 'Chain Boots', reqstr: 30, reqdex: 0, levelreq: 3 },
  Waterwalk: { kind: 'unique', base: 'Sharkskin Boots', reqstr: 47, reqdex: 0, levelreq: 32 },
  "Natalya's Soul": { kind: 'set', base: 'Mesh Boots', reqstr: 65, reqdex: 0, levelreq: 25 },
  'Sandstorm Trek': { kind: 'unique', base: 'Scarabshell Boots', reqstr: 91, reqdex: 0, levelreq: 64 },
  "Aldur's Advance": { kind: 'set', base: 'Battle Boots', reqstr: 95, reqdex: 0, levelreq: 45 },
  'War Traveler': { kind: 'unique', base: 'Battle Boots', reqstr: 95, reqdex: 0, levelreq: 42 },
  "Mara's Kaleidoscope": { kind: 'unique', base: 'Amulet', reqstr: 0, reqdex: 0, levelreq: 67 },
  'Raven Frost': { kind: 'unique', base: 'Ring', reqstr: 0, reqdex: 0, levelreq: 45 },
  'Stone of Jordan': { kind: 'unique', base: 'Ring', reqstr: 0, reqdex: 0, levelreq: 29 },
  "Bul-Kathos' Wedding Band": { kind: 'unique', base: 'Ring', reqstr: 0, reqdex: 0, levelreq: 58 },
  "Gheed's Fortune": { kind: 'unique', base: 'Charm', reqstr: 0, reqdex: 0, levelreq: 62 },
  'Hellfire Torch': { kind: 'unique', base: 'Charm', reqstr: 0, reqdex: 0, levelreq: 75 },
  Annihilus: { kind: 'unique', base: 'Charm', reqstr: 0, reqdex: 0, levelreq: 70 },
  'Crack of the Heavens': { kind: 'unique', base: 'Charm', reqstr: 0, reqdex: 0, levelreq: 75 },
  'Kelpie Snare': { kind: 'unique', base: 'Fuscina', reqstr: 77, reqdex: 25, levelreq: 33 },
  Rockstopper: { kind: 'unique', base: 'Sallet', reqstr: 43, reqdex: 0, levelreq: 31 },
  "Tal Rasha's Horadric Crest": { kind: 'set', base: 'Death Mask', reqstr: 55, reqdex: 0, levelreq: 66 },
  "Andariel's Visage": { kind: 'unique', base: 'Demonhead', reqstr: 102, reqdex: 0, levelreq: 83 },
}

export interface UniqueSetRequirement {
  requirement: string
  base: string
  requiredStrength?: number
  requiredDexterity?: number
}

function itemText(item: UniqueSetItemRequirement, levelOverride?: number): string {
  return formatRequirementValues(
    item.reqstr,
    item.reqdex,
    levelOverride ?? item.levelreq,
  )
}

function lookupItem(name: string): UniqueSetItemRequirement {
  const item = UNIQUE_SET_ITEMS[name]
  if (!item) throw new Error(`Unknown unique or set item requirement: ${name}`)
  return item
}

/** Requirement text for one unique/set item or a list of alternative items. */
export function uniqueSetRequirement(
  names: string | string[],
  levelOverride?: number,
): UniqueSetRequirement {
  const itemNames = Array.isArray(names) ? names : [names]
  const items = itemNames.map((name) => ({
    name,
    item: lookupItem(name),
  }))
  const requirement = items
    .map(({ name, item }) =>
      items.length === 1 ? itemText(item, levelOverride) : `${name}: ${itemText(item, levelOverride)}`,
    )
    .join('; ')
  const first = items[0].item
  const base = items.length === 1 ? first.base : items.map(({ name, item }) => `${name} (${item.base})`).join('; ')
  return {
    requirement,
    base,
    ...(items.length === 1
      ? { requiredStrength: first.reqstr, requiredDexterity: first.reqdex }
      : {}),
  }
}
