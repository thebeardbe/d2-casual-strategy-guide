import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { BuildDetail } from './BuildDetail'
import { findBuildById, resolveBuildEndgame, resolveBuildLevel } from '../data/builds'
import { parseRoute } from '../lib/route'
import type { VersionId } from '../lib/version'

function requireBuild() {
  const build = findBuildById('charged-strike-javazon-sc')
  if (!build) throw new Error('Missing charged-strike-javazon-sc build')
  return build
}

function renderDetail(
  level: number | 'endgame' | undefined,
  options?: { version?: VersionId; buildId?: string },
) {
  const onNavigate = vi.fn()
  const version = options?.version ?? 'd2r-rotw'
  const buildId = options?.buildId ?? 'charged-strike-javazon-sc'
  render(
    <BuildDetail version={version} buildId={buildId} level={level} onNavigate={onNavigate} />,
  )
  return onNavigate
}

function navigationBars() {
  const navs = screen.getAllByRole('navigation', { name: 'Level navigation' })
  if (navs.length !== 2) throw new Error(`Expected 2 level navigation bars, got ${navs.length}`)
  return { top: navs[0], bottom: navs[1] }
}

function sectionFor(headingName: string) {
  const section = screen
    .getByRole('heading', { level: 2, name: headingName })
    .closest('section')
  if (!section) throw new Error(`Missing ${headingName} section`)
  return section
}

function statBox(title: string) {
  const statsSection = screen
    .getByRole('heading', { level: 2, name: 'Stats' })
    .closest('section')
  if (!statsSection) throw new Error('Missing stats section')
  const box = within(statsSection)
    .getByRole('heading', { level: 3, name: title })
    .closest<HTMLElement>('.build-stat-box')
  if (!box) throw new Error(`Missing ${title} box`)
  return { statsSection, box }
}

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

describe('BuildDetail charged strike javazon level pages', () => {
  it('renders level 1 with Softcore identity, actions, Amazon base stats, why these stats and a collapsed gear guide', () => {
    const build = requireBuild()
    const page = resolveBuildLevel(build, 1)
    const onNavigate = renderDetail(undefined)

    expect(
      screen.getByRole('heading', { level: 1, name: 'Charged Strike Javazon' }),
    ).toBeInTheDocument()
    expect(screen.getByText('Amazon')).toBeInTheDocument()
    expect(screen.getByText('Softcore')).toBeInTheDocument()
    expect(screen.getByText('D2R · Reign of the Warlock')).toBeInTheDocument()
    expect(screen.getByText(build.summary)).toBeInTheDocument()
    expect(screen.getByText('Lightning damage')).toBeInTheDocument()
    expect(screen.getByText('Boss killer')).toBeInTheDocument()
    expect(screen.getByText('Ubers capable')).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: 'Level 1' })).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('Level 1 of 75')
    expect(screen.getByText('Start in Act 1')).toBeInTheDocument()

    const actions = screen.getByRole('region', { name: 'Do this at level 1' })
    expect(within(actions).getAllByRole('listitem').map((item) => item.textContent)).toEqual(
      page.actions,
    )
    expect(
      within(actions).getByText(
        'Create the Amazon on Softcore and Normal, start Act 1 and clear the Den of Evil.',
      ),
    ).toBeInTheDocument()

    const skillsSection = sectionFor('Skills')
    expect(within(skillsSection).getByText('No skill points at level 1 yet.')).toBeInTheDocument()
    expect(within(skillsSection).getByText('No skills learned yet.')).toBeInTheDocument()

    const { statsSection, box: charStats } = statBox('Character stats')
    expect(within(charStats).getByText('Strength 20')).toBeInTheDocument()
    expect(within(charStats).getByText('Dexterity 25')).toBeInTheDocument()
    expect(within(charStats).getByText('Vitality 20')).toBeInTheDocument()
    expect(within(charStats).getByText('Energy 15')).toBeInTheDocument()
    const { box: spentThisLevel } = statBox('Points spent this level')
    expect(within(spentThisLevel).getByText('No points to spend at level 1.')).toBeInTheDocument()
    const rationale = within(statsSection)
      .getByRole('heading', { level: 3, name: 'Why these stats' })
      .closest<HTMLElement>('.build-stat-rationale')
    if (!rationale) throw new Error('Missing Why these stats block')
    const rationaleItems = within(rationale).getAllByRole('listitem')
    expect(rationaleItems).toHaveLength(4)
    expect(rationaleItems.map((item) => item.textContent)).toEqual([
      expect.stringMatching(/^Strength:/),
      expect.stringMatching(/^Dexterity:/),
      expect.stringMatching(/^Vitality:/),
      expect.stringMatching(/^Energy:/),
    ])
    expect(within(rationale).queryByText(/\(derived\)/)).not.toBeInTheDocument()

    const gearSection = sectionFor('Gear at this level')
    for (const item of page.nextGear) {
      expect(
        within(gearSection).getByText(new RegExp(`Level ${item.level}: ${item.item}`)),
      ).toBeInTheDocument()
    }
    expect(within(gearSection).getByText(/Level 2: Plain javelins/)).toBeInTheDocument()
    expect(within(gearSection).getByText(/Level 6: Death's Hand/)).toBeInTheDocument()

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
    const notesHeading = screen.getByRole('heading', { level: 2, name: 'Notes' })
    expect(
      notesHeading.compareDocumentPosition(gearGuideHeading) & Node.DOCUMENT_POSITION_FOLLOWING,
      'level 1 gear guide comes after Notes',
    ).toBeTruthy()

    const { top, bottom } = navigationBars()
    expect(within(top).getByRole('button', { name: 'Previous level' })).toBeDisabled()
    expect(within(top).getByRole('button', { name: 'Next level' })).toBeEnabled()
    expect(within(bottom).getByRole('button', { name: 'Next: Level 2' })).toBeEnabled()
    expect(screen.getAllByRole('option')).toHaveLength(76)

    const back = screen.getByRole('link', { name: 'Back to builds' })
    expect(back).toHaveAttribute('href', '#/d2r-rotw/builds')
    fireEvent.click(back)
    expect(onNavigate).toHaveBeenCalledWith({ kind: 'builds', version: 'd2r-rotw' })
  })

  it('renders the level 38 respec callout with 41 skill points and 190 stat points', () => {
    const page = resolveBuildLevel(requireBuild(), 38)
    renderDetail(38)

    expect(screen.getByText(`Level 38 of 75 · ${page.phase.title}`)).toBeInTheDocument()
    const callout = screen.getByRole('note', { name: 'Respec callout' })
    expect(callout).toHaveTextContent('Respec at level 38')
    expect(callout).toHaveTextContent("Use Akara's free respec: 41 skill points and 190 stat points.")
    expect(callout.textContent).toContain(page.respec?.note ?? '')
    expect(callout).toHaveTextContent('41 points')
    expect(callout).toHaveTextContent('37 level-up points')
    expect(callout).toHaveTextContent('4 Normal quest points')
    expect(callout).toHaveTextContent('starts Pierce at 2')

    const actions = screen.getByRole('region', { name: 'Do this at level 38' })
    expect(within(actions).getAllByRole('listitem').map((item) => item.textContent)).toEqual(
      page.actions,
    )
    expect(
      within(actions).getByText(/^Use the free Akara respec to reallocate 41 skill points:/),
    ).toBeInTheDocument()
    expect(
      within(actions).getByText(
        'Use the free respec to reallocate 190 stat points: 141 points into Vitality and 27 into Strength and 22 into Dexterity.',
      ),
    ).toBeInTheDocument()
    expect(within(actions).queryByText(/^Complete Akara respec/)).not.toBeInTheDocument()

    const skillsSection = sectionFor('Skills')
    expect(
      within(skillsSection).getByText('41 skill points at the level 38 respec, 41 spent so far.'),
    ).toBeInTheDocument()
    for (const line of [
      'Charged Strike 20',
      'Lightning Strike 10',
      'Pierce 2',
      'Jab 1',
      'Poison Javelin 1',
      'Power Strike 1',
      'Lightning Bolt 1',
      'Critical Strike 1',
      'Penetrate 1',
      'Dodge 1',
      'Avoid 1',
      'Evade 1',
    ]) {
      expect(within(skillsSection).getByText(line), `skills so far ${line}`).toBeInTheDocument()
    }

    const { statsSection, box: spentSoFar } = statBox('Points spent so far')
    expect(within(spentSoFar).getByText('Strength 27')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Dexterity 22')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Vitality 141')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Energy 0')).toBeInTheDocument()
    const { box: charStats } = statBox('Character stats')
    expect(within(charStats).getByText('Strength 47')).toBeInTheDocument()
    expect(within(charStats).getByText('Dexterity 47')).toBeInTheDocument()
    expect(within(charStats).getByText('Vitality 161')).toBeInTheDocument()
    expect(within(charStats).getByText('Energy 15')).toBeInTheDocument()
    expect(
      within(statsSection).getByText(
        'Respec stat plan: 190 points total (Strength 27, Dexterity 22, Vitality 141).',
      ),
    ).toBeInTheDocument()
    expect(
      within(statsSection).queryByRole('heading', { level: 3, name: 'Points spent this level' }),
    ).not.toBeInTheDocument()
    expect(within(statsSection).queryByText(/Vitality \+5/)).not.toBeInTheDocument()
    expect(within(statsSection).getByText(/The level 38 respec gives 190 stat points/)).toBeInTheDocument()
    expect(
      within(statsSection).getByRole('heading', { level: 3, name: 'Why these stats' }),
    ).toBeInTheDocument()

    const gearGuideHeading = screen.getByRole('heading', {
      level: 2,
      name: page.gearGuide.title,
    })
    const gearGuideFold = gearGuideHeading.closest('details')
    expect(gearGuideFold).not.toBeNull()
    expect(gearGuideFold).not.toHaveAttribute('open')
    const farmHeading = screen.getByRole('heading', { level: 2, name: 'Farm' })
    const questsHeading = screen.getByRole('heading', { level: 2, name: 'Quests' })
    const notesHeading = screen.getByRole('heading', { level: 2, name: 'Notes' })
    expect(
      farmHeading.compareDocumentPosition(questsHeading) & Node.DOCUMENT_POSITION_FOLLOWING,
      'level 38 Farm comes before Quests',
    ).toBeTruthy()
    expect(
      questsHeading.compareDocumentPosition(notesHeading) & Node.DOCUMENT_POSITION_FOLLOWING,
      'level 38 Quests comes before Notes',
    ).toBeTruthy()
    expect(
      notesHeading.compareDocumentPosition(gearGuideHeading) & Node.DOCUMENT_POSITION_FOLLOWING,
      'level 38 gear guide comes after Notes',
    ).toBeTruthy()
  })

  it('renders level 75 with 78 skill points, 375 allocated stats and production character stats', () => {
    const page = resolveBuildLevel(requireBuild(), 75)
    const onNavigate = renderDetail(75)

    expect(screen.getByText(`Level 75 of 75 · ${page.phase.title}`)).toBeInTheDocument()
    expect(screen.queryByRole('note', { name: 'Respec callout' })).not.toBeInTheDocument()

    const actions = screen.getByRole('region', { name: 'Do this at level 75' })
    expect(within(actions).getAllByRole('listitem').map((item) => item.textContent)).toEqual(
      page.actions,
    )
    expect(within(actions).getByText('Put 1 skill point into Lightning Bolt.')).toBeInTheDocument()
    expect(within(actions).getByText('Put all 5 stat points into Vitality.')).toBeInTheDocument()

    const skillsSection = sectionFor('Skills')
    expect(
      within(skillsSection).getByText('1 skill point this level, 78 spent so far.'),
    ).toBeInTheDocument()
    for (const line of [
      'Charged Strike 20',
      'Lightning Strike 20',
      'Power Strike 20',
      'Lightning Bolt 9',
      'Pierce 2',
      'Jab 1',
      'Poison Javelin 1',
      'Critical Strike 1',
      'Penetrate 1',
      'Dodge 1',
      'Avoid 1',
      'Evade 1',
    ]) {
      expect(within(skillsSection).getByText(line), `skills so far ${line}`).toBeInTheDocument()
    }

    const { statsSection, box: spentThisLevel } = statBox('Points spent this level')
    expect(within(spentThisLevel).getByText('Vitality +5')).toBeInTheDocument()
    const { box: spentSoFar } = statBox('Points spent so far')
    expect(within(spentSoFar).getByText('Strength 40')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Dexterity 22')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Vitality 313')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Energy 0')).toBeInTheDocument()
    const { box: charStats } = statBox('Character stats')
    expect(within(charStats).getByText('Strength 60')).toBeInTheDocument()
    expect(within(charStats).getByText('Dexterity 47')).toBeInTheDocument()
    expect(within(charStats).getByText('Vitality 333')).toBeInTheDocument()
    expect(within(charStats).getByText('Energy 15')).toBeInTheDocument()
    expect(
      within(statsSection).getByRole('heading', { level: 3, name: 'Why these stats' }),
    ).toBeInTheDocument()

    const gearGuideHeading = screen.getByRole('heading', {
      level: 2,
      name: page.gearGuide.title,
    })
    const gearGuideFold = gearGuideHeading.closest('details')
    expect(gearGuideFold).not.toBeNull()
    expect(gearGuideFold).not.toHaveAttribute('open')
    const farmHeading = screen.getByRole('heading', { level: 2, name: 'Farm' })
    const notesHeading = screen.getByRole('heading', { level: 2, name: 'Notes' })
    expect(
      farmHeading.compareDocumentPosition(notesHeading) & Node.DOCUMENT_POSITION_FOLLOWING,
      'level 75 Farm comes before Notes',
    ).toBeTruthy()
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
      buildId: 'charged-strike-javazon-sc',
      level: 'endgame',
    })
  })

  it('renders the charged strike javazon endgame page with complete sections, links, gear guide after Notes and boundary navigation', () => {
    const build = requireBuild()
    const page = resolveBuildEndgame(build)
    const onNavigate = renderDetail('endgame')

    expect(screen.getByRole('status')).toHaveTextContent('Endgame · Level 75+')
    expect(
      screen.getByRole('heading', { level: 1, name: 'Charged Strike Javazon' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: 'Endgame' })).toBeInTheDocument()
    expect(screen.getByText(page.endgame.summary)).toBeInTheDocument()

    const skillPlanSection = sectionFor('Skill plan')
    expect(within(skillPlanSection).getByText('Current at 75')).toBeInTheDocument()
    expect(within(skillPlanSection).getByText('Final target')).toBeInTheDocument()
    expect(within(skillPlanSection).getByText('Remaining')).toBeInTheDocument()
    expect(within(skillPlanSection).getByText(page.endgame.skillPlan.currentAt75)).toBeInTheDocument()
    expect(within(skillPlanSection).getByText(page.endgame.skillPlan.finalTarget)).toBeInTheDocument()
    expect(within(skillPlanSection).getByText(page.endgame.skillPlan.remaining)).toBeInTheDocument()

    const statTargetsSection = sectionFor('Stat targets')
    for (const stat of ['Strength', 'Dexterity', 'Vitality', 'Energy']) {
      expect(
        within(statTargetsSection).getByRole('heading', { level: 3, name: stat }),
      ).toBeInTheDocument()
    }
    expect(within(statTargetsSection).getByText(/Base 15; none after the respec/)).toBeInTheDocument()
    expect(within(statTargetsSection).getByText(/333 Vitality at level 75 with base Energy/)).toBeInTheDocument()

    const gearSection = sectionFor('Gear')
    expect(within(gearSection).getAllByText('Budget').length).toBeGreaterThan(0)
    expect(within(gearSection).getAllByText('Mid').length).toBeGreaterThan(0)
    expect(within(gearSection).getAllByText('Best').length).toBeGreaterThan(0)
    const enigmaLink = within(gearSection).getByRole('link', { name: 'Enigma' })
    expect(enigmaLink).toHaveAttribute('href', '#/d2r-rotw/runewords/enigma')
    const enigmaOption = page.endgame.gear
      .find((slot) => slot.slot === 'body')
      ?.options.find((option) => option.item === 'Enigma')
    expect(enigmaOption).toBeDefined()
    expect(
      within(gearSection).getByText(`Requirement: ${enigmaOption?.requirement}`),
    ).toBeInTheDocument()
    expect(
      within(gearSection).queryByText(/No single base is pinned|check the item tooltip/i),
    ).not.toBeInTheDocument()

    const mercenarySection = sectionFor('Mercenary')
    expect(within(mercenarySection).getByText(page.endgame.mercenary.choice)).toBeInTheDocument()
    expect(within(mercenarySection).getByText(page.endgame.mercenary.note)).toBeInTheDocument()
    expect(
      within(mercenarySection).getByText(page.endgame.mercenary.differenceNote ?? ''),
    ).toBeInTheDocument()
    expect(
      within(mercenarySection).getByRole('heading', { level: 3, name: 'Mercenary weapon' }),
    ).toBeInTheDocument()
    expect(
      within(mercenarySection).getAllByText(
        /Requirement: Giant Thresher 188 Str \/ 140 Dex \/ level 66; Infinity requires level 63/,
      ).length,
    ).toBeGreaterThan(0)

    const breakpointsSection = sectionFor('Breakpoints')
    expect(breakpointsSection).toHaveTextContent(
      '50% with javelins, 48% on the Ubers variant and 95% ideal on the Starter variant.',
    )
    expect(breakpointsSection).toHaveTextContent('30% to 40% is the soft target.')
    expect(breakpointsSection).toHaveTextContent('68% minimum for teleport mobility on the Standard variant.')
    expect(breakpointsSection).toHaveTextContent('32%.')
    expect(breakpointsSection).toHaveTextContent('Not a damage stat.')

    const farmingHeading = screen.getByRole('heading', { level: 2, name: 'Farming spots' })
    const notesHeading = screen.getByRole('heading', { level: 2, name: 'Notes' })
    expect(
      farmingHeading.compareDocumentPosition(notesHeading) & Node.DOCUMENT_POSITION_FOLLOWING,
      'Farming spots comes before Notes',
    ).toBeTruthy()
    expect(screen.getAllByText('Starter friendly').length).toBeGreaterThan(0)
    expect(
      screen.getAllByText(/Ubers \(Lilith, Duriel, Izual and Uber Tristram\)/).length,
    ).toBeGreaterThan(0)
    expect(screen.getByText(/Thundergod's Vigor and lightning resistance for Ubers/)).toBeInTheDocument()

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
      buildId: 'charged-strike-javazon-sc',
      level: 75,
    })
  })
})

describe('BuildDetail charged strike javazon navigation and fallbacks', () => {
  it('jumps to chosen levels and endgame from the picker', () => {
    const onNavigate = renderDetail(1)
    const picker = screen.getByLabelText('Level') as HTMLSelectElement
    expect(picker.value).toBe('1')

    fireEvent.change(picker, { target: { value: '38' } })
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'charged-strike-javazon-sc',
      level: 38,
    })
    onNavigate.mockClear()
    fireEvent.change(picker, { target: { value: 'endgame' } })
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'charged-strike-javazon-sc',
      level: 'endgame',
    })
  })

  it('navigates with keyboard and stops at level 1 and endgame boundaries', () => {
    const onNavigate = renderDetail(1)
    const { bottom } = navigationBars()
    fireEvent.click(within(bottom).getByRole('button', { name: 'Next: Level 2' }))
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'charged-strike-javazon-sc',
      level: 2,
    })

    onNavigate.mockClear()
    fireEvent.keyDown(window, { key: 'ArrowLeft' })
    expect(onNavigate).not.toHaveBeenCalled()
    fireEvent.keyDown(window, { key: 'ArrowRight' })
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'charged-strike-javazon-sc',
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
      buildId: 'charged-strike-javazon-sc',
      level: 75,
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
      screen.queryByRole('heading', { level: 1, name: 'Charged Strike Javazon' }),
    ).not.toBeInTheDocument()
  })

  it('parses charged strike javazon routes and falls back for invalid levels and unknown ids', () => {
    expect(parseRoute('#/d2r/builds/charged-strike-javazon-sc')).toEqual({
      kind: 'build',
      version: 'd2r',
      buildId: 'charged-strike-javazon-sc',
    })
    expect(parseRoute('#/d2r-rotw/builds/charged-strike-javazon-sc/38')).toEqual({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'charged-strike-javazon-sc',
      level: 38,
    })
    expect(parseRoute('#/d2r-rotw/builds/charged-strike-javazon-sc/endgame')).toEqual({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'charged-strike-javazon-sc',
      level: 'endgame',
    })
    expect(parseRoute('#/d2r/builds/CHARGED-STRIKE-JAVAZON-SC/75')).toEqual({
      kind: 'build',
      version: 'd2r',
      buildId: 'charged-strike-javazon-sc',
      level: 75,
    })
    for (const invalid of ['0', '76', 'abc', '2.5', '-1']) {
      expect(parseRoute(`#/d2r/builds/charged-strike-javazon-sc/${invalid}`)).toEqual({
        kind: 'build',
        version: 'd2r',
        buildId: 'charged-strike-javazon-sc',
      })
    }
    expect(parseRoute('#/d2r/builds/not-a-build')).toEqual({
      kind: 'builds',
      version: 'd2r',
    })
    expect(parseRoute('#/lod/builds/charged-strike-javazon-sc')).toEqual({
      kind: 'builds',
      version: 'lod',
    })
  })
})
