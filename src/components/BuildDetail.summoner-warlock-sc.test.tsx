import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { BuildDetail } from './BuildDetail'
import { findBuildById, resolveBuildEndgame, resolveBuildLevel } from '../data/builds'
import { parseRoute } from '../lib/route'
import type { VersionId } from '../lib/version'

function requireSummonerWarlock() {
  const build = findBuildById('summoner-warlock-sc')
  if (!build) throw new Error('Missing summoner-warlock-sc build')
  return build
}

function renderDetail(
  level: number | 'endgame' | undefined,
  options?: { version?: VersionId; buildId?: string },
) {
  const onNavigate = vi.fn()
  const version = options?.version ?? 'd2r-rotw'
  const buildId = options?.buildId ?? 'summoner-warlock-sc'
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

describe('BuildDetail summoner warlock pages', () => {
  it('renders level 1 with Softcore Warlock identity, base stats, rationale and a collapsed gear guide', () => {
    const build = requireSummonerWarlock()
    const page = resolveBuildLevel(build, 1)
    renderDetail(undefined)

    expect(screen.getByRole('heading', { level: 1, name: 'Summoner Warlock' })).toBeInTheDocument()
    expect(screen.getByText('Warlock')).toBeInTheDocument()
    expect(screen.getByText('Softcore')).toBeInTheDocument()
    expect(screen.getByText('D2R · Reign of the Warlock')).toBeInTheDocument()
    expect(screen.getByText(build.summary)).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: 'Level 1' })).toBeInTheDocument()
    expect(screen.getByText('Summon Goatman in Act 1')).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('Level 1 of 75')

    expect(screen.getByText(build.overview.why)).toBeInTheDocument()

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
    expect(
      screen.getByText(/Strength only unlocks gear and never raises demon damage/),
    ).toBeInTheDocument()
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

  it('renders level 25 with Normal Lam Esen 10 stat points and the gear guide after Quests and Notes', () => {
    const build = requireSummonerWarlock()
    const page = resolveBuildLevel(build, 25)
    renderDetail(25)

    expect(screen.getByText(`Level 25 of 75 · ${page.phase.title}`)).toBeInTheDocument()
    const actions = screen.getByRole('region', { name: 'Do this at level 25' })
    expect(within(actions).getAllByRole('listitem').map((item) => item.textContent)).toEqual(
      page.actions,
    )
    expect(within(actions).getByText('Put 1 skill point into Blood Oath.')).toBeInTheDocument()
    expect(within(actions).getByText('Put 10 stat points into Strength.')).toBeInTheDocument()
    expect(
      within(actions).getByText(
        'Use the Normal Larzuk socket reward on a white Crystal Sword, then make Spirit.',
      ),
    ).toBeInTheDocument()
    expect(
      within(actions).getByText(/^Complete Lam Esen's Tome in Act 3:/),
    ).toBeInTheDocument()
    expect(
      within(actions).getByText(/^Complete Larzuk socket reward in Act 5:/),
    ).toBeInTheDocument()

    const allocationBox = screen
      .getByRole('heading', { level: 3, name: 'Points spent this level' })
      .closest<HTMLElement>('.build-stat-box')
    if (!allocationBox) throw new Error('Missing Points spent this level box at level 25')
    expect(within(allocationBox).getByText('Strength +10')).toBeInTheDocument()

    expect(screen.getByText('1 skill point this level, 26 spent so far.')).toBeInTheDocument()
    expect(screen.getByText('Summon Goatman 18')).toBeInTheDocument()
    expect(screen.getByText('Sigil Lethargy 1')).toBeInTheDocument()
    expect(screen.getByText('Blood Oath 1')).toBeInTheDocument()

    const gearGuideHeading = screen.getByRole('heading', {
      level: 2,
      name: page.gearGuide.title,
    })
    const gearGuide = gearGuideHeading.closest('details')
    expect(gearGuide).not.toBeNull()
    expect(gearGuide).not.toHaveAttribute('open')
    for (const sectionName of ['Shop', 'Farm', 'Quests', 'Notes']) {
      const sectionHeading = screen.getByRole('heading', { level: 2, name: sectionName })
      expect(
        sectionHeading.compareDocumentPosition(gearGuideHeading) & Node.DOCUMENT_POSITION_FOLLOWING,
        `level 25 gear guide comes after ${sectionName}`,
      ).toBeTruthy()
    }
  })

  it('renders the level 75 respec with 78 skill points, 375 stat points and Warlock character totals', () => {
    const build = requireSummonerWarlock()
    const page = resolveBuildLevel(build, 75)
    const onNavigate = renderDetail(75)

    expect(screen.getByText(`Level 75 of 75 · ${page.phase.title}`)).toBeInTheDocument()
    const callout = screen.getByRole('note', { name: 'Respec callout' })
    expect(screen.getByText('Respec at level 75')).toBeInTheDocument()
    expect(callout).toHaveTextContent(
      "Use Akara's free respec: 78 skill points and 375 stat points.",
    )
    expect(within(callout).getByText(build.skillPlan.respecNote)).toBeInTheDocument()
    expect(callout).toHaveTextContent('78-point tree')
    expect(callout).toHaveTextContent('74 level-up points')
    expect(callout).toHaveTextContent('4 Normal quest points')
    expect(callout).toHaveTextContent('Bind Demon needs both Engorge and Summon Defiler')
    expect(callout).toHaveTextContent('1 Engorge and 7 Death Mark')
    expect(callout).toHaveTextContent('86-point Starter tree')

    const actions = screen.getByRole('region', { name: 'Do this at level 75' })
    expect(within(actions).getAllByRole('listitem').map((item) => item.textContent)).toEqual(
      page.actions,
    )
    expect(
      within(actions).getByText(/^Use the free Akara respec to reallocate 78 skill points:/),
    ).toBeInTheDocument()
    expect(
      within(actions).getByText(
        'Use the free respec to reallocate 375 stat points: 343 points into Vitality and 32 into Strength.',
      ),
    ).toBeInTheDocument()
    expect(
      within(actions).getByText('Equip Bone Break (physical sunder) in a Charm.'),
    ).toBeInTheDocument()
    expect(within(actions).getByText('Equip Hellfire Torch in a Charm.')).toBeInTheDocument()
    expect(within(actions).queryByText(/^Complete Akara respec/)).not.toBeInTheDocument()

    expect(
      screen.getByText('78 skill points at the level 75 respec, 78 spent so far.'),
    ).toBeInTheDocument()
    expect(screen.getByText('Summon Goatman 20')).toBeInTheDocument()
    expect(screen.getByText('Demonic Mastery 20')).toBeInTheDocument()
    expect(screen.getByText('Bind Demon 20')).toBeInTheDocument()
    expect(screen.getByText('Engorge 9')).toBeInTheDocument()
    expect(screen.getByText('Death Mark 1')).toBeInTheDocument()
    expect(screen.getByText('Blood Boil 1')).toBeInTheDocument()
    expect(screen.getByText('Summon Tainted 1')).toBeInTheDocument()
    expect(screen.getByText('Summon Defiler 1')).toBeInTheDocument()
    expect(screen.getByText('Blood Oath 1')).toBeInTheDocument()
    expect(screen.getByText('Sigil Lethargy 1')).toBeInTheDocument()
    expect(screen.getByText('Levitate 1')).toBeInTheDocument()
    expect(screen.getByText('Echoing Strike 1')).toBeInTheDocument()
    expect(screen.getByText('Blade Warp 1')).toBeInTheDocument()

    expect(
      screen.getByText('Respec stat plan: 375 points total (Strength 32, Vitality 343).'),
    ).toBeInTheDocument()
    const statsSection = screen
      .getByRole('heading', { level: 2, name: 'Stats' })
      .closest('section')
    if (!statsSection) throw new Error('Missing stats section at level 75')
    expect(
      within(statsSection).queryByRole('heading', { level: 3, name: 'Points spent this level' }),
    ).not.toBeInTheDocument()
    const spentSoFar = within(statsSection)
      .getByRole('heading', { level: 3, name: 'Points spent so far' })
      .closest<HTMLElement>('.build-stat-box')
    if (!spentSoFar) throw new Error('Missing Points spent so far box at level 75')
    expect(within(spentSoFar).getByText('Strength 32')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Dexterity 0')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Vitality 343')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Energy 0')).toBeInTheDocument()

    const charStats = within(statsSection)
      .getByRole('heading', { level: 3, name: 'Character stats' })
      .closest<HTMLElement>('.build-stat-box')
    if (!charStats) throw new Error('Missing Character stats box')
    expect(within(charStats).getByText('Strength 47')).toBeInTheDocument()
    expect(within(charStats).getByText('Dexterity 20')).toBeInTheDocument()
    expect(within(charStats).getByText('Vitality 368')).toBeInTheDocument()
    expect(within(charStats).getByText('Energy 20')).toBeInTheDocument()
    expect(within(statsSection).getByText(build.statPlan.respecNote)).toBeInTheDocument()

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
      buildId: 'summoner-warlock-sc',
      level: 'endgame',
    })
  })

  it('renders the endgame page with skill plan, stat targets, gear, mercenary, breakpoints and notes', () => {
    const build = requireSummonerWarlock()
    const page = resolveBuildEndgame(build)
    const onNavigate = renderDetail('endgame')

    expect(screen.getByRole('status')).toHaveTextContent('Endgame · Level 75+')
    expect(screen.getByRole('heading', { level: 1, name: 'Summoner Warlock' })).toBeInTheDocument()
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
      screen.getAllByText(/Requirement: 4-socket Crystal Sword base: 43 Str; Spirit requires level 25/)
        .length,
    ).toBeGreaterThan(0)
    expect(
      screen.getAllByText(
        /Requirement: Occult Tome base: 82 Str \/ level 49; unique requires level 78/,
      ).length,
    ).toBeGreaterThan(0)
    expect(
      screen.getAllByText(/Requirement: Giant Thresher base: 188 Str \/ 140 Dex \/ level 66; Infinity requires level 63/)
        .length,
    ).toBeGreaterThan(0)

    const mercenarySection = screen
      .getByRole('heading', { level: 2, name: 'Mercenary' })
      .closest('section')
    if (!mercenarySection) throw new Error('Missing mercenary section')
    expect(within(mercenarySection).getByText(page.endgame.mercenary.choice)).toBeInTheDocument()
    expect(within(mercenarySection).getByText(page.endgame.mercenary.note)).toBeInTheDocument()
    expect(
      within(mercenarySection).getByText(page.endgame.mercenary.differenceNote ?? ''),
    ).toBeInTheDocument()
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
    expect(breakpointsSection).toHaveTextContent('15 down to 9 frames')
    expect(breakpointsSection).toHaveTextContent('not demon damage')
    expect(breakpointsSection).toHaveTextContent('At least 86% Faster Hit Recovery.')
    expect(breakpointsSection).toHaveTextContent('0, 5, 10, 16, 26, 39, 56, 86 and 152%')
    expect(breakpointsSection).toHaveTextContent('13 down to 5 frames')
    expect(breakpointsSection).toHaveTextContent(
      'No Softcore target; only matters on Hardcore with a block setup.',
    )

    for (const noteTitle of [
      'Demon cap conflict',
      'Bind Demon gates conflict',
      'Hardcore tooltip conflict',
      'No Summoner leveling guide',
      'FCR conflict',
      'Mercenary conflict',
      'Starter stat point gap',
    ]) {
      expect(screen.getByText(noteTitle), `endgame note ${noteTitle}`).toBeInTheDocument()
    }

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
      within(gearGuideFold).getByRole('heading', {
        level: 3,
        name: 'Which daggers, books and gear to keep',
      }),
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
      buildId: 'summoner-warlock-sc',
      level: 75,
    })
  })
})

describe('BuildDetail summoner warlock navigation and fallbacks', () => {
  it('navigates between levels with buttons, keyboard and the picker', () => {
    const onNavigate = renderDetail(1)
    const { bottom } = navigationBars()
    fireEvent.click(within(bottom).getByRole('button', { name: 'Next: Level 2' }))
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'summoner-warlock-sc',
      level: 2,
    })

    onNavigate.mockClear()
    fireEvent.keyDown(window, { key: 'ArrowLeft' })
    expect(onNavigate).not.toHaveBeenCalled()
    fireEvent.keyDown(window, { key: 'ArrowRight' })
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'summoner-warlock-sc',
      level: 2,
    })

    const picker = screen.getByLabelText('Level') as HTMLSelectElement
    expect(picker.value).toBe('1')
    fireEvent.change(picker, { target: { value: '75' } })
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'summoner-warlock-sc',
      level: 75,
    })
    onNavigate.mockClear()
    fireEvent.change(picker, { target: { value: 'endgame' } })
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'summoner-warlock-sc',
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
      buildId: 'summoner-warlock-sc',
      level: 75,
    })
  })

  it('falls back to level 1 for invalid levels and marks the build unavailable outside d2r-rotw', () => {
    renderDetail(999)
    expect(screen.getByRole('heading', { level: 2, name: 'Level 1' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { level: 2, name: 'Level 75' })).not.toBeInTheDocument()
    cleanup()

    const d2rNavigate = renderDetail(75, { version: 'd2r' })
    expect(screen.getByText('This build is not available in D2R.')).toBeInTheDocument()
    expect(
      screen.queryByRole('heading', { level: 1, name: 'Summoner Warlock' }),
    ).not.toBeInTheDocument()
    const back = screen.getByRole('link', { name: 'Back to builds' })
    expect(back).toHaveAttribute('href', '#/d2r/builds')
    fireEvent.click(back)
    expect(d2rNavigate).toHaveBeenCalledWith({ kind: 'builds', version: 'd2r' })
    cleanup()

    renderDetail(undefined, { version: 'lod' })
    expect(screen.getByText('This build is not available in LoD.')).toBeInTheDocument()
    cleanup()

    renderDetail(undefined, { buildId: 'not-a-build' })
    expect(screen.getByText('That build is not in this guide.')).toBeInTheDocument()
    expect(
      screen.queryByRole('heading', { level: 1, name: 'Summoner Warlock' }),
    ).not.toBeInTheDocument()
  })

  it('parses summoner warlock routes and rejects the build outside d2r-rotw', () => {
    expect(parseRoute('#/d2r-rotw/builds/summoner-warlock-sc')).toEqual({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'summoner-warlock-sc',
    })
    expect(parseRoute('#/d2r-rotw/builds/summoner-warlock-sc/75')).toEqual({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'summoner-warlock-sc',
      level: 75,
    })
    expect(parseRoute('#/d2r-rotw/builds/summoner-warlock-sc/endgame')).toEqual({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'summoner-warlock-sc',
      level: 'endgame',
    })
    expect(parseRoute('#/d2r-rotw/builds/SUMMONER-WARLOCK-SC/25')).toEqual({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'summoner-warlock-sc',
      level: 25,
    })
    for (const invalid of ['0', '76', 'abc', '2.5', '-1']) {
      expect(parseRoute(`#/d2r-rotw/builds/summoner-warlock-sc/${invalid}`)).toEqual({
        kind: 'build',
        version: 'd2r-rotw',
        buildId: 'summoner-warlock-sc',
      })
    }
    expect(parseRoute('#/d2r/builds/summoner-warlock-sc')).toEqual({
      kind: 'builds',
      version: 'd2r',
    })
    expect(parseRoute('#/lod/builds/summoner-warlock-sc')).toEqual({
      kind: 'builds',
      version: 'lod',
    })
    expect(parseRoute('#/d2r-rotw/builds/not-a-build')).toEqual({
      kind: 'builds',
      version: 'd2r-rotw',
    })
  })
})
