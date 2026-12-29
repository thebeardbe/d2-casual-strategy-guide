import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen, within } from '@testing-library/react'
import { BuildDetail } from './BuildDetail'
import { findBuildById, resolveBuildEndgame, resolveBuildLevel } from '../data/builds'
import type { BuildLevelPage } from '../data/builds/types'

function requireBuild(id: string) {
  const build = findBuildById(id)
  if (!build) throw new Error(`Missing build ${id}`)
  return build
}

function renderDetail(buildId: string, level: number | 'endgame') {
  const onNavigate = vi.fn()
  render(
    <BuildDetail
      version="d2r-rotw"
      buildId={buildId}
      level={level}
      onNavigate={onNavigate}
    />,
  )
  return onNavigate
}

function statsSection(): HTMLElement {
  const heading = screen.getByRole('heading', { level: 2, name: 'Stats' })
  const section = heading.closest('section')
  if (!section) throw new Error('Missing Stats section')
  return section
}

function expectRationaleBlock(page: BuildLevelPage): void {
  const section = statsSection()
  const headings = within(section).getAllByRole('heading', {
    level: 3,
    name: 'Why these stats',
  })
  expect(headings, 'Why these stats heading count in Stats').toHaveLength(1)
  expect(
    screen.getAllByRole('heading', { name: 'Why these stats' }),
    'Why these stats heading count on the page',
  ).toHaveLength(1)

  const block = headings[0].closest<HTMLElement>('.build-stat-rationale')
  if (!block) throw new Error('Missing rationale block container')
  expect(section.contains(block), 'rationale block is inside Stats').toBe(true)
  const charStats = within(section).getByRole('heading', { level: 3, name: 'Character stats' })
  expect(
    charStats.compareDocumentPosition(block) & Node.DOCUMENT_POSITION_FOLLOWING,
    'rationale block follows the Character stats box',
  ).toBeTruthy()

  const items = within(block).getAllByRole('listitem')
  expect(items, 'rationale bullet count').toHaveLength(4)
  for (const [index, expected] of page.statRationale.entries()) {
    const item = items[index]
    const text = item.textContent ?? ''
    expect(text.trim(), `rationale bullet ${index} not empty`).not.toBe('')
    expect(text, `rationale bullet ${expected.stat} stat name`).toContain(`${expected.stat}:`)
    expect(text, `rationale bullet ${expected.stat} why`).toContain(expected.why)
    expect(text, `rationale bullet ${expected.stat} em-dash`).not.toContain('\u2014')
    expect(expected.derived, `rationale data ${expected.stat} not derived`).not.toBe(true)
    expect(text, `rationale bullet ${expected.stat} derived marker`).not.toContain('(derived)')
  }
  const blockText = block.textContent ?? ''
  expect(blockText, 'rationale block derived marker').not.toContain('(derived)')
  expect(blockText, 'rationale old meta wording').not.toMatch(
    /no source mentions it|no Trap Assassin source mentions it/i,
  )
  expect(blockText, 'rationale em-dash').not.toContain('\u2014')
}

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

describe('BuildLevel Why these stats rationale', () => {
  const levelCases: Array<{ buildId: string; level: number }> = [
    { buildId: 'zealot-paladin-sc', level: 1 },
    { buildId: 'zealot-paladin-sc', level: 10 },
    { buildId: 'trapsin-hc', level: 11 },
    { buildId: 'trapsin-hc', level: 38 },
    { buildId: 'trapsin-hc', level: 75 },
    { buildId: 'zealot-paladin-sc', level: 30 },
  ]

  it.each(levelCases)(
    'renders exactly one Why these stats block under Stats with stat names and why text for $buildId level $level',
    ({ buildId, level }) => {
      const build = requireBuild(buildId)
      const page = resolveBuildLevel(build, level)
      renderDetail(buildId, level)

      expectRationaleBlock(page)

      const section = statsSection()
      if (page.statPoints.respec && page.statRuleNote) {
        expect(section, `respec stat rule note at level ${level}`).toHaveTextContent(
          page.statRuleNote,
        )
      }
      expect(section.textContent ?? '', `stats section em-dash at level ${level}`).not.toContain(
        '\u2014',
      )
    },
  )

  it('renders the updated Trapsin rationale facts on level 38 respec and level 75', () => {
    const build = requireBuild('trapsin-hc')
    for (const level of [38, 75]) {
      const page = resolveBuildLevel(build, level)
      const { unmount } = render(
        <BuildDetail
          version="d2r-rotw"
          buildId="trapsin-hc"
          level={level}
          onNavigate={vi.fn()}
        />,
      )
      expectRationaleBlock(page)
      const block = screen.getByRole('heading', { level: 3, name: 'Why these stats' }).closest(
        '.build-stat-rationale',
      )
      if (!block) throw new Error(`Missing rationale block at level ${level}`)
      expect(block).toHaveTextContent(/Gear requirements only; Strength never increases trap or Fire Blast damage/)
      expect(block).toHaveTextContent(/Maxroll puts 10 points into Energy at levels 2-3/)
      expect(block).toHaveTextContent(/base 20 Dexterity covers Crystal Sword, Broad Sword and Kite Shield/)
      expect(block).not.toHaveTextContent(/no source mentions it|no Trap Assassin source mentions it/i)
      unmount()
    }
  })

  it('renders the cleaned Lam Esen requirement reminder without source-gap wording', () => {
    const build = requireBuild('trapsin-hc')
    const plan = build.statPlan
    const lamEsen = plan.requirementReminder.find((line) => /Lam Esen's Tome/.test(line))
    if (!lamEsen) throw new Error('Missing Lam Esen reminder')
    renderDetail('trapsin-hc', 11)

    const foldHeading = screen.getByRole('heading', { level: 2, name: 'How this plan works' })
    const fold = foldHeading.closest('details')
    if (!fold) throw new Error('Missing How this plan works fold')
    expect(within(fold).getByText(lamEsen)).toBeInTheDocument()
    expect(lamEsen).toMatch(/Lam Esen's Tome in Act 3 Normal gives 5 stat points/)
    expect(lamEsen).toMatch(/They are included at level 25 and carried into the level 38 respec/)
    expect(lamEsen).toMatch(/10 Nightmare and Hell Lam Esen points \(5 per difficulty\)/)
    expect(lamEsen).toMatch(/Endgame page and go into Vitality/)
    expect(lamEsen).toMatch(/game quest reward/i)
    expect(lamEsen).not.toMatch(/5 extra stat points in each difficulty|not counted in the level totals/)
    expect(fold.textContent ?? '').not.toMatch(/no source mentions it|no Trap Assassin source mentions it/i)
    expect(fold.textContent ?? '').not.toContain('\u2014')
  })

  it.each(['zealot-paladin-sc', 'trapsin-hc'] as const)(
    'renders updated endgame stat targets without a duplicate rationale block for %s',
    (buildId) => {
      const build = requireBuild(buildId)
      const page = resolveBuildEndgame(build)
      renderDetail(buildId, 'endgame')

      expect(
        screen.queryAllByRole('heading', { name: 'Why these stats' }),
        `${buildId} endgame rationale block count`,
      ).toHaveLength(0)

      const heading = screen.getByRole('heading', { level: 2, name: 'Stat targets' })
      const section = heading.closest('section')
      if (!section) throw new Error(`Missing Stat targets section for ${buildId}`)
      const items = within(section).getAllByRole('listitem')
      expect(items, `${buildId} endgame stat target count`).toHaveLength(4)
      expect(
        items.map((item) => item.querySelector('h3')?.textContent ?? ''),
        `${buildId} endgame stat target order`,
      ).toEqual(['Strength', 'Dexterity', 'Vitality', 'Energy'])

      for (const target of page.endgame.statTargets) {
        const item = items.find((entry) => entry.querySelector('h3')?.textContent === target.stat)
        if (!item) throw new Error(`Missing ${buildId} endgame stat target ${target.stat}`)
        expect(item, `${buildId} ${target.stat} target`).toHaveTextContent(
          `Target: ${target.target}`,
        )
        expect(item, `${buildId} ${target.stat} note`).toHaveTextContent(target.note)
        expect(item.textContent ?? '', `${buildId} ${target.stat} em-dash`).not.toContain('\u2014')
        expect(item.textContent ?? '', `${buildId} ${target.stat} old meta wording`).not.toMatch(
          /no source mentions it|no Trap Assassin source mentions it/i,
        )
      }

      if (buildId === 'trapsin-hc') {
        expect(section).toHaveTextContent('Strength does not increase trap or Fire Blast damage')
        expect(section).toHaveTextContent('Base 20 for the Spirit sword and shield baseline')
        expect(section).toHaveTextContent('Base 25 is enough; none after the respec.')
      } else {
        expect(section).toHaveTextContent('Only enough for gear base requirements.')
        expect(section).toHaveTextContent(
          'Enough for 75% chance to block with Holy Shield active, plus gear requirements.',
        )
        expect(section).toHaveTextContent('Phase Blade at 136 Dexterity')
      }
    },
  )
})
