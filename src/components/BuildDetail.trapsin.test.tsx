import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { BuildDetail } from './BuildDetail'
import { findBuildById, resolveBuildEndgame, resolveBuildLevel } from '../data/builds'
import { parseRoute } from '../lib/route'
import type { VersionId } from '../lib/version'

function requireTrapsin() {
  const build = findBuildById('trapsin-hc')
  if (!build) throw new Error('Missing trapsin-hc build')
  return build
}

function renderDetail(
  level: number | 'endgame' | undefined,
  options?: { version?: VersionId; buildId?: string },
) {
  const onNavigate = vi.fn()
  const version = options?.version ?? 'd2r-rotw'
  const buildId = options?.buildId ?? 'trapsin-hc'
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

function navigationBars() {
  const navs = screen.getAllByRole('navigation', { name: 'Level navigation' })
  if (navs.length !== 2) throw new Error(`Expected 2 level navigation bars, got ${navs.length}`)
  return { top: navs[0], bottom: navs[1] }
}

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

describe('BuildDetail trap assassin pages', () => {
  it('renders level 1 with Hardcore identity, first actions, Assassin base stats and a collapsed gear guide', () => {
    const build = requireTrapsin()
    const page = resolveBuildLevel(build, 1)
    renderDetail(undefined)

    expect(screen.getByRole('heading', { level: 1, name: 'Trap Assassin' })).toBeInTheDocument()
    expect(screen.getByText('Assassin')).toBeInTheDocument()
    expect(screen.getByText('Hardcore')).toBeInTheDocument()
    expect(screen.getByText(build.summary)).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: 'Level 1' })).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('Level 1 of 75')
    expect(screen.getByText('Start in Act 1')).toBeInTheDocument()

    const actions = screen.getByRole('region', { name: 'Do this at level 1' })
    expect(
      within(actions).getByText(
        'Create the Assassin on Hardcore and Normal, start Act 1 and clear the Den of Evil.',
      ),
    ).toBeInTheDocument()
    expect(within(actions).getAllByRole('listitem').map((item) => item.textContent)).toEqual(
      page.actions,
    )

    const charStats = screen
      .getByRole('heading', { level: 3, name: 'Character stats' })
      .closest<HTMLElement>('.build-stat-box')
    if (!charStats) throw new Error('Missing Character stats box')
    expect(within(charStats).getByText('Strength 20')).toBeInTheDocument()
    expect(within(charStats).getByText('Dexterity 20')).toBeInTheDocument()
    expect(within(charStats).getByText('Vitality 20')).toBeInTheDocument()
    expect(within(charStats).getByText('Energy 25')).toBeInTheDocument()

    const gearGuideHeading = screen.getByRole('heading', {
      level: 2,
      name: page.gearGuide.title,
    })
    const gearGuideFold = gearGuideHeading.closest('details')
    if (!gearGuideFold) throw new Error('Missing level 1 gear guide fold')
    expect(gearGuideFold).not.toHaveAttribute('open')
    expect((gearGuideFold as HTMLDetailsElement).open).toBe(false)
    expect(within(gearGuideFold).getByText(page.gearGuide.hint)).toBeInTheDocument()
    expect(within(gearGuideFold).getByText(page.gearGuide.intro)).toBeInTheDocument()
    expect(
      within(gearGuideFold).getByRole('heading', { level: 3, name: page.gearGuide.keepTitle }),
    ).toBeInTheDocument()
    expect(within(gearGuideFold).getByText(page.gearGuide.keep[0])).toBeInTheDocument()

    const { top, bottom } = navigationBars()
    expect(within(top).getByRole('button', { name: 'Previous level' })).toBeDisabled()
    expect(within(top).getByRole('button', { name: 'Next level' })).toBeEnabled()
    expect(within(bottom).getByRole('button', { name: 'Next: Level 2' })).toBeEnabled()
    expect(screen.getAllByRole('option')).toHaveLength(76)
  })

  it('renders the level 38 respec with 41 skill points and 190 stat points', () => {
    const page = resolveBuildLevel(requireTrapsin(), 38)
    renderDetail(38)

    expect(screen.getByText(`Level 38 of 75 · ${page.phase.title}`)).toBeInTheDocument()
    const callout = screen.getByRole('note', { name: 'Respec callout' })
    expect(callout).toHaveTextContent('Respec at level 38')
    expect(callout).toHaveTextContent('Use Akara\'s free respec: 41 skill points and 190 stat points.')
    expect(callout).toHaveTextContent('37 level-up points')
    expect(callout).toHaveTextContent('four Normal quest points')
    expect(callout).toHaveTextContent(
      'one-point Claw Mastery, Psychic Hammer, Shock Web and Fire Blast prerequisites',
    )
    expect(callout).toHaveTextContent('Charged Bolt Sentry starts at 8')

    const actions = screen.getByRole('region', { name: 'Do this at level 38' })
    expect(within(actions).getAllByRole('listitem').map((item) => item.textContent)).toEqual(
      page.actions,
    )
    expect(
      within(actions).getByText(/^Use the free Akara respec to reallocate 41 skill points:/),
    ).toBeInTheDocument()
    expect(
      within(actions).getByText(
        'Use the free respec to reallocate 190 stat points: 162 points into Vitality and 28 into Strength.',
      ),
    ).toBeInTheDocument()
    expect(
      within(actions).queryByText(/^Complete Akara respec/),
    ).not.toBeInTheDocument()

    expect(
      screen.getByText('41 skill points at the level 38 respec, 41 spent so far.'),
    ).toBeInTheDocument()
    expect(
      screen.getByText('Respec stat plan: 190 points total (Strength 28, Vitality 162).'),
    ).toBeInTheDocument()
    const statsSection = screen
      .getByRole('heading', { level: 2, name: 'Stats' })
      .closest('section')
    if (!statsSection) throw new Error('Missing stats section at level 38')
    expect(
      within(statsSection).queryByRole('heading', { level: 3, name: 'Points spent this level' }),
    ).not.toBeInTheDocument()
    expect(within(statsSection).queryByText(/Vitality \+5/)).not.toBeInTheDocument()
    const spentSoFar = within(statsSection)
      .getByRole('heading', { level: 3, name: 'Points spent so far' })
      .closest<HTMLElement>('.build-stat-box')
    if (!spentSoFar) throw new Error('Missing Points spent so far box at level 38')
    expect(within(spentSoFar).getByText('Strength 28')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Vitality 162')).toBeInTheDocument()

    const charStats = within(statsSection)
      .getByRole('heading', { level: 3, name: 'Character stats' })
      .closest<HTMLElement>('.build-stat-box')
    if (!charStats) throw new Error('Missing Character stats box')
    expect(within(charStats).getByText('Strength 48')).toBeInTheDocument()
    expect(within(charStats).getByText('Dexterity 20')).toBeInTheDocument()
    expect(within(charStats).getByText('Vitality 182')).toBeInTheDocument()
    expect(within(charStats).getByText('Energy 25')).toBeInTheDocument()

    const gearGuide = screen
      .getByRole('heading', { level: 2, name: page.gearGuide.title })
      .closest('details')
    expect(gearGuide).not.toBeNull()
    expect(gearGuide).not.toHaveAttribute('open')
  })

  it('still renders the per-level stat allocation box on non-respec levels', () => {
    renderDetail(37)

    const allocationBox = screen
      .getByRole('heading', { level: 3, name: 'Points spent this level' })
      .closest<HTMLElement>('.build-stat-box')
    if (!allocationBox) throw new Error('Missing Points spent this level box at level 37')
    expect(within(allocationBox).getByText('Vitality +5')).toBeInTheDocument()
  })

  it('renders the level 25 Normal Lam Esen stat points with the level allocation', () => {
    const page = resolveBuildLevel(requireTrapsin(), 25)
    renderDetail(25)

    const actions = screen.getByRole('region', { name: 'Do this at level 25' })
    expect(within(actions).getAllByRole('listitem').map((item) => item.textContent)).toEqual(
      page.actions,
    )
    expect(
      within(actions).getByText('Put 7 points into Vitality and 3 into Strength.'),
    ).toBeInTheDocument()
    const allocationBox = screen
      .getByRole('heading', { level: 3, name: 'Points spent this level' })
      .closest<HTMLElement>('.build-stat-box')
    if (!allocationBox) throw new Error('Missing Points spent this level box at level 25')
    expect(within(allocationBox).getByText('Strength +3')).toBeInTheDocument()
    expect(within(allocationBox).getByText('Vitality +7')).toBeInTheDocument()
  })

  it('renders level 75 with maxed trap totals, final character stats and Endgame navigation', () => {
    const page = resolveBuildLevel(requireTrapsin(), 75)
    const onNavigate = renderDetail(75)

    expect(screen.getByText(`Level 75 of 75 · ${page.phase.title}`)).toBeInTheDocument()
    const actions = screen.getByRole('region', { name: 'Do this at level 75' })
    expect(within(actions).getAllByRole('listitem').map((item) => item.textContent)).toEqual(
      page.actions,
    )
    expect(within(actions).getByText('Put 1 skill point into Fire Blast.')).toBeInTheDocument()
    expect(within(actions).getByText('Put all 5 stat points into Vitality.')).toBeInTheDocument()

    expect(screen.getByText('Lightning Sentry 20')).toBeInTheDocument()
    expect(screen.getByText('Charged Bolt Sentry 20')).toBeInTheDocument()
    expect(screen.getByText('Shock Web 20')).toBeInTheDocument()
    expect(screen.getByText('Death Sentry 9')).toBeInTheDocument()
    expect(screen.getByText('Fire Blast 2')).toBeInTheDocument()
    expect(screen.getByText('Burst of Speed 3')).toBeInTheDocument()
    expect(screen.getByText('Cloak of Shadows 1')).toBeInTheDocument()
    expect(screen.getByText('Mind Blast 1')).toBeInTheDocument()
    expect(screen.getByText('Claw Mastery 1')).toBeInTheDocument()
    expect(screen.getByText('Psychic Hammer 1')).toBeInTheDocument()

    const statsSection = screen
      .getByRole('heading', { level: 2, name: 'Stats' })
      .closest('section')
    if (!statsSection) throw new Error('Missing stats section at level 75')
    const spentSoFar = within(statsSection)
      .getByRole('heading', { level: 3, name: 'Points spent so far' })
      .closest<HTMLElement>('.build-stat-box')
    if (!spentSoFar) throw new Error('Missing Points spent so far box at level 75')
    expect(within(spentSoFar).getByText('Strength 28')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Vitality 347')).toBeInTheDocument()
    const charStats = screen
      .getByRole('heading', { level: 3, name: 'Character stats' })
      .closest<HTMLElement>('.build-stat-box')
    if (!charStats) throw new Error('Missing Character stats box')
    expect(within(charStats).getByText('Strength 48')).toBeInTheDocument()
    expect(within(charStats).getByText('Dexterity 20')).toBeInTheDocument()
    expect(within(charStats).getByText('Vitality 367')).toBeInTheDocument()
    expect(within(charStats).getByText('Energy 25')).toBeInTheDocument()

    const gearGuide = screen
      .getByRole('heading', { level: 2, name: page.gearGuide.title })
      .closest('details')
    expect(gearGuide).not.toBeNull()
    expect(gearGuide).not.toHaveAttribute('open')

    const { top, bottom } = navigationBars()
    expect(within(top).getByRole('button', { name: 'Next level' })).toBeEnabled()
    const bottomNext = within(bottom).getByRole('button', { name: 'Next: Endgame' })
    expect(bottomNext).toBeEnabled()
    fireEvent.click(bottomNext)
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'trapsin-hc',
      level: 'endgame',
    })
  })

  it('renders the trap assassin endgame page with collapsed gear guide and boundary navigation', () => {
    const build = requireTrapsin()
    const page = resolveBuildEndgame(build)
    const onNavigate = renderDetail('endgame')

    expect(screen.getByRole('status')).toHaveTextContent('Endgame · Level 75+')
    expect(screen.getByRole('heading', { level: 1, name: 'Trap Assassin' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: 'Endgame' })).toBeInTheDocument()
    expect(screen.getByText(page.endgame.summary)).toBeInTheDocument()
    expect(screen.getByText(page.endgame.skillPlan.currentAt75)).toBeInTheDocument()
    expect(
      screen.getAllByText(/Requirement: 79 Str \/ 79 Dex \/ level 37/).length,
    ).toBeGreaterThan(0)
    const breakpointsSection = screen
      .getByRole('heading', { level: 2, name: 'Breakpoints' })
      .closest('section')
    if (!breakpointsSection) throw new Error('Missing breakpoints section')
    expect(breakpointsSection).toHaveTextContent(
      '65% on the Maxroll Hardcore package; 102% on the Maxroll Magic Find package.',
    )
    expect(breakpointsSection).toHaveTextContent('IAS and weapon speed, not FCR.')

    const gearGuideHeading = screen.getByRole('heading', {
      level: 2,
      name: page.gearGuide.title,
    })
    const gearGuideFold = gearGuideHeading.closest('details')
    if (!gearGuideFold) throw new Error('Missing endgame gear guide fold')
    expect(gearGuideFold).not.toHaveAttribute('open')
    expect((gearGuideFold as HTMLDetailsElement).open).toBe(false)
    expect(within(gearGuideFold).getByText(page.gearGuide.hint)).toBeInTheDocument()
    expect(within(gearGuideFold).getByText(page.gearGuide.intro)).toBeInTheDocument()
    expect(
      within(gearGuideFold).getByRole('heading', { level: 3, name: 'Which claws and gear to keep' }),
    ).toBeInTheDocument()
    expect(within(gearGuideFold).getByText(page.gearGuide.keep[0])).toBeInTheDocument()

    const farmingHeading = screen.getByRole('heading', { level: 2, name: 'Farming spots' })
    const notesHeading = screen.getByRole('heading', { level: 2, name: 'Notes' })
    expect(
      notesHeading.compareDocumentPosition(gearGuideHeading) & Node.DOCUMENT_POSITION_FOLLOWING,
      'endgame gear guide comes after Notes',
    ).toBeTruthy()
    expect(
      farmingHeading.compareDocumentPosition(notesHeading) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy()

    const { top, bottom } = navigationBars()
    expect(within(top).getByRole('button', { name: 'Next level' })).toBeDisabled()
    expect(within(bottom).getByRole('button', { name: 'Next level' })).toBeDisabled()
    const bottomPrevious = within(bottom).getByRole('button', { name: 'Previous: Level 75' })
    expect(bottomPrevious).toBeEnabled()
    fireEvent.click(bottomPrevious)
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'trapsin-hc',
      level: 75,
    })
  })
})

describe('BuildDetail trap assassin navigation and fallbacks', () => {
  it('navigates between levels with buttons and keyboard, stopping at level 1 and endgame', () => {
    const onNavigate = renderDetail(1)
    const { bottom } = navigationBars()
    fireEvent.click(within(bottom).getByRole('button', { name: 'Next: Level 2' }))
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'trapsin-hc',
      level: 2,
    })

    onNavigate.mockClear()
    fireEvent.keyDown(window, { key: 'ArrowLeft' })
    expect(onNavigate).not.toHaveBeenCalled()
    fireEvent.keyDown(window, { key: 'ArrowRight' })
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'trapsin-hc',
      level: 2,
    })

    cleanup()
    const endgameNavigate = renderDetail('endgame')
    fireEvent.keyDown(window, { key: 'ArrowRight' })
    expect(endgameNavigate).not.toHaveBeenCalled()
    fireEvent.keyDown(window, { key: 'ArrowLeft' })
    expect(endgameNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'trapsin-hc',
      level: 75,
    })
  })

  it('jumps to chosen trap assassin levels and endgame from the picker', () => {
    const onNavigate = renderDetail(1)
    const picker = screen.getByLabelText('Level') as HTMLSelectElement
    expect(picker.value).toBe('1')

    fireEvent.change(picker, { target: { value: '38' } })
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'trapsin-hc',
      level: 38,
    })
    onNavigate.mockClear()
    fireEvent.change(picker, { target: { value: 'endgame' } })
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'trapsin-hc',
      level: 'endgame',
    })
  })

  it('falls back to level 1 for invalid levels and shows unavailable or unknown build notices', () => {
    renderDetail(999)
    expect(screen.getByRole('heading', { level: 2, name: 'Level 1' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { level: 2, name: 'Level 75' })).not.toBeInTheDocument()
    cleanup()

    const lodNavigate = renderDetail(38, { version: 'lod' })
    expect(screen.getByText('This build is not available in LoD.')).toBeInTheDocument()
    const back = screen.getByRole('link', { name: 'Back to builds' })
    expect(back).toHaveAttribute('href', '#/lod/builds')
    fireEvent.click(back)
    expect(lodNavigate).toHaveBeenCalledWith({ kind: 'builds', version: 'lod' })

    cleanup()
    renderDetail(undefined, { buildId: 'not-a-build' })
    expect(screen.getByText('That build is not in this guide.')).toBeInTheDocument()
    expect(
      screen.queryByRole('heading', { level: 1, name: 'Trap Assassin' }),
    ).not.toBeInTheDocument()
  })

  it('parses trap assassin routes and falls back for invalid levels and unknown ids', () => {
    expect(parseRoute('#/d2r/builds/trapsin-hc')).toEqual({
      kind: 'build',
      version: 'd2r',
      buildId: 'trapsin-hc',
    })
    expect(parseRoute('#/d2r-rotw/builds/trapsin-hc/38')).toEqual({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'trapsin-hc',
      level: 38,
    })
    expect(parseRoute('#/d2r-rotw/builds/trapsin-hc/endgame')).toEqual({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'trapsin-hc',
      level: 'endgame',
    })
    expect(parseRoute('#/d2r/builds/TRAPSIN-HC/38')).toEqual({
      kind: 'build',
      version: 'd2r',
      buildId: 'trapsin-hc',
      level: 38,
    })
    for (const invalid of ['0', '76', 'abc', '2.5', '-1']) {
      expect(parseRoute(`#/d2r/builds/trapsin-hc/${invalid}`)).toEqual({
        kind: 'build',
        version: 'd2r',
        buildId: 'trapsin-hc',
      })
    }
    expect(parseRoute('#/d2r/builds/not-a-build')).toEqual({
      kind: 'builds',
      version: 'd2r',
    })
    expect(parseRoute('#/lod/builds/trapsin-hc')).toEqual({
      kind: 'builds',
      version: 'lod',
    })
  })
})
