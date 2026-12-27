import { describe, expect, it } from 'vitest'
import { findRuneById, findRuneByName, formatUpgradeRecipe, runes } from './runes'
import {
  GAME_DATA_SOURCE,
  RUNE_PAGE_SOURCES,
  RUNE_UPGRADE_ADVICE_SOURCE,
} from './sources'

const RUNE_NAMES = [
  'El',
  'Eld',
  'Tir',
  'Nef',
  'Eth',
  'Ith',
  'Tal',
  'Ral',
  'Ort',
  'Thul',
  'Amn',
  'Sol',
  'Shael',
  'Dol',
  'Hel',
  'Io',
  'Lum',
  'Ko',
  'Fal',
  'Lem',
  'Pul',
  'Um',
  'Mal',
  'Ist',
  'Gul',
  'Vex',
  'Ohm',
  'Lo',
  'Sur',
  'Ber',
  'Jah',
  'Cham',
  'Zod',
]

const RUNE_LEVELS: (number | null)[] = [
  11, 11, 13, 13, 15, 15, 17, 19, 21, 23, 25, 27, 29, 31, null, 35, 37, 39, 41, 43, 45, 47, 49,
  51, 53, 55, 57, 59, 61, 63, 65, 67, 69,
]

const GEMS = ['topaz', 'amethyst', 'sapphire', 'ruby', 'emerald', 'diamond']

function expectedGem(order: number): string | undefined {
  if (order <= 9) return undefined
  if (order <= 15) return `chipped ${GEMS[order - 10]}`
  if (order <= 21) return `flawed ${GEMS[order - 16]}`
  if (order <= 27) return GEMS[order - 22]
  if (order <= 32) return `flawless ${GEMS[order - 28]}`
  return undefined
}

describe('rune ladder data', () => {
  it('contains exactly the 33 runes in order from El to Zod', () => {
    expect(runes).toHaveLength(33)
    expect(runes.map((rune) => rune.name)).toEqual(RUNE_NAMES)
    expect(runes.map((rune) => rune.order)).toEqual(
      Array.from({ length: 33 }, (_, index) => index + 1),
    )
  })

  it('has unique ids and names', () => {
    const ids = runes.map((rune) => rune.id)
    const names = runes.map((rune) => rune.name)
    expect(new Set(ids).size).toBe(runes.length)
    expect(new Set(names).size).toBe(runes.length)
    for (const rune of runes) {
      expect(rune.id.trim(), `${rune.name} id`).not.toBe('')
      expect(rune.name.trim(), `${rune.id} name`).not.toBe('')
    }
  })

  it('matches the level requirement ladder, with Hel having none', () => {
    expect(runes.map((rune) => rune.levelRequirement)).toEqual(RUNE_LEVELS)
    expect(findRuneByName('Hel')?.levelRequirement).toBeNull()
    expect(findRuneByName('El')?.levelRequirement).toBe(11)
    expect(findRuneByName('Zod')?.levelRequirement).toBe(69)
  })

  it('gives every rune except Zod an upgrade to the next rune in the ladder', () => {
    for (let index = 0; index < runes.length; index += 1) {
      const rune = runes[index]
      if (index === runes.length - 1) {
        expect(rune.upgrade, `${rune.name} is the final rune`).toBeNull()
        continue
      }
      const next = runes[index + 1]
      expect(rune.upgrade, `${rune.name} has an upgrade`).not.toBeNull()
      expect(rune.upgrade!.to, `${rune.name} upgrades to ${next.name}`).toBe(next.id)
      expect(findRuneById(rune.upgrade!.to), `${rune.name} target exists`).toBeDefined()
    }
  })

  it('uses three runes up to Lem and two runes from Pul to Cham', () => {
    for (const rune of runes) {
      if (rune.upgrade === null) {
        expect(rune.name).toBe('Zod')
        continue
      }
      const expectedCount = rune.order <= 20 ? 3 : 2
      expect(rune.upgrade.count, `${rune.name} upgrade count`).toBe(expectedCount)
    }
  })

  it('uses the gem tier and order required by the cube ladder', () => {
    for (const rune of runes) {
      if (rune.upgrade === null) continue
      expect(rune.upgrade.gem, `${rune.name} upgrade gem`).toBe(expectedGem(rune.order))
    }

    expect(findRuneByName('Ort')?.upgrade?.gem).toBeUndefined()
    expect(findRuneByName('Thul')?.upgrade?.gem).toBe('chipped topaz')
    expect(findRuneByName('Hel')?.upgrade?.gem).toBe('chipped diamond')
    expect(findRuneByName('Io')?.upgrade?.gem).toBe('flawed topaz')
    expect(findRuneByName('Pul')?.upgrade?.gem).toBe('flawed diamond')
    expect(findRuneByName('Um')?.upgrade?.gem).toBe('topaz')
    expect(findRuneByName('Ohm')?.upgrade?.gem).toBe('diamond')
    expect(findRuneByName('Lo')?.upgrade?.gem).toBe('flawless topaz')
    expect(findRuneByName('Cham')?.upgrade?.gem).toBe('flawless emerald')
  })

  it('formats upgrade recipes including the gem and the final rune', () => {
    expect(formatUpgradeRecipe(findRuneByName('El')!)).toBe('3 × El → Eld')
    expect(formatUpgradeRecipe(findRuneByName('Thul')!)).toBe('3 × Thul + chipped topaz → Amn')
    expect(formatUpgradeRecipe(findRuneByName('Pul')!)).toBe('2 × Pul + flawed diamond → Um')
    expect(formatUpgradeRecipe(findRuneByName('Lo')!)).toBe('2 × Lo + flawless topaz → Sur')
    expect(formatUpgradeRecipe(findRuneByName('Zod')!)).toBe('Final rune, no upgrade')
    for (const rune of runes) {
      expect(formatUpgradeRecipe(rune), `${rune.name} recipe`).not.toBe('')
    }
  })

  it('gives every rune effects and a sourced http(s) reference', () => {
    for (const rune of runes) {
      expect(rune.weapon.trim(), `${rune.name} weapon effect`).not.toBe('')
      expect(rune.armor.trim(), `${rune.name} armor effect`).not.toBe('')
      expect(rune.sources.length, `${rune.name} sources`).toBeGreaterThan(0)
      for (const source of rune.sources) {
        expect(source.label.trim(), `${rune.name} source label`).not.toBe('')
        expect(source.url, `${rune.name} source url`).toMatch(/^https?:\/\//)
      }
    }
  })

  it('flags only Ist, Lo, Ber and Jah as wasteful upgrades with value advice', () => {
    const expected = new Map([
      ['Ist', '2 × Ist → Gul'],
      ['Lo', '2 × Lo → Sur'],
      ['Ber', '2 × Ber → Jah'],
      ['Jah', '2 × Jah → Cham'],
    ])
    const wasteful = runes.filter((rune) => rune.wastefulUpgrade !== undefined)

    expect(wasteful.map((rune) => rune.name)).toEqual([...expected.keys()])
    for (const rune of wasteful) {
      expect(rune.wastefulUpgrade, `${rune.name} wasteful note`).toBe(expected.get(rune.name))
    }
    for (const rune of runes) {
      if (!expected.has(rune.name)) {
        expect(rune.wastefulUpgrade, `${rune.name} has no wasteful note`).toBeUndefined()
      }
    }
  })

  it('sources the upgrade value advice from the diablo2.io rune upgrade recipe list', () => {
    expect(RUNE_UPGRADE_ADVICE_SOURCE.url).toBe(
      'https://diablo2.io/forums/diablo-2-a-list-of-all-runes-and-their-upgrade-recipes-t494625.html',
    )
    expect(RUNE_UPGRADE_ADVICE_SOURCE.label.trim()).not.toBe('')
  })

  it('looks runes up by id and name case-insensitively and returns undefined for unknown', () => {
    expect(findRuneById('TAL')?.name).toBe('Tal')
    expect(findRuneByName('zod')?.id).toBe('zod')
    expect(findRuneById('missing')).toBeUndefined()
    expect(findRuneByName('missing')).toBeUndefined()
  })

  it('assigns every rune its bracket: El-Fal low, Lem-Gul mid, Vex-Zod high', () => {
    const expectedBracket = (order: number) =>
      order <= 19 ? 'low' : order <= 25 ? 'mid' : 'high'

    expect(runes).toHaveLength(33)
    for (const rune of runes) {
      expect(rune.bracket, `${rune.name} bracket`).toBe(expectedBracket(rune.order))
    }
    expect(findRuneByName('El')?.bracket).toBe('low')
    expect(findRuneByName('Fal')?.bracket).toBe('low')
    expect(findRuneByName('Lem')?.bracket).toBe('mid')
    expect(findRuneByName('Gul')?.bracket).toBe('mid')
    expect(findRuneByName('Vex')?.bracket).toBe('high')
    expect(findRuneByName('Zod')?.bracket).toBe('high')
  })

  it('gives every rune a valid difficulty, non-empty source and non-empty detail', () => {
    const difficulties = new Set(['Normal', 'Nightmare', 'Hell'])
    for (const rune of runes) {
      expect(difficulties.has(rune.find.difficulty), `${rune.name} difficulty`).toBe(true)
      expect(rune.find.source.trim(), `${rune.name} find source`).not.toBe('')
      expect(rune.find.detail.trim(), `${rune.name} find detail`).not.toBe('')
    }
  })

  it('uses the regular and special Countess drop wording for Ort to Io and Lum to Ist', () => {
    const nightmareDetail =
      'Nightmare difficulty: her regular rune drop covers El to Ko, and her special rune drop goes up to Io.'
    const hellDetail =
      'Hell difficulty: her regular rune drop covers El to Lo, and her special rune drop goes up to Ist.'

    for (const rune of runes) {
      if (rune.order >= 9 && rune.order <= 16) {
        expect(rune.find.detail, `${rune.name} Nightmare detail`).toBe(nightmareDetail)
      }
      if (rune.order >= 17 && rune.order <= 24) {
        expect(rune.find.detail, `${rune.name} Hell detail`).toBe(hellDetail)
      }
    }

    expect(findRuneByName('Ort')?.find.detail).toBe(nightmareDetail)
    expect(findRuneByName('Io')?.find.detail).toBe(nightmareDetail)
    expect(findRuneByName('Lum')?.find.detail).toBe(hellDetail)
    expect(findRuneByName('Ist')?.find.detail).toBe(hellDetail)
  })

  it('gives every rune its startsAt and only Tal and Ral an early Countess note', () => {
    const expectedStartsAt: Record<string, string> = {
      El: 'Normal Act II',
      Eld: 'Normal Act II',
      Tir: 'Normal Act II',
      Nef: 'Normal Act II',
      Eth: 'Normal Act III',
      Ith: 'Normal Act III',
      Tal: 'Normal Act III',
      Ral: 'Normal Act III',
      Ort: 'Normal Act IV',
      Thul: 'Normal Act IV',
      Amn: 'Normal Act IV',
      Sol: 'Normal Act IV',
      Shael: 'Normal Act V',
      Dol: 'Normal Act V',
      Hel: 'Nightmare Act I',
      Io: 'Nightmare Act I',
      Lum: 'Nightmare Act II',
      Ko: 'Nightmare Act II',
      Fal: 'Nightmare Act III',
      Lem: 'Nightmare Act III',
      Pul: 'Nightmare Act IV',
      Um: 'Nightmare Act IV',
      Mal: 'Nightmare Act V',
      Ist: 'Nightmare Act V',
      Gul: 'Hell Act I',
      Vex: 'Hell Act I',
      Ohm: 'Hell Act II',
      Lo: 'Hell Act II',
      Sur: 'Hell Act III',
      Ber: 'Hell Act III',
      Jah: 'Hell Act IV',
      Cham: 'Hell Act IV',
      Zod: 'Hell Act V',
    }
    const note = 'The Countess in Act I Normal drops Tal and Ral too.'

    expect(Object.keys(expectedStartsAt)).toEqual(runes.map((rune) => rune.name))
    for (const rune of runes) {
      expect(rune.find.startsAt, `${rune.name} startsAt`).toBe(expectedStartsAt[rune.name])
      if (rune.name === 'Tal' || rune.name === 'Ral') {
        expect(rune.find.startsNote, `${rune.name} startsNote`).toBe(note)
      } else {
        expect(rune.find.startsNote, `${rune.name} has no startsNote`).toBeUndefined()
      }
    }
    expect(findRuneByName('El')?.find.startsAt).toBe('Normal Act II')
    expect(findRuneByName('Shael')?.find.startsAt).toBe('Normal Act V')
    expect(findRuneByName('Hel')?.find.startsAt).toBe('Nightmare Act I')
    expect(findRuneByName('Zod')?.find.startsAt).toBe('Hell Act V')
  })

  it('includes the blizzhackers game data source in the rune page sources', () => {
    expect(GAME_DATA_SOURCE.url).toContain('github.com/blizzhackers/d2data')
    expect(GAME_DATA_SOURCE.label).toMatch(/game data/i)
    expect(RUNE_PAGE_SOURCES.some((source) => source.url === GAME_DATA_SOURCE.url)).toBe(true)
  })

  it('matches the Countess, Hellforge and high-level area find sources by rune tier', () => {
    for (const rune of runes) {
      if (rune.order <= 8) {
        expect(rune.find.difficulty, `${rune.name} difficulty`).toBe('Normal')
        expect(rune.find.source, `${rune.name} source`).toMatch(/Countess/)
      } else if (rune.order <= 16) {
        expect(rune.find.difficulty, `${rune.name} difficulty`).toBe('Nightmare')
        expect(rune.find.source, `${rune.name} source`).toMatch(/Countess/)
      } else if (rune.order <= 24) {
        expect(rune.find.difficulty, `${rune.name} difficulty`).toBe('Hell')
        expect(rune.find.source, `${rune.name} source`).toMatch(/Countess/)
      } else if (rune.order === 25) {
        expect(rune.find.difficulty, `${rune.name} difficulty`).toBe('Hell')
        expect(rune.find.source, `${rune.name} source`).toMatch(/Countess/)
        expect(rune.find.source, `${rune.name} source`).toMatch(/Hellforge/)
      } else if (rune.order <= 28) {
        expect(rune.find.difficulty, `${rune.name} difficulty`).toBe('Hell')
        expect(rune.find.source, `${rune.name} source`).toMatch(/Countess/)
        expect(rune.find.source, `${rune.name} source`).toMatch(/very rare/i)
      } else {
        expect(rune.find.difficulty, `${rune.name} difficulty`).toBe('Hell')
        expect(rune.find.source, `${rune.name} source`).toMatch(/high-level/i)
      }
    }

    expect(findRuneByName('El')?.find).toMatchObject({ difficulty: 'Normal' })
    expect(findRuneByName('Ral')?.find).toMatchObject({ difficulty: 'Normal' })
    expect(findRuneByName('Ort')?.find).toMatchObject({ difficulty: 'Nightmare' })
    expect(findRuneByName('Io')?.find).toMatchObject({ difficulty: 'Nightmare' })
    expect(findRuneByName('Lum')?.find).toMatchObject({ difficulty: 'Hell' })
    expect(findRuneByName('Ist')?.find).toMatchObject({ difficulty: 'Hell' })
    expect(findRuneByName('Gul')?.find.source).toContain('Hellforge')
    expect(findRuneByName('Vex')?.find.source).toMatch(/very rare/i)
    expect(findRuneByName('Lo')?.find.source).toMatch(/very rare/i)
    expect(findRuneByName('Sur')?.find.source).toBe('Hell high-level areas')
    expect(findRuneByName('Cham')?.find.source).toBe('Hell high-level areas')
    expect(findRuneByName('Zod')?.find.source).toBe('Hell high-level areas')
  })
})
