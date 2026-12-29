import type { EndgameGearSlot } from '../types'
import { OFFHAND, WEAPON, WEAPON_SWAP, MERC_WEAPON } from './endgameGearWeapons'
import { BELT, BOOTS, BODY, GLOVES, HELM, MERC_ARMOR, MERC_HELM } from './endgameGearArmor'
import { AMULET, CHARMS, RINGS } from './endgameGearJewelry'

export const PLAYER_GEAR: EndgameGearSlot[] = [
  WEAPON,
  OFFHAND,
  HELM,
  BODY,
  GLOVES,
  BELT,
  BOOTS,
  AMULET,
  RINGS,
  CHARMS,
  WEAPON_SWAP,
]

export const MERC_GEAR: EndgameGearSlot[] = [MERC_WEAPON, MERC_ARMOR, MERC_HELM]
