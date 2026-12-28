import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { BuildDetail } from './BuildDetail'
import type { VersionId } from '../lib/version'

function renderDetail(
  level: number | 'endgame' | undefined,
  options?: { version?: VersionId; buildId?: string },
) {
  const onNavigate = vi.fn()
  const version = options?.version ?? 'd2r-rotw'
  const buildId = options?.buildId ?? 'zealot-paladin-sc'
  render(
    <BuildDetail
      version={version}
      buildId={buildId}
      level={level}
      onNavigate={onNavigate}
    />,
  )
  return onNavigate
}

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

describe('BuildDetail level content', () => {
  it('renders the build header and level 1 page with no points to spend', () => {
    renderDetail(undefined)

    expect(screen.getByRole('heading', { level: 1, name: 'Zealot Paladin' })).toBeInTheDocument()
    expect(screen.getByText('Paladin')).toBeInTheDocument()
    expect(screen.getByText('Softcore')).toBeInTheDocument()
    expect(screen.getByText('D2R · Reign of the Warlock')).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: 'Level 1' })).toBeInTheDocument()
    expect(screen.getByText('Level 1 of 75')).toBeInTheDocument()
    expect(screen.getByText('No skill points to spend yet.')).toBeInTheDocument()
    expect(screen.getByText('No points to spend yet at level 1.')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Back to builds' })).toHaveAttribute(
      'href',
      '#/d2r-rotw/builds',
    )
  })

  it('shows the respec callout and respec totals at level 30', () => {
    renderDetail(30)

    const callout = screen.getByRole('note', { name: 'Respec callout' })
    expect(callout).toHaveTextContent('Respec at level 30')
    expect(callout).toHaveTextContent('Total points to place: 33')
    expect(callout).toHaveTextContent('Akara respec')
    expect(callout).toHaveTextContent('four Normal-difficulty quest points')
    expect(
      screen.getByText('Skill points to place: 33 (respec). Total skill points: 33.'),
    ).toBeInTheDocument()
    expect(
      screen.queryByText(/Skill points this level:/),
      'respec page must not claim a single level-up point this level',
    ).not.toBeInTheDocument()
    expect(screen.getByText('Respec total: 145 points.')).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: 'Level 30' })).toBeInTheDocument()
  })

  it('shows the quest point scope note on level pages and the endgame page', () => {
    const notePattern =
      /Level pages assign only the four Normal-difficulty quest skill points.*Nightmare and Hell.*add 4 further skill points, unassigned.*covered in the endgame remaining plan/

    renderDetail(12)
    expect(screen.getByText(notePattern)).toBeInTheDocument()

    cleanup()
    renderDetail('endgame')
    expect(screen.getByText(notePattern)).toBeInTheDocument()
  })

  it('uses distinct status wording on the level 75 and endgame pages', () => {
    renderDetail(75)
    expect(screen.getByRole('status')).toHaveTextContent('Level 75 of 75')
    expect(screen.queryByText('Endgame · Level 75+')).not.toBeInTheDocument()

    cleanup()
    renderDetail('endgame')
    expect(screen.getByRole('status')).toHaveTextContent('Endgame · Level 75+')
    expect(screen.queryByText('Level 75 of 75')).not.toBeInTheDocument()
  })

  it('shows gear requirements and versioned runeword links at level 13', () => {
    renderDetail(13)

    const gearSection = screen
      .getByRole('heading', { level: 2, name: 'Gear' })
      .closest('section')
    if (!gearSection) throw new Error('Missing gear section')
    const steelLink = within(gearSection).getByRole('link', { name: 'Steel' })
    expect(steelLink).toHaveAttribute('href', '#/d2r-rotw/runewords/steel')
    expect(within(gearSection).getByRole('link', { name: 'Nadir' })).toHaveAttribute(
      'href',
      '#/d2r-rotw/runewords/nadir',
    )
    expect(
      within(gearSection).getByText(/Requirement: Check the item tooltip\. One early point/),
    ).toBeInTheDocument()
    expect(
      within(gearSection).getByText(/Requirement: Check the item tooltip for Strength and Dexterity\./),
    ).toBeInTheDocument()
  })

  it('appends timestamps to video source links and renders derived markers', () => {
    renderDetail(3)

    const timedLinks = screen
      .getAllByRole('link')
      .filter((link) => /[?&]t=\d+s$/.test(link.getAttribute('href') ?? ''))
    expect(timedLinks.length).toBeGreaterThan(0)
    expect(timedLinks.some((link) => link.getAttribute('href')?.endsWith('&t=524s'))).toBe(
      true,
    )
    expect(document.body.textContent ?? '').toContain('at 8:44')
    expect(
      screen
        .getAllByRole('link')
        .some(
          (link) =>
            link.getAttribute('href') === 'https://maxroll.gg/d2/guides/paladin-leveling',
        ),
    ).toBe(true)
    expect(screen.getAllByText('(derived)').length).toBeGreaterThan(0)
  })

  it('renders endgame sections, gear links, mercenary and farming content', () => {
    renderDetail('endgame')

    expect(screen.getByRole('status')).toHaveTextContent('Endgame · Level 75+')
    expect(screen.queryByText('Level 75 of 75')).not.toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: 'Endgame' })).toBeInTheDocument()
    for (const heading of [
      'Summary',
      'Skill plan',
      'Stat targets',
      'Gear',
      'Mercenary',
      'Breakpoints',
      'Farming spots',
      'Notes',
      'Sources',
    ]) {
      expect(
        screen.getByRole('heading', { level: 2, name: heading }),
        `endgame heading ${heading}`,
      ).toBeInTheDocument()
    }
    expect(screen.getByText('Act 2 Desert Mercenary with Might aura.')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Grief' })).toHaveAttribute(
      'href',
      '#/d2r-rotw/runewords/grief',
    )
    expect(screen.getByText('The Countess')).toBeInTheDocument()
  })

  it('renders the unavailable notice for a build not available in the version', () => {
    const onNavigate = renderDetail(12, { version: 'lod' })

    expect(screen.getByText('This build is not available in LoD.')).toBeInTheDocument()
    const back = screen.getByRole('link', { name: 'Back to builds' })
    expect(back).toHaveAttribute('href', '#/lod/builds')
    fireEvent.click(back)
    expect(onNavigate).toHaveBeenCalledWith({ kind: 'builds', version: 'lod' })
  })

  it('renders the unknown-build notice for an unknown build id', () => {
    renderDetail(undefined, { buildId: 'not-a-build' })

    expect(screen.getByText('That build is not in this guide.')).toBeInTheDocument()
    expect(screen.queryByRole('heading', { level: 1, name: 'Zealot Paladin' })).not.toBeInTheDocument()
  })
})
