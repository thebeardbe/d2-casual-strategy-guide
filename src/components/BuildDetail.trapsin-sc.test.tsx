import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { BuildDetail } from './BuildDetail'
import { findBuildById, resolveBuildEndgame, resolveBuildLevel } from '../data/builds'
import { parseRoute } from '../lib/route'
import type { VersionId } from '../lib/version'

function requireTrapsinSc() {
  const build = findBuildById('trapsin-sc')
  if (!build) throw new Error('Missing trapsin-sc build')
  return build
}

function renderDetail(
  level: number | 'endgame' | undefined,
  options?: { version?: VersionId; buildId?: string },
) {
  const onNavigate = vi.fn()
  const version = options?.version ?? 'd2r-rotw'
  const buildId = options?.buildId ?? 'trapsin-sc'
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

describe('BuildDetail softcore trap assassin pages', () => {
  it('renders level 1 with Softcore identity, overview, actions, base stats and a collapsed gear guide', () => {
    const build = requireTrapsinSc()
    const page = resolveBuildLevel(build, 1)
    renderDetail(undefined)

    expect(screen.getByRole('heading', { level: 1, name: 'Trap Assassin' })).toBeInTheDocument()
    expect(screen.getByText('Assassin')).toBeInTheDocument()
    expect(screen.getByText('Softcore')).toBeInTheDocument()
    expect(screen.queryByText('Hardcore')).not.toBeInTheDocument()
    expect(screen.getByText('D2R · Reign of the Warlock')).toBeInTheDocument()
    expect(screen.getByText(build.summary)).toBeInTheDocument()

    const header = screen.getByRole('heading', { level: 1 }).closest('header')
    if (!header) throw new Error('Missing level 1 header')
    const tags = within(header).getAllByRole('listitem').map((item) => item.textContent)
    for (const tag of build.playstyleTags) {
      expect(tags, `header tag ${tag}`).toContain(tag)
    }

    const aboutHeading = screen.getByRole('heading', { level: 2, name: 'About this build' })
    const about = aboutHeading.closest('details')
    if (!about) throw new Error('Missing About this build fold')
    expect(within(about).getByText(build.overview.why)).toBeInTheDocument()
    for (const line of build.overview.strengths) {
      expect(within(about).getByText(line)).toBeInTheDocument()
    }
    for (const line of build.overview.goodToKnow) {
      expect(within(about).getByText(line)).toBeInTheDocument()
    }

    expect(screen.getByRole('heading', { level: 2, name: 'Level 1' })).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('Level 1 of 75')
    expect(screen.getByText('Start in Act 1 Normal')).toBeInTheDocument()

    const actions = screen.getByRole('region', { name: 'Do this at level 1' })
    expect(within(actions).getAllByRole('listitem').map((item) => item.textContent)).toEqual(
      page.actions,
    )
    expect(
      within(actions).getByText(
        'Create the Assassin on Softcore and Normal, start Act 1 and clear the Den of Evil.',
      ),
    ).toBeInTheDocument()

    const charStats = screen
      .getByRole('heading', { level: 3, name: 'Character stats' })
      .closest<HTMLElement>('.build-stat-box')
    if (!charStats) throw new Error('Missing Character stats box')
    expect(within(charStats).getByText('Strength 20')).toBeInTheDocument()
    expect(within(charStats).getByText('Dexterity 20')).toBeInTheDocument()
    expect(within(charStats).getByText('Vitality 20')).toBeInTheDocument()
    expect(within(charStats).getByText('Energy 25')).toBeInTheDocument()

    const rationale = screen
      .getByRole('heading', { level: 3, name: 'Why these stats' })
      .closest<HTMLElement>('.build-stat-rationale')
    if (!rationale) throw new Error('Missing Why these stats block')
    const rationaleItems = within(rationale).getAllByRole('listitem')
    expect(rationaleItems).toHaveLength(4)
    expect(rationaleItems.map((item) => item.textContent?.split(':')[0])).toEqual([
      'Strength',
      'Dexterity',
      'Vitality',
      'Energy',
    ])
    for (const item of rationaleItems) {
      expect(item.textContent, 'stat rationale derived marker').not.toContain('(derived)')
    }

    const gearGuideHeading = screen.getByRole('heading', {
      level: 2,
      name: page.gearGuide.title,
    })
    const gearGuideFold = gearGuideHeading.closest('details')
    if (!gearGuideFold) throw new Error('Missing level 1 gear guide fold')
    expect(gearGuideFold).toHaveClass('build-gear-guide')
    expect(gearGuideFold).not.toHaveAttribute('open')
    expect((gearGuideFold as HTMLDetailsElement).open).toBe(false)
    expect(within(gearGuideFold).getByText(page.gearGuide.hint)).toBeInTheDocument()
    expect(within(gearGuideFold).getByText(page.gearGuide.intro)).toBeInTheDocument()
    expect(
      within(gearGuideFold).getByRole('heading', { level: 3, name: page.gearGuide.keepTitle }),
    ).toBeInTheDocument()
    expect(within(gearGuideFold).getByText(page.gearGuide.keep[0])).toBeInTheDocument()

    expect(screen.getByRole('link', { name: 'Back to builds' })).toHaveAttribute(
      'href',
      '#/d2r-rotw/builds',
    )
    const { top, bottom } = navigationBars()
    expect(within(top).getByRole('button', { name: 'Previous level' })).toBeDisabled()
    expect(within(top).getByRole('button', { name: 'Next level' })).toBeEnabled()
    expect(within(bottom).getByRole('button', { name: 'Next: Level 2' })).toBeEnabled()
    expect(screen.getAllByRole('option')).toHaveLength(76)
  })

  it('renders the level 38 respec with 41 skill points, prerequisites and 190 stat points', () => {
    const page = resolveBuildLevel(requireTrapsinSc(), 38)
    renderDetail(38)

    expect(screen.getByText(`Level 38 of 75 · ${page.phase.title}`)).toBeInTheDocument()
    expect(screen.getByText('Softcore')).toBeInTheDocument()
    expect(screen.queryByText('Hardcore')).not.toBeInTheDocument()
    const callout = screen.getByRole('note', { name: 'Respec callout' })
    expect(callout).toHaveTextContent('Respec at level 38')
    expect(callout).toHaveTextContent(
      "Use Akara's free respec: 41 skill points and 190 stat points.",
    )
    expect(callout).toHaveTextContent('37 level-up points')
    expect(callout).toHaveTextContent('four Normal quest points')
    expect(callout).toHaveTextContent(
      'one-point Claw Mastery, Psychic Hammer, Fire Blast and Shock Web prerequisites',
    )
    expect(callout).toHaveTextContent('Charged Bolt Sentry starts at 8')
    expect(callout).toHaveTextContent('levels 39 and 40')

    const actions = screen.getByRole('region', { name: 'Do this at level 38' })
    expect(within(actions).getAllByRole('listitem').map((item) => item.textContent)).toEqual(
      page.actions,
    )
    const respecAction = within(actions).getByText(
      /^Use the free Akara respec to reallocate 41 skill points:/,
    )
    for (const phrase of [
      'Claw Mastery 1',
      'Psychic Hammer 1',
      'Burst of Speed 3',
      'Cloak of Shadows 1',
      'Mind Blast 1',
      'Fire Blast 1',
      'Shock Web 1',
      'Charged Bolt Sentry 8',
      'Lightning Sentry 15',
      'Death Sentry 9',
    ]) {
      expect(respecAction, `respec action lists ${phrase}`).toHaveTextContent(phrase)
    }
    expect(
      within(actions).getByText(
        'Use the free respec to reallocate 190 stat points: 162 points into Vitality and 28 into Strength.',
      ),
    ).toBeInTheDocument()
    expect(within(actions).queryByText(/^Complete Akara respec/)).not.toBeInTheDocument()

    expect(
      screen.getByText('41 skill points at the level 38 respec, 41 spent so far.'),
    ).toBeInTheDocument()
    const skillsSection = screen
      .getByRole('heading', { level: 2, name: 'Skills' })
      .closest('section')
    if (!skillsSection) throw new Error('Missing skills section at level 38')
    for (const line of [
      'Claw Mastery 1',
      'Psychic Hammer 1',
      'Burst of Speed 3',
      'Cloak of Shadows 1',
      'Mind Blast 1',
      'Fire Blast 1',
      'Shock Web 1',
      'Charged Bolt Sentry 8',
      'Lightning Sentry 15',
      'Death Sentry 9',
    ]) {
      expect(within(skillsSection).getByText(line), `level 38 total ${line}`).toBeInTheDocument()
    }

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
    const spentSoFar = within(statsSection)
      .getByRole('heading', { level: 3, name: 'Points spent so far' })
      .closest<HTMLElement>('.build-stat-box')
    if (!spentSoFar) throw new Error('Missing Points spent so far box at level 38')
    expect(within(spentSoFar).getByText('Strength 28')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Vitality 162')).toBeInTheDocument()
    const charStats = within(statsSection)
      .getByRole('heading', { level: 3, name: 'Character stats' })
      .closest<HTMLElement>('.build-stat-box')
    if (!charStats) throw new Error('Missing Character stats box at level 38')
    expect(within(charStats).getByText('Strength 48')).toBeInTheDocument()
    expect(within(charStats).getByText('Dexterity 20')).toBeInTheDocument()
    expect(within(charStats).getByText('Vitality 182')).toBeInTheDocument()
    expect(within(charStats).getByText('Energy 25')).toBeInTheDocument()
    expect(
      within(statsSection).getByRole('heading', { level: 3, name: 'Why these stats' }),
    ).toBeInTheDocument()

    const gearGuideHeading = screen.getByRole('heading', {
      level: 2,
      name: page.gearGuide.title,
    })
    const gearGuide = gearGuideHeading.closest('details')
    if (!gearGuide) throw new Error('Missing level 38 gear guide fold')
    expect(gearGuide).not.toHaveAttribute('open')
  })

  it('shows the level 25 Lam Esen points and positions the collapsed gear guide after Farm, Quests and Notes', () => {
    const page = resolveBuildLevel(requireTrapsinSc(), 25)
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

    const farmHeading = screen.getByRole('heading', { level: 2, name: 'Farm' })
    const questsHeading = screen.getByRole('heading', { level: 2, name: 'Quests' })
    const notesHeading = screen.getByRole('heading', { level: 2, name: 'Notes' })
    const gearGuideHeading = screen.getByRole('heading', {
      level: 2,
      name: page.gearGuide.title,
    })
    expect(
      screen.getByRole('heading', { level: 3, name: /^Lam Esen's Tome/ }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { level: 3, name: 'Act 2 mercenary in Act 4 Normal' }),
    ).toBeInTheDocument()
    expect(
      farmHeading.compareDocumentPosition(questsHeading) & Node.DOCUMENT_POSITION_FOLLOWING,
      'Farm comes before Quests',
    ).toBeTruthy()
    expect(
      questsHeading.compareDocumentPosition(notesHeading) & Node.DOCUMENT_POSITION_FOLLOWING,
      'Quests come before Notes',
    ).toBeTruthy()
    expect(
      notesHeading.compareDocumentPosition(gearGuideHeading) & Node.DOCUMENT_POSITION_FOLLOWING,
      'gear guide comes after Notes',
    ).toBeTruthy()
    const gearGuideFold = gearGuideHeading.closest('details')
    if (!gearGuideFold) throw new Error('Missing level 25 gear guide fold')
    expect(gearGuideFold).not.toHaveAttribute('open')
  })

  it('renders level 75 with maxed trap totals, 375 stat points and Endgame navigation', () => {
    const page = resolveBuildLevel(requireTrapsinSc(), 75)
    const onNavigate = renderDetail(75)

    expect(screen.getByText(`Level 75 of 75 · ${page.phase.title}`)).toBeInTheDocument()
    expect(screen.getByText('Softcore')).toBeInTheDocument()
    expect(screen.queryByText('Hardcore')).not.toBeInTheDocument()
    const actions = screen.getByRole('region', { name: 'Do this at level 75' })
    expect(within(actions).getAllByRole('listitem').map((item) => item.textContent)).toEqual(
      page.actions,
    )
    expect(within(actions).getByText('Put 1 skill point into Fire Blast.')).toBeInTheDocument()
    expect(within(actions).getByText('Put all 5 stat points into Vitality.')).toBeInTheDocument()

    expect(screen.getByText('1 skill point this level, 78 spent so far.')).toBeInTheDocument()
    const skillsSection = screen
      .getByRole('heading', { level: 2, name: 'Skills' })
      .closest('section')
    if (!skillsSection) throw new Error('Missing skills section at level 75')
    for (const line of [
      'Claw Mastery 1',
      'Psychic Hammer 1',
      'Burst of Speed 3',
      'Cloak of Shadows 1',
      'Mind Blast 1',
      'Fire Blast 2',
      'Shock Web 20',
      'Charged Bolt Sentry 20',
      'Lightning Sentry 20',
      'Death Sentry 9',
    ]) {
      expect(within(skillsSection).getByText(line), `level 75 total ${line}`).toBeInTheDocument()
    }

    const statsSection = screen
      .getByRole('heading', { level: 2, name: 'Stats' })
      .closest('section')
    if (!statsSection) throw new Error('Missing stats section at level 75')
    const allocationBox = within(statsSection)
      .getByRole('heading', { level: 3, name: 'Points spent this level' })
      .closest<HTMLElement>('.build-stat-box')
    if (!allocationBox) throw new Error('Missing Points spent this level box at level 75')
    expect(within(allocationBox).getByText('Vitality +5')).toBeInTheDocument()
    const spentSoFar = within(statsSection)
      .getByRole('heading', { level: 3, name: 'Points spent so far' })
      .closest<HTMLElement>('.build-stat-box')
    if (!spentSoFar) throw new Error('Missing Points spent so far box at level 75')
    expect(within(spentSoFar).getByText('Strength 28')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Vitality 347')).toBeInTheDocument()
    const charStats = within(statsSection)
      .getByRole('heading', { level: 3, name: 'Character stats' })
      .closest<HTMLElement>('.build-stat-box')
    if (!charStats) throw new Error('Missing Character stats box at level 75')
    expect(within(charStats).getByText('Strength 48')).toBeInTheDocument()
    expect(within(charStats).getByText('Dexterity 20')).toBeInTheDocument()
    expect(within(charStats).getByText('Vitality 367')).toBeInTheDocument()
    expect(within(charStats).getByText('Energy 25')).toBeInTheDocument()

    const gearGuide = screen
      .getByRole('heading', { level: 2, name: page.gearGuide.title })
      .closest('details')
    if (!gearGuide) throw new Error('Missing level 75 gear guide fold')
    expect(gearGuide).not.toHaveAttribute('open')

    const { top, bottom } = navigationBars()
    expect(within(top).getByRole('button', { name: 'Next level' })).toBeEnabled()
    const bottomNext = within(bottom).getByRole('button', { name: 'Next: Endgame' })
    expect(bottomNext).toBeEnabled()
    fireEvent.click(bottomNext)
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'trapsin-sc',
      level: 'endgame',
    })
  })

  it('renders the endgame page with traps, breakpoints, collapsed gear guide after Notes and boundary navigation', () => {
    const build = requireTrapsinSc()
    const page = resolveBuildEndgame(build)
    const onNavigate = renderDetail('endgame')

    expect(screen.getByRole('status')).toHaveTextContent('Endgame · Level 75+')
    expect(screen.getByRole('heading', { level: 1, name: 'Trap Assassin' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: 'Endgame' })).toBeInTheDocument()
    expect(screen.getByText('Softcore')).toBeInTheDocument()
    expect(screen.queryByText('Hardcore')).not.toBeInTheDocument()
    expect(screen.getByText(page.endgame.summary)).toBeInTheDocument()
    expect(screen.getByText(page.endgame.skillPlan.currentAt75)).toBeInTheDocument()
    expect(screen.getByText(page.endgame.skillPlan.finalTarget)).toBeInTheDocument()
    expect(screen.getByText(page.endgame.skillPlan.remaining)).toBeInTheDocument()
    for (const target of page.endgame.statTargets) {
      expect(screen.getByText(target.target), `stat target ${target.stat}`).toBeInTheDocument()
    }
    expect(
      screen.getAllByText(/Requirement: 79 Str \/ 79 Dex \/ level 37/).length,
    ).toBeGreaterThan(0)
    expect(screen.queryByText(/Check the item tooltip/i)).not.toBeInTheDocument()
    expect(screen.getAllByText('Budget').length).toBeGreaterThan(0)
    expect(screen.getAllByText('Mid').length).toBeGreaterThan(0)
    expect(screen.getAllByText('Best').length).toBeGreaterThan(0)
    const spiritLinks = screen.getAllByRole('link', { name: 'Spirit' })
    expect(spiritLinks.length).toBeGreaterThan(0)
    expect(spiritLinks[0]).toHaveAttribute('href', '#/d2r-rotw/runewords/spirit')

    expect(screen.getByText(page.endgame.mercenary.choice)).toBeInTheDocument()
    expect(screen.getByText(page.endgame.mercenary.note)).toBeInTheDocument()
    expect(screen.getByText(page.endgame.mercenary.differenceNote ?? '')).toBeInTheDocument()

    const breakpointsSection = screen
      .getByRole('heading', { level: 2, name: 'Breakpoints' })
      .closest('section')
    if (!breakpointsSection) throw new Error('Missing breakpoints section')
    expect(breakpointsSection).toHaveTextContent(
      '65% on the Maxroll Standard package; 102% on the Maxroll Magic Find package.',
    )
    expect(breakpointsSection).toHaveTextContent('IAS and weapon speed, not FCR.')
    expect(breakpointsSection).toHaveTextContent(
      'No Softcore target; 32% FBR only on Hardcore with a block setup.',
    )

    const gearGuideHeading = screen.getByRole('heading', {
      level: 2,
      name: page.gearGuide.title,
    })
    const gearGuideFold = gearGuideHeading.closest('details')
    if (!gearGuideFold) throw new Error('Missing endgame gear guide fold')
    expect(gearGuideFold).toHaveClass('build-gear-guide')
    expect(gearGuideFold).not.toHaveAttribute('open')
    expect((gearGuideFold as HTMLDetailsElement).open).toBe(false)
    expect(within(gearGuideHeading.closest('summary') ?? gearGuideFold).getByText(page.gearGuide.hint)).toBeInTheDocument()
    expect(within(gearGuideFold).getByText(page.gearGuide.intro)).toBeInTheDocument()
    const priorityTitles = within(gearGuideFold)
      .getAllByRole('heading', { level: 3 })
      .map((heading) => heading.textContent ?? '')
    for (const priority of page.gearGuide.priorities) {
      expect(
        priorityTitles.some((title) => title.startsWith(priority.name)),
        `endgame gear priority ${priority.name}`,
      ).toBe(true)
      expect(within(gearGuideFold).getByText(priority.why)).toBeInTheDocument()
    }
    expect(
      within(gearGuideFold).getByRole('heading', { level: 3, name: page.gearGuide.keepTitle }),
    ).toBeInTheDocument()
    expect(within(gearGuideFold).getByText(page.gearGuide.keepIntro)).toBeInTheDocument()
    for (const line of page.gearGuide.keep) {
      expect(within(gearGuideFold).getByText(line)).toBeInTheDocument()
    }

    const farmingHeading = screen.getByRole('heading', { level: 2, name: 'Farming spots' })
    const notesHeading = screen.getByRole('heading', { level: 2, name: 'Notes' })
    const howHeading = screen.getByRole('heading', { level: 2, name: 'How this plan works' })
    expect(
      farmingHeading.compareDocumentPosition(notesHeading) & Node.DOCUMENT_POSITION_FOLLOWING,
      'Farming spots before Notes',
    ).toBeTruthy()
    expect(
      notesHeading.compareDocumentPosition(gearGuideHeading) & Node.DOCUMENT_POSITION_FOLLOWING,
      'endgame gear guide comes after Notes',
    ).toBeTruthy()
    expect(
      gearGuideHeading.compareDocumentPosition(howHeading) & Node.DOCUMENT_POSITION_FOLLOWING,
      'endgame gear guide comes before How this plan works',
    ).toBeTruthy()

    const howFold = howHeading.closest('details')
    if (!howFold) throw new Error('Missing How this plan works fold')
    const howLists = within(howFold).getAllByRole('list')
    expect(howLists).toHaveLength(1)
    expect(within(howLists[0]).getAllByRole('listitem').map((item) => item.textContent)).toEqual(
      page.howToUse,
    )

    const { top, bottom } = navigationBars()
    expect(screen.getByLabelText('Level')).toHaveValue('endgame')
    expect(within(top).getByRole('button', { name: 'Next level' })).toBeDisabled()
    expect(within(bottom).getByRole('button', { name: 'Next level' })).toBeDisabled()
    expect(within(top).getByRole('button', { name: 'Previous level' })).toBeEnabled()
    const bottomPrevious = within(bottom).getByRole('button', { name: 'Previous: Level 75' })
    expect(bottomPrevious).toBeEnabled()
    fireEvent.click(bottomPrevious)
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'trapsin-sc',
      level: 75,
    })
  })

  it('distinguishes the softcore build from the hardcore trap assassin in the respec UI', () => {
    renderDetail(38)
    expect(screen.getByText('Softcore')).toBeInTheDocument()
    expect(screen.queryByText('Hardcore')).not.toBeInTheDocument()
    const softcoreCallout = screen.getByRole('note', { name: 'Respec callout' })
    expect(softcoreCallout).toHaveTextContent('41 skill points and 190 stat points.')
    expect(softcoreCallout).toHaveTextContent(
      'Claw Mastery, Psychic Hammer, Fire Blast and Shock Web prerequisites',
    )

    cleanup()
    renderDetail(38, { buildId: 'trapsin-hc' })
    expect(screen.getByText('Hardcore')).toBeInTheDocument()
    expect(screen.queryByText('Softcore')).not.toBeInTheDocument()
    const hardcoreCallout = screen.getByRole('note', { name: 'Respec callout' })
    expect(hardcoreCallout).toHaveTextContent('41 skill points and 190 stat points.')
    expect(screen.getByText('Respec stat plan: 190 points total (Strength 28, Vitality 162).')).toBeInTheDocument()
    const hardcoreCharStats = screen
      .getByRole('heading', { level: 3, name: 'Character stats' })
      .closest<HTMLElement>('.build-stat-box')
    if (!hardcoreCharStats) throw new Error('Missing hardcore Character stats box')
    expect(within(hardcoreCharStats).getByText('Vitality 182')).toBeInTheDocument()
  })
})

describe('BuildDetail softcore trap assassin navigation and fallbacks', () => {
  it('navigates between levels with buttons and keyboard, stopping at level 1 and endgame', () => {
    const onNavigate = renderDetail(1)
    const { bottom } = navigationBars()
    fireEvent.click(within(bottom).getByRole('button', { name: 'Next: Level 2' }))
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'trapsin-sc',
      level: 2,
    })

    onNavigate.mockClear()
    fireEvent.keyDown(window, { key: 'ArrowLeft' })
    expect(onNavigate).not.toHaveBeenCalled()
    fireEvent.keyDown(window, { key: 'ArrowRight' })
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'trapsin-sc',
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
      buildId: 'trapsin-sc',
      level: 75,
    })
  })

  it('jumps to chosen trap assassin levels and endgame from the picker and links back to builds', () => {
    const onNavigate = renderDetail(38)
    const picker = screen.getByLabelText('Level') as HTMLSelectElement
    expect(picker.value).toBe('38')

    fireEvent.change(picker, { target: { value: '75' } })
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'trapsin-sc',
      level: 75,
    })
    onNavigate.mockClear()
    fireEvent.change(picker, { target: { value: 'endgame' } })
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'trapsin-sc',
      level: 'endgame',
    })
    onNavigate.mockClear()
    fireEvent.click(screen.getByRole('link', { name: 'Back to builds' }))
    expect(onNavigate).toHaveBeenCalledWith({ kind: 'builds', version: 'd2r-rotw' })
  })

  it('supports the d2r version and falls back for invalid levels and unavailable builds', () => {
    const d2rNavigate = renderDetail(38, { version: 'd2r' })
    expect(screen.getByText('D2R')).toBeInTheDocument()
    expect(screen.queryByText('This build is not available in LoD.')).not.toBeInTheDocument()
    const { bottom } = navigationBars()
    fireEvent.click(within(bottom).getByRole('button', { name: 'Next: Level 39' }))
    expect(d2rNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r',
      buildId: 'trapsin-sc',
      level: 39,
    })
    cleanup()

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

  it('parses softcore trap assassin routes without confusing them with the hardcore build', () => {
    expect(parseRoute('#/d2r/builds/trapsin-sc')).toEqual({
      kind: 'build',
      version: 'd2r',
      buildId: 'trapsin-sc',
    })
    expect(parseRoute('#/d2r-rotw/builds/trapsin-sc/38')).toEqual({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'trapsin-sc',
      level: 38,
    })
    expect(parseRoute('#/d2r-rotw/builds/trapsin-sc/endgame')).toEqual({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'trapsin-sc',
      level: 'endgame',
    })
    expect(parseRoute('#/d2r/builds/TRAPSIN-SC/75')).toEqual({
      kind: 'build',
      version: 'd2r',
      buildId: 'trapsin-sc',
      level: 75,
    })
    for (const invalid of ['0', '76', 'abc', '2.5', '-1']) {
      expect(parseRoute(`#/d2r/builds/trapsin-sc/${invalid}`)).toEqual({
        kind: 'build',
        version: 'd2r',
        buildId: 'trapsin-sc',
      })
    }
    expect(parseRoute('#/d2r/builds/trapsin-hc')).toEqual({
      kind: 'build',
      version: 'd2r',
      buildId: 'trapsin-hc',
    })
    expect(parseRoute('#/d2r/builds/not-a-build')).toEqual({
      kind: 'builds',
      version: 'd2r',
    })
    expect(parseRoute('#/lod/builds/trapsin-sc')).toEqual({
      kind: 'builds',
      version: 'lod',
    })
  })
})
