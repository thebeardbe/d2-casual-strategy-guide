import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import { RunewordDetail } from './RunewordDetail'
import { findRunewordById } from '../data/runes/runewords'
import type { VersionId } from '../lib/version'

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

function statsSection() {
  const heading = screen.getByRole('heading', { level: 2, name: 'Stats' })
  const section = heading.closest('section')
  if (!section) throw new Error('No Stats section')
  return section as HTMLElement
}

function statsTable() {
  const table = statsSection().querySelector('table.runeword-stats-table')
  if (!table) throw new Error('No stats table')
  return table as HTMLTableElement
}

function tableColumns() {
  const table = statsTable()
  return [...table.querySelectorAll('thead th')].map((cell) => cell.textContent ?? '')
}

function tableCells() {
  const table = statsTable()
  const rows = [...table.querySelectorAll('tbody tr')]
  return rows.map((row) =>
    [...row.querySelectorAll('td')].map((cell) => ({
      hasList: Boolean(cell.querySelector('ul')),
      stats: [...cell.querySelectorAll('ul li')].map((item) => item.textContent ?? ''),
    })),
  )
}

function flatStats() {
  const list = statsSection().querySelector('ul.runeword-card__stats')
  if (!list) throw new Error('No flat stats list')
  return [...list.querySelectorAll('li')].map((item) => item.textContent ?? '')
}

function renderStats(id: string, version: VersionId = 'lod') {
  const result = render(<RunewordDetail version={version} runewordId={id} />)
  return { ...result, section: statsSection() }
}

describe('Runeword detail Stats section', () => {
  it('renders Spirit as a real table with Sword and Shield columns and exact classic stats', () => {
    const { section, unmount } = renderStats('spirit')
    expect(section.querySelector('table')).not.toBeNull()
    expect(tableColumns()).toEqual(['Sword', 'Shield'])
    const table = statsTable()
    expect(table.querySelectorAll('thead th[scope="col"]')).toHaveLength(2)
    const rows = tableCells()
    expect(rows).toHaveLength(1)
    expect(rows[0]).toHaveLength(2)
    expect(rows[0].every((cell) => cell.hasList)).toBe(true)
    expect(rows[0].map((cell) => cell.stats)).toEqual([
      [
        '+2 to All Skills',
        '+25–35% Faster Cast Rate',
        '+55% Faster Hit Recovery',
        'Adds 1–50 Lightning Damage',
        'Adds 3–14 Cold Damage',
        '+75 Poison Damage over 5 seconds',
        '7% Life Stolen per Hit',
        '+250 Defense vs. Missile',
        '+22 to Vitality',
        '+89–112 to Mana',
        '+3–8 Magic Absorb',
      ],
      [
        '+2 to All Skills',
        '+25–35% Faster Cast Rate',
        '+55% Faster Hit Recovery',
        '+250 Defense vs. Missile',
        '+22 to Vitality',
        '+89–112 to Mana',
        'Cold, Lightning and Poison Resist +35%',
        '+3–8 Magic Absorb',
        'Attacker Takes Damage of 14',
      ],
    ])
    expect(section).not.toHaveTextContent('Sword: +2 to All Skills')
    expect(section).not.toHaveTextContent('Shield: same skills')
    unmount()
  })

  it('renders PD2 Spirit with the PD2 per-item table instead of classic values', () => {
    const { section, unmount } = renderStats('spirit', 'pd2')
    expect(tableColumns()).toEqual(['Sword', 'Shield'])
    const rows = tableCells()
    expect(rows).toHaveLength(1)
    expect(rows[0]).toHaveLength(2)
    expect(rows[0][0].stats).toContain('+1 to All Skills')
    expect(rows[0][0].stats).toContain('+25% Faster Hit Recovery')
    expect(rows[0][0].stats).toContain('Requirements -15%')
    expect(rows[0][0].stats).not.toContain('+2 to All Skills')
    expect(rows[0][1].stats).toContain('Attacker Takes Damage of 24')
    expect(rows[0][1].stats).toContain('+11–22 Vitality')
    expect(
      [...section.children].some((child) => child.matches('ul.runeword-card__stats')),
    ).toBe(false)
    unmount()
  })

  it('renders Fortitude as a Body armor and Weapon table on classic and PD2', () => {
    const classic = renderStats('fortitude')
    expect(tableColumns()).toEqual(['Body armor', 'Weapon'])
    const classicRows = tableCells()
    expect(classicRows).toHaveLength(1)
    expect(classicRows[0]).toHaveLength(2)
    expect(classicRows[0][0].stats).toContain('+200% Enhanced Defense')
    expect(classicRows[0][0].stats).toContain('+5% to Maximum Lightning Resist')
    expect(classicRows[0][1].stats).toContain('+300% Enhanced Damage')
    expect(classicRows[0][1].stats).toContain('20% Deadly Strike')
    classic.unmount()

    const pd2 = renderStats('fortitude', 'pd2')
    expect(tableColumns()).toEqual(['Body armor', 'Weapon'])
    const pd2Rows = tableCells()
    expect(pd2Rows[0][0].stats).toContain('+250–300% Enhanced Damage')
    expect(pd2Rows[0][0].stats).toContain('no Chilling Armor proc')
    expect(pd2Rows[0][1].stats).toContain('+325–375% Enhanced Damage')
    expect(pd2Rows[0][1].stats).toContain('no Chilling Armor proc')
    pd2.unmount()
  })

  it('renders classic Hustle as a Weapon and Body armor table but PD2 Hustle as a flat armor-only list', () => {
    const classic = renderStats('hustle', 'd2r')
    expect(tableColumns()).toEqual(['Weapon', 'Body armor'])
    const rows = tableCells()
    expect(rows[0]).toHaveLength(2)
    expect(rows[0][0].stats).toContain('Level 1 Fanaticism Aura when equipped')
    expect(rows[0][0].stats).toContain('+180–200% Enhanced Damage')
    expect(rows[0][1].stats).toContain('+65% Faster Run/Walk')
    expect(rows[0][1].stats).toContain('+6 to Evade')
    classic.unmount()

    const pd2 = renderStats('hustle', 'pd2')
    expect(pd2.section.querySelector('table')).toBeNull()
    const stats = flatStats()
    expect(stats).toEqual(findRunewordById('hustle')!.pd2Stats)
    expect(stats).toContain('Level 6 Burst of Speed when equipped')
    expect(stats.join('\n')).not.toMatch(/Fanaticism|Enhanced Damage/)
    pd2.unmount()
  })

  it('renders PD2 Neophyte and Loyalty with their per-item tables', () => {
    const neophyte = renderStats('neophyte', 'pd2')
    expect(tableColumns()).toEqual(['Staves', 'Other bases'])
    expect(tableCells()[0][0].stats).toContain('+40% Faster Cast Rate')
    expect(tableCells()[0][1].stats).toContain('+30% Faster Cast Rate')
    neophyte.unmount()

    const loyalty = renderStats('loyalty', 'pd2')
    expect(tableColumns()).toEqual(['Spears', 'Bows and crossbows'])
    expect(tableCells()[0][0].stats).toContain('20% Chance of Crushing Blow')
    expect(tableCells()[0][1].stats).toContain('20% Chance of Pierce')
    loyalty.unmount()
  })

  it('keeps flat words as lists with no table on classic and PD2', () => {
    const steel = renderStats('steel')
    expect(steel.section.querySelector('table')).toBeNull()
    expect(flatStats()).toEqual(findRunewordById('steel')!.stats)
    expect(flatStats()).toContain('25% Increased Attack Speed')
    steel.unmount()

    const ancients = renderStats('ancients-pledge', 'pd2')
    expect(ancients.section.querySelector('table')).toBeNull()
    expect(flatStats()).toEqual(findRunewordById('ancients-pledge')!.stats)
    ancients.unmount()
  })
})
