import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { BuildDetail } from './BuildDetail'
import { findBuildById, resolveBuildEndgame, resolveBuildLevel } from '../data/builds'
import { parseRoute } from '../lib/route'
import type { VersionId } from '../lib/version'

function requireAbyssWarlock() {
  const build = findBuildById('abyss-warlock-sc')
  if (!build) throw new Error('Missing abyss-warlock-sc build')
  return build
}

function renderDetail(
  level: number | 'endgame' | undefined,
  options?: { version?: VersionId; buildId?: string },
) {
  const onNavigate = vi.fn()
  const version = options?.version ?? 'd2r-rotw'
  const buildId = options?.buildId ?? 'abyss-warlock-sc'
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

describe('BuildDetail abyss warlock pages', () => {
  it('renders level 1 with Softcore Warlock identity, base stats, rationale and a collapsed gear guide', () => {
    const build = requireAbyssWarlock()
    const page = resolveBuildLevel(build, 1)
    renderDetail(undefined)

    expect(screen.getByRole('heading', { level: 1, name: 'Abyss Warlock' })).toBeInTheDocument()
    expect(screen.getByText('Warlock')).toBeInTheDocument()
    expect(screen.getByText('Softcore')).toBeInTheDocument()
    expect(screen.getByText('D2R · Reign of the Warlock')).toBeInTheDocument()
    expect(screen.getByText(build.summary)).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: 'Level 1' })).toBeInTheDocument()
    expect(screen.getByText('Miasma Bolt in Act 1 Normal')).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('Level 1 of 75')

    const actions = screen.getByRole('region', { name: 'Do this at level 1' })
    expect(
      within(actions).getByText(
        'Create the Warlock on Softcore and Normal, start Act 1 and clear the Den of Evil.',
      ),
    ).toBeInTheDocument()
    expect(within(actions).getAllByRole('listitem').map((item) => item.textContent)).toEqual(
      page.actions,
    )

    const charStats = screen
      .getByRole('heading', { level: 3, name: 'Character stats' })
      .closest<HTMLElement>('.build-stat-box')
    if (!charStats) throw new Error('Missing Character stats box')
    expect(within(charStats).getByText('Strength 15')).toBeInTheDocument()
    expect(within(charStats).getByText('Dexterity 20')).toBeInTheDocument()
    expect(within(charStats).getByText('Vitality 25')).toBeInTheDocument()
    expect(within(charStats).getByText('Energy 20')).toBeInTheDocument()

    expect(screen.getByRole('heading', { level: 3, name: 'Why these stats' })).toBeInTheDocument()
    expect(screen.getByText(/Strength only unlocks gear and never raises Magic damage/)).toBeInTheDocument()
    expect(screen.getByText(/Base 20 Energy is enough/)).toBeInTheDocument()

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

  it('renders the level 40 respec with 43 skill points, 200 stat points and 20 Miasma Chains', () => {
    const page = resolveBuildLevel(requireAbyssWarlock(), 40)
    renderDetail(40)

    expect(screen.getByText(`Level 40 of 75 · ${page.phase.title}`)).toBeInTheDocument()
    const callout = screen.getByRole('note', { name: 'Respec callout' })
    expect(callout).toHaveTextContent('Respec at level 40')
    expect(callout).toHaveTextContent("Use Akara's free respec: 43 skill points and 200 stat points.")
    expect(callout.textContent).toContain(page.respec?.note ?? '')
    expect(callout).toHaveTextContent('39 level-up points')
    expect(callout).toHaveTextContent('four Normal quest points')
    expect(callout).toHaveTextContent('caps Miasma Chains at 20')

    const actions = screen.getByRole('region', { name: 'Do this at level 40' })
    expect(within(actions).getAllByRole('listitem').map((item) => item.textContent)).toEqual(
      page.actions,
    )
    expect(
      within(actions).getByText(/^Use the free Akara respec to reallocate 43 skill points:/),
    ).toBeInTheDocument()
    expect(
      within(actions).getByText(
        'Use the free respec to reallocate 200 stat points: 152 points into Vitality and 33 into Strength and 15 into Dexterity.',
      ),
    ).toBeInTheDocument()
    expect(within(actions).queryByText(/^Complete Akara respec/)).not.toBeInTheDocument()

    expect(
      screen.getByText('43 skill points at the level 40 respec, 43 spent so far.'),
    ).toBeInTheDocument()
    expect(screen.getByText('Miasma Chains 20')).toBeInTheDocument()
    expect(screen.getByText('Abyss 9')).toBeInTheDocument()
    expect(screen.getByText('Miasma Bolt 1')).toBeInTheDocument()
    expect(screen.getByText('Summon Goatman 1')).toBeInTheDocument()
    expect(screen.getByText('Sigil Death 1')).toBeInTheDocument()

    expect(
      screen.getByText(
        'Respec stat plan: 200 points total (Strength 33, Dexterity 15, Vitality 152).',
      ),
    ).toBeInTheDocument()
    const statsSection = screen
      .getByRole('heading', { level: 2, name: 'Stats' })
      .closest('section')
    if (!statsSection) throw new Error('Missing stats section at level 40')
    expect(
      within(statsSection).queryByRole('heading', { level: 3, name: 'Points spent this level' }),
    ).not.toBeInTheDocument()
    const spentSoFar = within(statsSection)
      .getByRole('heading', { level: 3, name: 'Points spent so far' })
      .closest<HTMLElement>('.build-stat-box')
    if (!spentSoFar) throw new Error('Missing Points spent so far box at level 40')
    expect(within(spentSoFar).getByText('Strength 33')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Dexterity 15')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Vitality 152')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Energy 0')).toBeInTheDocument()

    const charStats = within(statsSection)
      .getByRole('heading', { level: 3, name: 'Character stats' })
      .closest<HTMLElement>('.build-stat-box')
    if (!charStats) throw new Error('Missing Character stats box')
    expect(within(charStats).getByText('Strength 48')).toBeInTheDocument()
    expect(within(charStats).getByText('Dexterity 35')).toBeInTheDocument()
    expect(within(charStats).getByText('Vitality 177')).toBeInTheDocument()
    expect(within(charStats).getByText('Energy 20')).toBeInTheDocument()
    expect(within(statsSection).getByText(/The level 40 respec gives 200 stat points/)).toBeInTheDocument()
    expect(
      within(statsSection).getByRole('heading', { level: 3, name: 'Why these stats' }),
    ).toBeInTheDocument()

    const gearGuide = screen
      .getByRole('heading', { level: 2, name: page.gearGuide.title })
      .closest('details')
    expect(gearGuide).not.toBeNull()
    expect(gearGuide).not.toHaveAttribute('open')
  })

  it('renders level 25 with 10 stat points and the gear guide after Quests and Notes', () => {
    const page = resolveBuildLevel(requireAbyssWarlock(), 25)
    renderDetail(25)

    const actions = screen.getByRole('region', { name: 'Do this at level 25' })
    expect(within(actions).getAllByRole('listitem').map((item) => item.textContent)).toEqual(
      page.actions,
    )
    expect(
      within(actions).getByText('Put 5 points into Strength and 5 into Vitality.'),
    ).toBeInTheDocument()
    expect(
      within(actions).getByText('Put both Izual quest points into Miasma Chains.'),
    ).toBeInTheDocument()

    const allocationBox = screen
      .getByRole('heading', { level: 3, name: 'Points spent this level' })
      .closest<HTMLElement>('.build-stat-box')
    if (!allocationBox) throw new Error('Missing Points spent this level box at level 25')
    expect(within(allocationBox).getByText('Strength +5')).toBeInTheDocument()
    expect(within(allocationBox).getByText('Vitality +5')).toBeInTheDocument()

    const gearGuideHeading = screen.getByRole('heading', {
      level: 2,
      name: page.gearGuide.title,
    })
    const questsHeading = screen.getByRole('heading', { level: 2, name: 'Quests' })
    const notesHeading = screen.getByRole('heading', { level: 2, name: 'Notes' })
    expect(
      questsHeading.compareDocumentPosition(gearGuideHeading) & Node.DOCUMENT_POSITION_FOLLOWING,
      'level gear guide comes after Quests',
    ).toBeTruthy()
    expect(
      notesHeading.compareDocumentPosition(gearGuideHeading) & Node.DOCUMENT_POSITION_FOLLOWING,
      'level gear guide comes after Notes',
    ).toBeTruthy()
  })

  it('renders level 75 with 78 skills, 48-35-352-20 character stats and Endgame navigation', () => {
    const page = resolveBuildLevel(requireAbyssWarlock(), 75)
    const onNavigate = renderDetail(75)

    expect(screen.getByText(`Level 75 of 75 · ${page.phase.title}`)).toBeInTheDocument()
    const actions = screen.getByRole('region', { name: 'Do this at level 75' })
    expect(within(actions).getAllByRole('listitem').map((item) => item.textContent)).toEqual(
      page.actions,
    )
    expect(
      within(actions).getByText('Put 1 skill point into Enhanced Entropy.'),
    ).toBeInTheDocument()
    expect(within(actions).getByText('Put all 5 stat points into Vitality.')).toBeInTheDocument()
    expect(
      within(actions).getByText(
        'Equip Hellfire Torch and Black Cleft (Magic Sunder) in a Charm.',
      ),
    ).toBeInTheDocument()

    expect(screen.getByText('1 skill point this level, 78 spent so far.')).toBeInTheDocument()
    expect(screen.getByText('Abyss 17')).toBeInTheDocument()
    expect(screen.getByText('Miasma Chains 20')).toBeInTheDocument()
    expect(screen.getByText('Miasma Bolt 15')).toBeInTheDocument()
    expect(screen.getByText('Sigil Death 8')).toBeInTheDocument()
    expect(screen.getByText('Enhanced Entropy 7')).toBeInTheDocument()
    expect(screen.getByText('Summon Goatman 1')).toBeInTheDocument()

    const spentSoFar = screen
      .getByRole('heading', { level: 3, name: 'Points spent so far' })
      .closest<HTMLElement>('.build-stat-box')
    if (!spentSoFar) throw new Error('Missing Points spent so far box at level 75')
    expect(within(spentSoFar).getByText('Strength 33')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Dexterity 15')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Vitality 327')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Energy 0')).toBeInTheDocument()

    const charStats = screen
      .getByRole('heading', { level: 3, name: 'Character stats' })
      .closest<HTMLElement>('.build-stat-box')
    if (!charStats) throw new Error('Missing Character stats box')
    expect(within(charStats).getByText('Strength 48')).toBeInTheDocument()
    expect(within(charStats).getByText('Dexterity 35')).toBeInTheDocument()
    expect(within(charStats).getByText('Vitality 352')).toBeInTheDocument()
    expect(within(charStats).getByText('Energy 20')).toBeInTheDocument()

    const gearGuideHeading = screen.getByRole('heading', {
      level: 2,
      name: page.gearGuide.title,
    })
    const gearGuide = gearGuideHeading.closest('details')
    expect(gearGuide).not.toBeNull()
    expect(gearGuide).not.toHaveAttribute('open')
    const notesHeading = screen.getByRole('heading', { level: 2, name: 'Notes' })
    expect(
      notesHeading.compareDocumentPosition(gearGuideHeading) & Node.DOCUMENT_POSITION_FOLLOWING,
      'level 75 gear guide comes after Notes',
    ).toBeTruthy()

    const { top, bottom } = navigationBars()
    expect(within(top).getByRole('button', { name: 'Next level' })).toBeEnabled()
    const bottomNext = within(bottom).getByRole('button', { name: 'Next: Endgame' })
    expect(bottomNext).toBeEnabled()
    fireEvent.click(bottomNext)
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'abyss-warlock-sc',
      level: 'endgame',
    })
  })

  it('renders the Abyss Warlock endgame page with gear, mercenary, breakpoints and collapsed guide', () => {
    const build = requireAbyssWarlock()
    const page = resolveBuildEndgame(build)
    const onNavigate = renderDetail('endgame')

    expect(screen.getByRole('status')).toHaveTextContent('Endgame · Level 75+')
    expect(screen.getByRole('heading', { level: 1, name: 'Abyss Warlock' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: 'Endgame' })).toBeInTheDocument()
    expect(screen.getByText(page.endgame.summary)).toBeInTheDocument()
    expect(screen.getByText(page.endgame.skillPlan.currentAt75)).toBeInTheDocument()
    expect(screen.getByText(page.endgame.skillPlan.finalTarget)).toBeInTheDocument()
    const remaining = screen.getByText(page.endgame.skillPlan.remaining)
    expect(remaining).toHaveTextContent('8 Nightmare and Hell quest skill points')
    expect(remaining).toHaveTextContent('4 per difficulty')
    expect(remaining).toHaveTextContent('10 more stat points')
    expect(screen.getByText(page.endgame.skillPlan.differenceNote ?? '')).toBeInTheDocument()

    const statTargetsSection = screen
      .getByRole('heading', { level: 2, name: 'Stat targets' })
      .closest('section')
    if (!statTargetsSection) throw new Error('Missing stat targets section')
    for (const target of page.endgame.statTargets) {
      expect(
        within(statTargetsSection).getByRole('heading', { level: 3, name: target.stat }),
      ).toBeInTheDocument()
      expect(within(statTargetsSection).getByText(target.target)).toBeInTheDocument()
      expect(within(statTargetsSection).getByText(target.note)).toBeInTheDocument()
    }

    expect(
      screen.getAllByText(/Requirement: Kriss base: 45 Dex \/ level 0; Void requires level 69/)
        .length,
    ).toBeGreaterThan(0)
    expect(
      screen.getAllByText(
        /Requirement: Occult Tome base: 82 Str \/ level 49; unique requires level 78/,
      ).length,
    ).toBeGreaterThan(0)

    const mercenarySection = screen
      .getByRole('heading', { level: 2, name: 'Mercenary' })
      .closest('section')
    if (!mercenarySection) throw new Error('Missing mercenary section')
    expect(within(mercenarySection).getByText(page.endgame.mercenary.choice)).toBeInTheDocument()
    expect(within(mercenarySection).getByText(page.endgame.mercenary.note)).toBeInTheDocument()
    expect(
      within(mercenarySection).getByRole('heading', { level: 3, name: 'Mercenary weapon' }),
    ).toBeInTheDocument()
    expect(
      within(mercenarySection).getByRole('heading', { level: 3, name: 'Mercenary armor' }),
    ).toBeInTheDocument()
    expect(
      within(mercenarySection).getByRole('heading', { level: 3, name: 'Mercenary helmet' }),
    ).toBeInTheDocument()

    const breakpointsSection = screen
      .getByRole('heading', { level: 2, name: 'Breakpoints' })
      .closest('section')
    if (!breakpointsSection) throw new Error('Missing breakpoints section')
    expect(breakpointsSection).toHaveTextContent(
      '125% on the Standard setup; 75% on the Starter and Magic Find setups.',
    )
    expect(breakpointsSection).toHaveTextContent('0, 9, 18, 30, 48, 75 and 125%')
    expect(breakpointsSection).toHaveTextContent('not spell cooldowns')
    expect(breakpointsSection).toHaveTextContent('At least 56% Faster Hit Recovery.')
    expect(breakpointsSection).toHaveTextContent(
      'No Softcore target; 52% FBR only matters on Hardcore with a block setup.',
    )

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
      within(gearGuideFold).getByRole('heading', { level: 3, name: page.gearGuide.keepTitle }),
    ).toBeInTheDocument()
    expect(within(gearGuideFold).getByText(page.gearGuide.keep[0])).toBeInTheDocument()

    const farmingHeading = screen.getByRole('heading', { level: 2, name: 'Farming spots' })
    const notesHeading = screen.getByRole('heading', { level: 2, name: 'Notes' })
    expect(
      farmingHeading.compareDocumentPosition(notesHeading) & Node.DOCUMENT_POSITION_FOLLOWING,
      'endgame Notes comes after Farming spots',
    ).toBeTruthy()
    expect(
      notesHeading.compareDocumentPosition(gearGuideHeading) & Node.DOCUMENT_POSITION_FOLLOWING,
      'endgame gear guide comes after Notes',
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
      buildId: 'abyss-warlock-sc',
      level: 75,
    })
  })
})

describe('BuildDetail abyss warlock navigation and fallbacks', () => {
  it('navigates between levels with buttons, keyboard and the picker', () => {
    const onNavigate = renderDetail(1)
    const { bottom } = navigationBars()
    fireEvent.click(within(bottom).getByRole('button', { name: 'Next: Level 2' }))
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'abyss-warlock-sc',
      level: 2,
    })

    onNavigate.mockClear()
    fireEvent.keyDown(window, { key: 'ArrowLeft' })
    expect(onNavigate).not.toHaveBeenCalled()
    fireEvent.keyDown(window, { key: 'ArrowRight' })
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'abyss-warlock-sc',
      level: 2,
    })

    const picker = screen.getByLabelText('Level') as HTMLSelectElement
    expect(picker.value).toBe('1')
    fireEvent.change(picker, { target: { value: '40' } })
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'abyss-warlock-sc',
      level: 40,
    })
    onNavigate.mockClear()
    fireEvent.change(picker, { target: { value: 'endgame' } })
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'abyss-warlock-sc',
      level: 'endgame',
    })

    cleanup()
    const endgameNavigate = renderDetail('endgame')
    fireEvent.keyDown(window, { key: 'ArrowRight' })
    expect(endgameNavigate).not.toHaveBeenCalled()
    fireEvent.keyDown(window, { key: 'ArrowLeft' })
    expect(endgameNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'abyss-warlock-sc',
      level: 75,
    })
  })

  it('falls back to level 1 for invalid levels and marks the build unavailable on d2r', () => {
    renderDetail(999)
    expect(screen.getByRole('heading', { level: 2, name: 'Level 1' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { level: 2, name: 'Level 75' })).not.toBeInTheDocument()
    cleanup()

    const d2rNavigate = renderDetail(40, { version: 'd2r' })
    expect(screen.getByText('This build is not available in D2R.')).toBeInTheDocument()
    expect(
      screen.queryByRole('heading', { level: 1, name: 'Abyss Warlock' }),
    ).not.toBeInTheDocument()
    const back = screen.getByRole('link', { name: 'Back to builds' })
    expect(back).toHaveAttribute('href', '#/d2r/builds')
    fireEvent.click(back)
    expect(d2rNavigate).toHaveBeenCalledWith({ kind: 'builds', version: 'd2r' })
    cleanup()

    renderDetail(undefined, { buildId: 'not-a-build' })
    expect(screen.getByText('That build is not in this guide.')).toBeInTheDocument()
    expect(
      screen.queryByRole('heading', { level: 1, name: 'Abyss Warlock' }),
    ).not.toBeInTheDocument()
  })

  it('parses abyss warlock routes and rejects the build outside d2r-rotw', () => {
    expect(parseRoute('#/d2r-rotw/builds/abyss-warlock-sc')).toEqual({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'abyss-warlock-sc',
    })
    expect(parseRoute('#/d2r-rotw/builds/abyss-warlock-sc/40')).toEqual({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'abyss-warlock-sc',
      level: 40,
    })
    expect(parseRoute('#/d2r-rotw/builds/abyss-warlock-sc/endgame')).toEqual({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'abyss-warlock-sc',
      level: 'endgame',
    })
    expect(parseRoute('#/d2r-rotw/builds/ABYSS-WARLOCK-SC/75')).toEqual({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'abyss-warlock-sc',
      level: 75,
    })
    for (const invalid of ['0', '76', 'abc', '2.5', '-1']) {
      expect(parseRoute(`#/d2r-rotw/builds/abyss-warlock-sc/${invalid}`)).toEqual({
        kind: 'build',
        version: 'd2r-rotw',
        buildId: 'abyss-warlock-sc',
      })
    }
    expect(parseRoute('#/d2r/builds/abyss-warlock-sc')).toEqual({
      kind: 'builds',
      version: 'd2r',
    })
    expect(parseRoute('#/lod/builds/abyss-warlock-sc')).toEqual({
      kind: 'builds',
      version: 'lod',
    })
    expect(parseRoute('#/d2r-rotw/builds/not-a-build')).toEqual({
      kind: 'builds',
      version: 'd2r-rotw',
    })
  })
})
