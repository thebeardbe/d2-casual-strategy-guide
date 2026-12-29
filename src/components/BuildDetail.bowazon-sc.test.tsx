import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { BuildDetail } from './BuildDetail'
import { findBuildById, resolveBuildEndgame, resolveBuildLevel } from '../data/builds'
import type { VersionId } from '../lib/version'

function requireBowazon() {
  const build = findBuildById('bowazon-sc')
  if (!build) throw new Error('Missing bowazon-sc build')
  return build
}

function renderDetail(
  level: number | 'endgame' | undefined,
  options?: { version?: VersionId; buildId?: string },
) {
  const onNavigate = vi.fn()
  const version = options?.version ?? 'd2r-rotw'
  const buildId = options?.buildId ?? 'bowazon-sc'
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

function sectionFor(headingName: string) {
  const section = screen
    .getByRole('heading', { level: 2, name: headingName })
    .closest('section')
  if (!section) throw new Error(`Missing ${headingName} section`)
  return section
}

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

describe('BuildDetail bowazon level pages', () => {
  it('renders level 1 with Softcore identity, actions, Amazon base stats, why these stats and a collapsed gear guide after Notes', () => {
    const build = requireBowazon()
    const page = resolveBuildLevel(build, 1)
    const onNavigate = renderDetail(undefined)

    expect(
      screen.getByRole('heading', { level: 1, name: 'Physical Bowazon' }),
    ).toBeInTheDocument()
    expect(screen.getByText('Amazon')).toBeInTheDocument()
    expect(screen.getByText('Softcore')).toBeInTheDocument()
    expect(screen.getByText('D2R · Reign of the Warlock')).toBeInTheDocument()
    expect(screen.getByText(build.summary)).toBeInTheDocument()
    expect(screen.getByText('Physical bow damage')).toBeInTheDocument()
    expect(screen.getByText('Attack rating hungry')).toBeInTheDocument()
    expect(screen.getByText('Glass cannon')).toBeInTheDocument()
    expect(screen.getByText('Solo friendly')).toBeInTheDocument()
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
    expect(
      within(skillsSection).getByText('No skill points to spend this level.'),
    ).toBeInTheDocument()
    expect(within(skillsSection).getByText('No skills learned yet.')).toBeInTheDocument()

    const { statsSection, box: charStats } = statBox('Character stats')
    expect(within(charStats).getByText('Strength 20')).toBeInTheDocument()
    expect(within(charStats).getByText('Dexterity 25')).toBeInTheDocument()
    expect(within(charStats).getByText('Vitality 20')).toBeInTheDocument()
    expect(within(charStats).getByText('Energy 15')).toBeInTheDocument()
    const { box: spentThisLevel } = statBox('Points spent this level')
    expect(within(spentThisLevel).getByText('No points to spend at level 1.')).toBeInTheDocument()
    const { box: spentSoFar } = statBox('Points spent so far')
    expect(within(spentSoFar).getByText('Strength 0')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Dexterity 0')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Vitality 0')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Energy 0')).toBeInTheDocument()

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
    expect(within(gearSection).getByText(/Level 2: Hunter's Bow or any bow/)).toBeInTheDocument()
    expect(
      within(gearSection).getByText(/Level 6: 3-socket Gemmed Hunter's Bow/),
    ).toBeInTheDocument()
    expect(
      within(gearSection).queryByRole('heading', { level: 3, name: 'Wearing now' }),
    ).not.toBeInTheDocument()
    expect(
      within(gearSection).getByRole('heading', { level: 3, name: 'Coming up' }),
    ).toBeInTheDocument()

    expect(
      screen.getByText('Amazon base stats: 20 Strength, 25 Dexterity, 20 Vitality and 15 Energy.'),
    ).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: 'Sources for level 1' })).toBeInTheDocument()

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

  it('renders the level 37 respec callout with 40 skill points and 185 stat points', () => {
    const page = resolveBuildLevel(requireBowazon(), 37)
    renderDetail(37)

    expect(screen.getByText(`Level 37 of 75 · ${page.phase.title}`)).toBeInTheDocument()
    const callout = screen.getByRole('note', { name: 'Respec callout' })
    expect(callout).toHaveTextContent('Respec at level 37')
    expect(callout).toHaveTextContent(
      "Use Akara's free respec: 40 skill points and 185 stat points.",
    )
    expect(callout).toHaveTextContent('40 points')
    expect(callout).toHaveTextContent('36 level-up points')
    expect(callout).toHaveTextContent('4 Normal quest points')
    expect(callout).toHaveTextContent('optional')
    expect(callout).toHaveTextContent('prereq chains')

    const actions = screen.getByRole('region', { name: 'Do this at level 37' })
    expect(within(actions).getAllByRole('listitem').map((item) => item.textContent)).toEqual(
      page.actions,
    )
    expect(
      within(actions).getByText(
        'Use the free Akara respec to reallocate 40 skill points: Magic Arrow 1, Cold Arrow 1, Multiple Shot 7, Guided Arrow 20, Critical Strike 2, Penetrate 8, Pierce 1.',
      ),
    ).toBeInTheDocument()
    expect(
      within(actions).getByText(
        'Use the free respec to reallocate 185 stat points: 70 points into Vitality and 65 into Dexterity and 40 into Strength and 10 into Energy.',
      ),
    ).toBeInTheDocument()
    expect(
      within(actions).getByText(
        'Optional: Make Smoke in a 2-socket body armor if you need resistances; it is also the mercenary armor in both runs.',
      ),
    ).toBeInTheDocument()
    expect(within(actions).queryByText(/^Complete Akara respec/)).not.toBeInTheDocument()

    const skillsSection = sectionFor('Skills')
    expect(
      within(skillsSection).getByText('40 skill points at the level 37 respec, 40 spent so far.'),
    ).toBeInTheDocument()
    for (const line of [
      'Magic Arrow 1',
      'Cold Arrow 1',
      'Multiple Shot 7',
      'Guided Arrow 20',
      'Critical Strike 2',
      'Penetrate 8',
      'Pierce 1',
    ]) {
      expect(within(skillsSection).getByText(line), `skills so far ${line}`).toBeInTheDocument()
    }
    expect(within(skillsSection).getByText(/Put 20 points into Guided Arrow\./)).toBeInTheDocument()

    const { statsSection, box: spentSoFar } = statBox('Points spent so far')
    expect(within(spentSoFar).getByText('Strength 40')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Dexterity 65')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Vitality 70')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Energy 10')).toBeInTheDocument()
    const { box: charStats } = statBox('Character stats')
    expect(within(charStats).getByText('Strength 60')).toBeInTheDocument()
    expect(within(charStats).getByText('Dexterity 90')).toBeInTheDocument()
    expect(within(charStats).getByText('Vitality 90')).toBeInTheDocument()
    expect(within(charStats).getByText('Energy 25')).toBeInTheDocument()
    expect(
      within(statsSection).getByText(
        'Respec stat plan: 185 points total (Strength 40, Dexterity 65, Vitality 70, Energy 10).',
      ),
    ).toBeInTheDocument()
    expect(
      within(statsSection).queryByRole('heading', { level: 3, name: 'Points spent this level' }),
    ).not.toBeInTheDocument()
    expect(within(statsSection).queryByText(/Vitality \+5/)).not.toBeInTheDocument()
    expect(
      within(statsSection).getByRole('heading', { level: 3, name: 'Why these stats' }),
    ).toBeInTheDocument()

    const gearSection = sectionFor('Gear at this level')
    expect(within(gearSection).getByText('Base: 2-socket Quilted Armor')).toBeInTheDocument()
    expect(
      within(gearSection).getByText('Requirement: Quilted Armor 12 Str; Smoke requires level 37'),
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
      'level 37 Farm comes before Quests',
    ).toBeTruthy()
    expect(
      questsHeading.compareDocumentPosition(notesHeading) & Node.DOCUMENT_POSITION_FOLLOWING,
      'level 37 Quests comes before Notes',
    ).toBeTruthy()
    expect(
      notesHeading.compareDocumentPosition(gearGuideHeading) & Node.DOCUMENT_POSITION_FOLLOWING,
      'level 37 gear guide comes after Notes',
    ).toBeTruthy()

    const { bottom } = navigationBars()
    expect(within(bottom).getByRole('button', { name: 'Previous: Level 36' })).toBeEnabled()
    expect(within(bottom).getByRole('button', { name: 'Next: Level 38' })).toBeEnabled()
  })

  it('renders level 75 with 78 skill points, 375 allocated stats and production character stats', () => {
    const page = resolveBuildLevel(requireBowazon(), 75)
    const onNavigate = renderDetail(75)

    expect(screen.getByText(`Level 75 of 75 · ${page.phase.title}`)).toBeInTheDocument()
    expect(screen.queryByRole('note', { name: 'Respec callout' })).not.toBeInTheDocument()

    const actions = screen.getByRole('region', { name: 'Do this at level 75' })
    expect(within(actions).getAllByRole('listitem').map((item) => item.textContent)).toEqual(
      page.actions,
    )
    expect(
      within(actions).getByText('Put 1 skill point into Critical Strike.'),
    ).toBeInTheDocument()
    expect(
      within(actions).getByText('Put 4 points into Vitality and 1 into Dexterity.'),
    ).toBeInTheDocument()

    const skillsSection = sectionFor('Skills')
    expect(
      within(skillsSection).getByText('1 skill point this level, 78 spent so far.'),
    ).toBeInTheDocument()
    for (const line of [
      'Magic Arrow 1',
      'Cold Arrow 1',
      'Multiple Shot 8',
      'Guided Arrow 20',
      'Critical Strike 4',
      'Penetrate 20',
      'Pierce 6',
      'Dodge 1',
      'Avoid 1',
      'Evade 1',
      'Inner Sight 1',
      'Strafe 14',
    ]) {
      expect(within(skillsSection).getByText(line), `skills so far ${line}`).toBeInTheDocument()
    }

    const { statsSection, box: spentThisLevel } = statBox('Points spent this level')
    expect(within(spentThisLevel).getByText('Dexterity +1')).toBeInTheDocument()
    expect(within(spentThisLevel).getByText('Vitality +4')).toBeInTheDocument()
    const { box: spentSoFar } = statBox('Points spent so far')
    expect(within(spentSoFar).getByText('Strength 74')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Dexterity 107')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Vitality 174')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Energy 20')).toBeInTheDocument()
    const { box: charStats } = statBox('Character stats')
    expect(within(charStats).getByText('Strength 94')).toBeInTheDocument()
    expect(within(charStats).getByText('Dexterity 132')).toBeInTheDocument()
    expect(within(charStats).getByText('Vitality 194')).toBeInTheDocument()
    expect(within(charStats).getByText('Energy 35')).toBeInTheDocument()
    expect(
      within(statsSection).getByRole('heading', { level: 3, name: 'Why these stats' }),
    ).toBeInTheDocument()

    const gearSection = sectionFor('Gear at this level')
    expect(
      within(gearSection).getByRole('heading', { level: 3, name: 'Wearing now' }),
    ).toBeInTheDocument()
    expect(within(gearSection).getByText(/Weapon: Windforce/)).toBeInTheDocument()
    expect(
      within(gearSection).queryByRole('heading', { level: 3, name: 'Coming up' }),
    ).not.toBeInTheDocument()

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
      buildId: 'bowazon-sc',
      level: 'endgame',
    })
  })

  it('renders the bowazon endgame page with complete sections, links, collapsed gear guide after Notes and boundary navigation', () => {
    const build = requireBowazon()
    const page = resolveBuildEndgame(build)
    const onNavigate = renderDetail('endgame')

    expect(screen.getByRole('status')).toHaveTextContent('Endgame · Level 75+')
    expect(
      screen.getByRole('heading', { level: 1, name: 'Physical Bowazon' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: 'Endgame' })).toBeInTheDocument()
    expect(screen.getByText(page.endgame.summary)).toBeInTheDocument()

    const skillPlanSection = sectionFor('Skill plan')
    expect(within(skillPlanSection).getByText('Current at 75')).toBeInTheDocument()
    expect(within(skillPlanSection).getByText('Final target')).toBeInTheDocument()
    expect(within(skillPlanSection).getByText('Remaining')).toBeInTheDocument()
    expect(within(skillPlanSection).getByText('Difference')).toBeInTheDocument()
    expect(within(skillPlanSection).getByText(page.endgame.skillPlan.currentAt75)).toBeInTheDocument()
    expect(within(skillPlanSection).getByText(page.endgame.skillPlan.finalTarget)).toBeInTheDocument()
    expect(within(skillPlanSection).getByText(page.endgame.skillPlan.remaining)).toBeInTheDocument()
    expect(
      within(skillPlanSection).getByText(page.endgame.skillPlan.differenceNote ?? ''),
    ).toBeInTheDocument()

    const statTargetsSection = sectionFor('Stat targets')
    for (const stat of ['Strength', 'Dexterity', 'Vitality', 'Energy']) {
      expect(
        within(statTargetsSection).getByRole('heading', { level: 3, name: stat }),
      ).toBeInTheDocument()
    }
    expect(within(statTargetsSection).getByText(/94 total at level 75 \(74 allocated\)/)).toBeInTheDocument()
    expect(
      within(statTargetsSection).getByText(/194 total at level 75 \(174 allocated\), plus 10/),
    ).toBeInTheDocument()
    expect(
      within(statTargetsSection).getByText(/35 total at level 75 \(20 allocated\)/),
    ).toBeInTheDocument()

    const gearSection = sectionFor('Gear')
    expect(within(gearSection).getAllByText('Budget').length).toBeGreaterThan(0)
    expect(within(gearSection).getAllByText('Mid').length).toBeGreaterThan(0)
    expect(within(gearSection).getAllByText('Best').length).toBeGreaterThan(0)
    const fortitudeLink = within(gearSection).getByRole('link', { name: 'Fortitude' })
    expect(fortitudeLink).toHaveAttribute('href', '#/d2r-rotw/runewords/fortitude')
    expect(
      within(gearSection).getByText(
        'Requirement: Dusk Shroud 77 Str / level 49; Fortitude requires level 59',
      ),
    ).toBeInTheDocument()
    expect(
      within(gearSection).queryByText(/No single base is pinned|check the item tooltip/i),
    ).not.toBeInTheDocument()

    const mercenarySection = sectionFor('Mercenary')
    expect(within(mercenarySection).getByText(page.endgame.mercenary.choice)).toBeInTheDocument()
    expect(within(mercenarySection).getByText(page.endgame.mercenary.note)).toBeInTheDocument()
    if (page.endgame.mercenary.differenceNote) {
      expect(
        within(mercenarySection).getByText(page.endgame.mercenary.differenceNote),
      ).toBeInTheDocument()
    }
    expect(
      within(mercenarySection).getByRole('heading', { level: 3, name: 'Mercenary weapon' }),
    ).toBeInTheDocument()
    const mercInsightLink = within(mercenarySection).getByRole('link', { name: 'Insight' })
    expect(mercInsightLink).toHaveAttribute('href', '#/d2r-rotw/runewords/insight')
    expect(
      within(mercenarySection).getByText(
        'Requirement: Partizan 113 Str / 67 Dex / level 23; Insight requires level 27',
      ),
    ).toBeInTheDocument()

    const breakpointsSection = sectionFor('Breakpoints')
    expect(breakpointsSection).toHaveTextContent(
      '4/2/6 maximum frame breakpoint with level 12 Fanaticism, Hustle buff and 19% off-weapon IAS.',
    )
    expect(breakpointsSection).toHaveTextContent('11 frame Strafe')
    expect(breakpointsSection).toHaveTextContent('13 frame Strafe')
    expect(breakpointsSection).toHaveTextContent('32% minimum.')
    expect(breakpointsSection).toHaveTextContent('Not required.')
    expect(breakpointsSection).toHaveTextContent('69% at slvl 9')
    expect(breakpointsSection).toHaveTextContent('100% with Razortail')
    expect(breakpointsSection).toHaveTextContent('95% against Act 5 Hell super uniques')

    const farmingHeading = screen.getByRole('heading', { level: 2, name: 'Farming spots' })
    const notesHeading = screen.getByRole('heading', { level: 2, name: 'Notes' })
    expect(
      farmingHeading.compareDocumentPosition(notesHeading) & Node.DOCUMENT_POSITION_FOLLOWING,
      'Farming spots comes before Notes',
    ).toBeTruthy()
    expect(screen.getAllByText('Starter friendly').length).toBeGreaterThan(0)
    expect(screen.getByRole('heading', { level: 3, name: /The Pit/ })).toBeInTheDocument()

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
    expect(within(top).getByRole('button', { name: 'Previous level' })).toBeEnabled()
    expect(within(top).getByRole('button', { name: 'Next level' })).toBeDisabled()
    expect(within(bottom).getByRole('button', { name: 'Next level' })).toBeDisabled()
    const bottomPrevious = within(bottom).getByRole('button', { name: 'Previous: Level 75' })
    expect(bottomPrevious).toBeEnabled()
    fireEvent.click(bottomPrevious)
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'bowazon-sc',
      level: 75,
    })
  })
})

describe('BuildDetail bowazon navigation and fallbacks', () => {
  it('jumps to chosen bowazon levels and endgame from the picker', () => {
    const onNavigate = renderDetail(1)
    const picker = screen.getByLabelText('Level') as HTMLSelectElement
    expect(picker.value).toBe('1')

    fireEvent.change(picker, { target: { value: '37' } })
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'bowazon-sc',
      level: 37,
    })
    onNavigate.mockClear()
    fireEvent.change(picker, { target: { value: '75' } })
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'bowazon-sc',
      level: 75,
    })
    onNavigate.mockClear()
    fireEvent.change(picker, { target: { value: 'endgame' } })
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'bowazon-sc',
      level: 'endgame',
    })
  })

  it('navigates with keyboard and stops at level 1 and endgame boundaries', () => {
    const onNavigate = renderDetail(1)
    fireEvent.keyDown(window, { key: 'ArrowLeft' })
    expect(onNavigate).not.toHaveBeenCalled()
    fireEvent.keyDown(window, { key: 'ArrowRight' })
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'bowazon-sc',
      level: 2,
    })

    cleanup()
    const level75Navigate = renderDetail(75)
    fireEvent.keyDown(window, { key: 'ArrowLeft' })
    expect(level75Navigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'bowazon-sc',
      level: 74,
    })
    level75Navigate.mockClear()
    fireEvent.keyDown(window, { key: 'ArrowRight' })
    expect(level75Navigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'bowazon-sc',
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
      buildId: 'bowazon-sc',
      level: 75,
    })
  })

  it('falls back to level 1 for invalid levels and shows unavailable or unknown build notices', () => {
    renderDetail(999)
    expect(screen.getByRole('heading', { level: 2, name: 'Level 1' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { level: 2, name: 'Level 75' })).not.toBeInTheDocument()
    cleanup()

    renderDetail(0)
    expect(screen.getByRole('heading', { level: 2, name: 'Level 1' })).toBeInTheDocument()
    cleanup()

    const lodNavigate = renderDetail(37, { version: 'lod' })
    expect(screen.getByText('This build is not available in LoD.')).toBeInTheDocument()
    const back = screen.getByRole('link', { name: 'Back to builds' })
    expect(back).toHaveAttribute('href', '#/lod/builds')
    fireEvent.click(back)
    expect(lodNavigate).toHaveBeenCalledWith({ kind: 'builds', version: 'lod' })
    cleanup()

    const d2rNavigate = renderDetail(1, { version: 'd2r' })
    expect(
      screen.getByRole('heading', { level: 1, name: 'Physical Bowazon' }),
    ).toBeInTheDocument()
    expect(screen.getByText('D2R')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('link', { name: 'Back to builds' }))
    expect(d2rNavigate).toHaveBeenCalledWith({ kind: 'builds', version: 'd2r' })
    cleanup()

    renderDetail(undefined, { buildId: 'not-a-build' })
    expect(screen.getByText('That build is not in this guide.')).toBeInTheDocument()
    expect(
      screen.queryByRole('heading', { level: 1, name: 'Physical Bowazon' }),
    ).not.toBeInTheDocument()
  })
})
