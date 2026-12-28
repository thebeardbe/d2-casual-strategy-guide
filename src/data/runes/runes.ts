import type { Rune, RuneBracket, RuneFind, RuneUpgradeRecipe, Source } from './types'
import { CUBE_RECIPE_SOURCE, RUNE_LIST_SOURCE } from './sources'

export { runewordsUsingRune } from './runewords'

const RUNE_SOURCES: Source[] = [RUNE_LIST_SOURCE, CUBE_RECIPE_SOURCE]

function up(count: number, to: string, gem?: string): RuneUpgradeRecipe {
  return gem ? { count, to, gem } : { count, to }
}

function bracketForOrder(order: number): RuneBracket {
  if (order <= 19) return 'low'
  if (order <= 25) return 'mid'
  return 'high'
}

function startsAtFor(order: number): string {
  if (order <= 8) return 'Normal Act I'
  if (order <= 12) return 'Normal Act IV'
  if (order <= 14) return 'Normal Act V'
  if (order <= 16) return 'Nightmare Act I'
  if (order <= 18) return 'Nightmare Act II'
  if (order <= 20) return 'Nightmare Act III'
  if (order <= 22) return 'Nightmare Act IV'
  if (order <= 24) return 'Nightmare Act V'
  if (order <= 26) return 'Hell Act I'
  if (order <= 28) return 'Hell Act II'
  if (order <= 30) return 'Hell Act III'
  if (order <= 32) return 'Hell Act IV'
  return 'Hell Act V'
}

function findForOrder(order: number): RuneFind {
  const startsAt = startsAtFor(order)
  const withStarts = (find: Omit<RuneFind, 'startsAt'>): RuneFind => ({
    ...find,
    startsAt,
  })
  if (order <= 8) {
    return withStarts({
      source: 'The Countess (Act I), Normal',
    })
  }
  if (order <= 16) {
    return withStarts({
      source: 'The Countess (Act I), Nightmare',
    })
  }
  if (order <= 24) {
    return withStarts({
      source: 'The Countess (Act I), Hell',
    })
  }
  if (order === 25) {
    return withStarts({
      source: 'The Countess (Act I), Hell (very rare) or the Hellforge (Hell)',
    })
  }
  if (order <= 28) {
    return withStarts({
      source: 'The Countess (Act I), Hell (very rare)',
    })
  }
  return withStarts({
    source: 'Hell high-level areas',
  })
}

function rune(
  order: number,
  id: string,
  name: string,
  levelRequirement: number | null,
  weapon: string[],
  armor: string[],
  upgrade: RuneUpgradeRecipe | null,
  wastefulUpgrade?: string,
): Rune {
  return {
    id,
    order,
    name,
    levelRequirement,
    bracket: bracketForOrder(order),
    weapon,
    armor,
    upgrade,
    ...(wastefulUpgrade ? { wastefulUpgrade } : {}),
    find: findForOrder(order),
    sources: RUNE_SOURCES,
  }
}

/** All 33 runes in order, with the cube recipe that upgrades each one. */
export const runes: Rune[] = [
  rune(1, 'el', 'El', 11, ['+50 Attack Rating', '+1 to Light Radius'], ['+15 Defense', '+1 to Light Radius'], up(3, 'eld')),
  rune(2, 'eld', 'Eld', 11, ['+75% Damage to Undead', '+50 Attack Rating against Undead'], ['+15% Slower Stamina Drain', '+7% Increased Chance of Blocking'], up(3, 'tir')),
  rune(3, 'tir', 'Tir', 13, ['+2 to Mana after each Kill'], ['+2 to Mana after each Kill'], up(3, 'nef')),
  rune(4, 'nef', 'Nef', 13, ['Knockback'], ['+30 Defense vs. Missile'], up(3, 'eth')),
  rune(5, 'eth', 'Eth', 15, ['-25% Target Defense'], ['Regenerate Mana 15%'], up(3, 'ith')),
  rune(6, 'ith', 'Ith', 15, ['+9 to Maximum Damage'], ['15% Damage Taken Goes to Mana'], up(3, 'tal')),
  rune(7, 'tal', 'Tal', 17, ['+75 Poison Damage over 5 seconds'], ['+30% Poison Resist (+35% on shields)'], up(3, 'ral')),
  rune(8, 'ral', 'Ral', 19, ['Adds 5-30 Fire Damage'], ['+30% Fire Resist (+35% on shields)'], up(3, 'ort')),
  rune(9, 'ort', 'Ort', 21, ['Adds 1-50 Lightning Damage'], ['+30% Lightning Resist (+35% on shields)'], up(3, 'thul')),
  rune(10, 'thul', 'Thul', 23, ['Adds 3-14 Cold Damage (3 second duration)'], ['+30% Cold Resist (+35% on shields)'], up(3, 'amn', 'chipped topaz')),
  rune(11, 'amn', 'Amn', 25, ['7% Life Stolen per Hit'], ['Attacker Takes Damage of 14'], up(3, 'sol', 'chipped amethyst')),
  rune(12, 'sol', 'Sol', 27, ['+9 to Minimum Damage'], ['Damage Reduced by 7'], up(3, 'shael', 'chipped sapphire')),
  rune(13, 'shael', 'Shael', 29, ['20% Increased Attack Speed'], ['+20% Faster Hit Recovery (+20% Faster Block Rate on shields)'], up(3, 'dol', 'chipped ruby')),
  rune(14, 'dol', 'Dol', 31, ['Hit Causes Monster to Flee 25%'], ['Replenish Life +7'], up(3, 'hel', 'chipped emerald')),
  rune(15, 'hel', 'Hel', null, ['Requirements -20%'], ['Requirements -15%'], up(3, 'io', 'chipped diamond')),
  rune(16, 'io', 'Io', 35, ['+10 to Vitality'], ['+10 to Vitality'], up(3, 'lum', 'flawed topaz')),
  rune(17, 'lum', 'Lum', 37, ['+10 to Energy'], ['+10 to Energy'], up(3, 'ko', 'flawed amethyst')),
  rune(18, 'ko', 'Ko', 39, ['+10 to Dexterity'], ['+10 to Dexterity'], up(3, 'fal', 'flawed sapphire')),
  rune(19, 'fal', 'Fal', 41, ['+10 to Strength'], ['+10 to Strength'], up(3, 'lem', 'flawed ruby')),
  rune(20, 'lem', 'Lem', 43, ['+75% Extra Gold from Monsters'], ['+50% Extra Gold from Monsters'], up(3, 'pul', 'flawed emerald')),
  rune(21, 'pul', 'Pul', 45, ['+75% Damage to Demons', '+100 Attack Rating against Demons'], ['+30% Enhanced Defense'], up(2, 'um', 'flawed diamond')),
  rune(22, 'um', 'Um', 47, ['25% Chance of Open Wounds'], ['All Resistances +15 (+22 on shields)'], up(2, 'mal', 'topaz')),
  rune(23, 'mal', 'Mal', 49, ['Prevent Monster Heal'], ['Magic Damage Reduced by 7'], up(2, 'ist', 'amethyst')),
  rune(24, 'ist', 'Ist', 51, ['30% Better Chance of Getting Magic Items'], ['25% Better Chance of Getting Magic Items'], up(2, 'gul', 'sapphire'), '2 × Ist → Gul'),
  rune(25, 'gul', 'Gul', 53, ['20% Bonus to Attack Rating'], ['+5% to Maximum Poison Resist'], up(2, 'vex', 'ruby')),
  rune(26, 'vex', 'Vex', 55, ['7% Mana Stolen per Hit'], ['+5% to Maximum Fire Resist'], up(2, 'ohm', 'emerald')),
  rune(27, 'ohm', 'Ohm', 57, ['+50% Enhanced Damage'], ['+5% to Maximum Cold Resist'], up(2, 'lo', 'diamond')),
  rune(28, 'lo', 'Lo', 59, ['20% Deadly Strike'], ['+5% to Maximum Lightning Resist'], up(2, 'sur', 'flawless topaz'), '2 × Lo → Sur'),
  rune(29, 'sur', 'Sur', 61, ['Hit Blinds Target'], ['+5% to Maximum Mana (+50 to Mana on shields)'], up(2, 'ber', 'flawless amethyst')),
  rune(30, 'ber', 'Ber', 63, ['20% Chance of Crushing Blow'], ['Damage Reduced by 8%'], up(2, 'jah', 'flawless sapphire'), '2 × Ber → Jah'),
  rune(31, 'jah', 'Jah', 65, ["Ignore Target's Defense"], ['Increase Maximum Life 5% (+50 to Life on shields)'], up(2, 'cham', 'flawless ruby'), '2 × Jah → Cham'),
  rune(32, 'cham', 'Cham', 67, ['Freeze Target +3'], ['Cannot Be Frozen'], up(2, 'zod', 'flawless emerald')),
  rune(33, 'zod', 'Zod', 69, ['Indestructible'], ['Indestructible'], null),
]

export function findRuneById(id: string): Rune | undefined {
  return runes.find((entry) => entry.id === id.toLowerCase())
}

export function findRuneByName(name: string): Rune | undefined {
  const lower = name.toLowerCase()
  return runes.find((entry) => entry.name.toLowerCase() === lower)
}

/** Render what is required to make this rune from the previous rune's upgrade. */
export function formatUpgradeRecipe(runeEntry: Rune): string {
  const index = runes.findIndex((entry) => entry.id === runeEntry.id)
  if (index <= 0) return ''
  const previous = runes[index - 1]
  if (!previous?.upgrade || previous.upgrade.to !== runeEntry.id) return ''
  const gem = previous.upgrade.gem ? ` + ${previous.upgrade.gem}` : ''
  return `${previous.upgrade.count} × ${previous.name}${gem}`
}
