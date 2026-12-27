import type { Source } from './types'
import { CUBE_RECIPE_SOURCE, RUNEWORD_LEVEL_SOURCE } from './sources'

export const BASE_GUIDE_POINTS: string[] = [
  'Only white or grey normal or superior bases work. Magic, Rare, Set and Unique items cannot become runewords, and the socket count must match the rune count exactly.',
  "Larzuk's socket quest (Act V, Siege on Harrogath) always gives the maximum number of sockets for a white or grey item of that item level. Save it for the base you actually need.",
  'Horadric Cube socket recipes: normal weapon + Ral + Amn + Perfect Amethyst; normal body armor + Tal + Thul + Perfect Topaz; normal helm + Ral + Thul + Perfect Sapphire; normal shield + Tal + Amn + Perfect Ruby. The cube rolls a random socket count up to the item maximum, so it can fail to give the max (about a 50% chance at the maximum sockets for a 4-socket item).',
  'To remove runes from a socketed item, use a Hel rune + Scroll of Town Portal. This destroys the socketed runes and gems.',
]

export const BASE_GUIDE_SOURCES: Source[] = [RUNEWORD_LEVEL_SOURCE, CUBE_RECIPE_SOURCE]
