import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { BuildDetail } from './BuildDetail'
import { findBuildById, resolveBuildEndgame, resolveBuildLevel } from '../data/builds'
import { parseRoute } from '../lib/route'
import type { VersionId } from '../lib/version'

function requireLightningSorceress() {
  const build = findBuildById('lightning-sorceress-sc')
  if (!build) throw new Error('Missing lightning-sorceress-sc build')
  return build
}

function renderDetail(
  level: number | 'endgame' | undefined,
  options?: { version?: VersionId; buildId?: string },
) {
  const onNavigate = vi.fn()
  const version = options?.version ?? 'd2r-rotw'
  const buildId = options?.buildId ?? 'lightning-sorceress-sc'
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

function statBox(title: string): HTMLElement {
  const heading = screen.getByRole('heading', { level: 3, name: title })
  const box = heading.closest<HTMLElement>('.build-stat-box')
  if (!box) throw new Error(`Missing ${title} box`)
  return box
}

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

describe('BuildDetail lightning sorceress pages', () => {
  it('renders level 1 with Softcore identity, first actions, Sorceress base stats and a collapsed gear guide', () => {
    const build = requireLightningSorceress()
    const page = resolveBuildLevel(build, 1)
    renderDetail(undefined)

    expect(
      screen.getByRole('heading', { level: 1, name: 'Lightning Sorceress' }),
    ).toBeInTheDocument()
    expect(screen.getByText('Sorceress')).toBeInTheDocument()
    expect(screen.getByText('Softcore')).toBeInTheDocument()
    expect(screen.getByText('D2R · Reign of the Warlock')).toBeInTheDocument()
    expect(screen.getByText(build.summary)).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: 'Level 1' })).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('Level 1 of 75')
    expect(screen.getByText('Charged Bolt and the Den of Evil')).toBeInTheDocument()

    const actions = screen.getByRole('region', { name: 'Do this at level 1' })
    expect(
      within(actions).getByText(
        'Create the Sorceress on Softcore and Normal, start Act 1 and clear the Den of Evil.',
      ),
    ).toBeInTheDocument()
    expect(within(actions).getAllByRole('listitem').map((item) => item.textContent)).toEqual(
      page.actions,
    )

    const charStats = statBox('Character stats')
    expect(within(charStats).getByText('Strength 10')).toBeInTheDocument()
    expect(within(charStats).getByText('Dexterity 25')).toBeInTheDocument()
    expect(within(charStats).getByText('Vitality 10')).toBeInTheDocument()
    expect(within(charStats).getByText('Energy 35')).toBeInTheDocument()
    const spentNow = statBox('Points spent this level')
    expect(within(spentNow).getByText('No points to spend at level 1.')).toBeInTheDocument()

    const whyHeading = screen.getByRole('heading', { level: 3, name: 'Why these stats' })
    const statsSection = whyHeading.closest('section')
    if (!statsSection) throw new Error('Missing stats section at level 1')
    expect(statsSection).toHaveTextContent('Strength only unlocks gear')
    expect(statsSection).toHaveTextContent('Softcore spends 0 points and keeps base 25')
    expect(statsSection).toHaveTextContent('Vitality gives 2 life per point')
    expect(statsSection).toHaveTextContent('Energy gives 2 mana per point')

    expect(screen.getByText('Level 10: Ring or Amulet of the Apprentice')).toBeInTheDocument()
    expect(screen.getByText('Level 10: Wand of the Apprentice')).toBeInTheDocument()
    expect(screen.getByText('Short Staff of Charged Bolt')).toBeInTheDocument()
    expect(
      screen.getByText('Requirement: No Str or Dex requirement'),
    ).toBeInTheDocument()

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
    expect(
      within(gearGuideFold).getByRole('heading', {
        level: 3,
        name: page.gearGuide.priorities[0].name,
      }),
    ).toBeInTheDocument()

    expect(
      screen.getByRole('heading', { level: 2, name: 'Sources for level 1' }),
    ).toBeInTheDocument()
    expect(
      screen.getAllByRole('link', {
        name: 'Maxroll Sorceress Leveling Build Guide for Season 16',
      }).length,
    ).toBeGreaterThan(0)

    const back = screen.getByRole('link', { name: 'Back to builds' })
    expect(back).toHaveAttribute('href', '#/d2r-rotw/builds')

    const { top, bottom } = navigationBars()
    expect(within(top).getByRole('button', { name: 'Previous level' })).toBeDisabled()
    expect(within(top).getByRole('button', { name: 'Next level' })).toBeEnabled()
    expect(within(bottom).getByRole('button', { name: 'Next: Level 2' })).toBeEnabled()
    expect(screen.getAllByRole('option')).toHaveLength(76)
  })

  it('renders the level 26 respec callout with 29 skill points, 130 stat points and prerequisites', () => {
    const page = resolveBuildLevel(requireLightningSorceress(), 26)
    renderDetail(26)

    expect(screen.getByText(`Level 26 of 75 · ${page.phase.title}`)).toBeInTheDocument()
    const callout = screen.getByRole('note', { name: 'Respec callout' })
    expect(callout).toHaveTextContent('Respec at level 26')
    expect(callout).toHaveTextContent(
      "Use Akara's free respec: 29 skill points and 130 stat points.",
    )
    expect(callout).toHaveTextContent('25 level-up points')
    expect(callout).toHaveTextContent('four Normal quest points')
    expect(callout).toHaveTextContent('Charged Bolt 3 and Lightning 20')
    expect(callout).toHaveTextContent('Thunder Storm prerequisite')

    const actions = screen.getByRole('region', { name: 'Do this at level 26' })
    expect(within(actions).getAllByRole('listitem').map((item) => item.textContent)).toEqual(
      page.actions,
    )
    const respecAction = within(actions).getByText(
      /^Use the free Akara respec to reallocate 29 skill points:/,
    )
    expect(respecAction).toHaveTextContent('Telekinesis 1')
    expect(respecAction).toHaveTextContent('Teleport 1')
    expect(respecAction).toHaveTextContent('Static Field 1')
    expect(respecAction).toHaveTextContent('Frozen Armor 1')
    expect(respecAction).toHaveTextContent('Warmth 1')
    expect(respecAction).toHaveTextContent('Nova 1')
    expect(respecAction).toHaveTextContent('Charged Bolt 3')
    expect(respecAction).toHaveTextContent('Lightning 20')
    expect(
      within(actions).getByText(
        'Use the free respec to reallocate 130 stat points: 93 points into Vitality and 37 into Strength.',
      ),
    ).toBeInTheDocument()
    expect(within(actions).queryByText(/^Complete Akara respec/)).not.toBeInTheDocument()

    expect(
      screen.getByText('29 skill points at the level 26 respec, 29 spent so far.'),
    ).toBeInTheDocument()
    expect(screen.getByText('Lightning 20')).toBeInTheDocument()
    expect(screen.getByText('Charged Bolt 3')).toBeInTheDocument()
    expect(screen.getByText('Telekinesis 1')).toBeInTheDocument()
    expect(screen.getByText('Teleport 1')).toBeInTheDocument()
    expect(screen.getByText('Warmth 1')).toBeInTheDocument()
    expect(screen.getByText('Frozen Armor 1')).toBeInTheDocument()

    expect(
      screen.getByText('Respec stat plan: 130 points total (Strength 37, Vitality 93).'),
    ).toBeInTheDocument()
    const statsSection = screen
      .getByRole('heading', { level: 2, name: 'Stats' })
      .closest('section')
    if (!statsSection) throw new Error('Missing stats section at level 26')
    expect(
      within(statsSection).queryByRole('heading', { level: 3, name: 'Points spent this level' }),
    ).not.toBeInTheDocument()
    const spentSoFar = within(statsSection)
      .getByRole('heading', { level: 3, name: 'Points spent so far' })
      .closest<HTMLElement>('.build-stat-box')
    if (!spentSoFar) throw new Error('Missing Points spent so far box at level 26')
    expect(within(spentSoFar).getByText('Strength 37')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Dexterity 0')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Vitality 93')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Energy 0')).toBeInTheDocument()
    const charStats = within(statsSection)
      .getByRole('heading', { level: 3, name: 'Character stats' })
      .closest<HTMLElement>('.build-stat-box')
    if (!charStats) throw new Error('Missing Character stats box at level 26')
    expect(within(charStats).getByText('Strength 47')).toBeInTheDocument()
    expect(within(charStats).getByText('Dexterity 25')).toBeInTheDocument()
    expect(within(charStats).getByText('Vitality 103')).toBeInTheDocument()
    expect(within(charStats).getByText('Energy 35')).toBeInTheDocument()
    expect(
      within(statsSection).getByText(/The level 26 respec gives 130 stat points to reallocate/),
    ).toBeInTheDocument()
    expect(
      within(statsSection).getByRole('heading', { level: 3, name: 'Why these stats' }),
    ).toBeInTheDocument()

    const gearGuideHeading = screen.getByRole('heading', {
      level: 2,
      name: page.gearGuide.title,
    })
    const gearGuide = gearGuideHeading.closest('details')
    expect(gearGuide).not.toBeNull()
    expect(gearGuide).not.toHaveAttribute('open')
    for (const sectionName of ['Farm', 'Quests', 'Notes']) {
      const sectionHeading = screen.getByRole('heading', { level: 2, name: sectionName })
      expect(
        sectionHeading.compareDocumentPosition(gearGuideHeading) &
          Node.DOCUMENT_POSITION_FOLLOWING,
        `level 26 gear guide comes after ${sectionName}`,
      ).toBeTruthy()
    }
  })

  it('renders level 75 with 78 skill points, final character stats and Endgame navigation', () => {
    const page = resolveBuildLevel(requireLightningSorceress(), 75)
    const onNavigate = renderDetail(75)

    expect(screen.getByText(`Level 75 of 75 · ${page.phase.title}`)).toBeInTheDocument()
    const actions = screen.getByRole('region', { name: 'Do this at level 75' })
    expect(within(actions).getAllByRole('listitem').map((item) => item.textContent)).toEqual(
      page.actions,
    )
    expect(within(actions).getByText('Put 1 skill point into Charged Bolt.')).toBeInTheDocument()
    expect(within(actions).getByText('Put all 5 stat points into Vitality.')).toBeInTheDocument()

    expect(screen.getByText('1 skill point this level, 78 spent so far.')).toBeInTheDocument()
    expect(screen.getByText('Lightning 20')).toBeInTheDocument()
    expect(screen.getByText('Lightning Mastery 20')).toBeInTheDocument()
    expect(screen.getByText('Chain Lightning 20')).toBeInTheDocument()
    expect(screen.getByText('Charged Bolt 11')).toBeInTheDocument()
    expect(screen.getByText('Thunder Storm 1')).toBeInTheDocument()

    const statsSection = screen
      .getByRole('heading', { level: 2, name: 'Stats' })
      .closest('section')
    if (!statsSection) throw new Error('Missing stats section at level 75')
    const spentThisLevel = within(statsSection)
      .getByRole('heading', { level: 3, name: 'Points spent this level' })
      .closest<HTMLElement>('.build-stat-box')
    if (!spentThisLevel) throw new Error('Missing Points spent this level box at level 75')
    expect(within(spentThisLevel).getByText('Vitality +5')).toBeInTheDocument()
    const spentSoFar = within(statsSection)
      .getByRole('heading', { level: 3, name: 'Points spent so far' })
      .closest<HTMLElement>('.build-stat-box')
    if (!spentSoFar) throw new Error('Missing Points spent so far box at level 75')
    expect(within(spentSoFar).getByText('Strength 146')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Dexterity 0')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Vitality 229')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Energy 0')).toBeInTheDocument()
    const charStats = within(statsSection)
      .getByRole('heading', { level: 3, name: 'Character stats' })
      .closest<HTMLElement>('.build-stat-box')
    if (!charStats) throw new Error('Missing Character stats box at level 75')
    expect(within(charStats).getByText('Strength 156')).toBeInTheDocument()
    expect(within(charStats).getByText('Dexterity 25')).toBeInTheDocument()
    expect(within(charStats).getByText('Vitality 239')).toBeInTheDocument()
    expect(within(charStats).getByText('Energy 35')).toBeInTheDocument()
    expect(
      within(statsSection).getByRole('heading', { level: 3, name: 'Why these stats' }),
    ).toBeInTheDocument()

    const gearGuideHeading = screen.getByRole('heading', {
      level: 2,
      name: page.gearGuide.title,
    })
    const gearGuide = gearGuideHeading.closest('details')
    expect(gearGuide).not.toBeNull()
    expect(gearGuide).not.toHaveAttribute('open')
    for (const sectionName of ['Farm', 'Notes']) {
      const sectionHeading = screen.getByRole('heading', { level: 2, name: sectionName })
      expect(
        sectionHeading.compareDocumentPosition(gearGuideHeading) &
          Node.DOCUMENT_POSITION_FOLLOWING,
        `level 75 gear guide comes after ${sectionName}`,
      ).toBeTruthy()
    }

    const { top, bottom } = navigationBars()
    expect(within(top).getByRole('button', { name: 'Previous level' })).toBeEnabled()
    expect(within(top).getByRole('button', { name: 'Next level' })).toBeEnabled()
    const bottomNext = within(bottom).getByRole('button', { name: 'Next: Endgame' })
    expect(bottomNext).toBeEnabled()
    fireEvent.click(bottomNext)
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'lightning-sorceress-sc',
      level: 'endgame',
    })
  })

  it('renders the endgame page with skill plan, gear requirements, breakpoints, collapsed gear guide after Notes and boundary navigation', () => {
    const build = requireLightningSorceress()
    const page = resolveBuildEndgame(build)
    const onNavigate = renderDetail('endgame')

    expect(screen.getByRole('status')).toHaveTextContent('Endgame · Level 75+')
    expect(
      screen.getByRole('heading', { level: 1, name: 'Lightning Sorceress' }),
    ).toBeInTheDocument()
    expect(screen.getByText('Sorceress')).toBeInTheDocument()
    expect(screen.getByText('Softcore')).toBeInTheDocument()
    expect(screen.getByText('D2R · Reign of the Warlock')).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: 'Endgame' })).toBeInTheDocument()
    expect(screen.getByText(page.endgame.summary)).toBeInTheDocument()

    const skillPlanSection = screen
      .getByRole('heading', { level: 2, name: 'Skill plan' })
      .closest('section')
    if (!skillPlanSection) throw new Error('Missing skill plan section')
    expect(
      within(skillPlanSection).getByText(page.endgame.skillPlan.currentAt75),
    ).toBeInTheDocument()
    expect(
      within(skillPlanSection).getByText(page.endgame.skillPlan.finalTarget),
    ).toBeInTheDocument()
    expect(within(skillPlanSection).getByText(page.endgame.skillPlan.remaining)).toBeInTheDocument()
    expect(skillPlanSection).toHaveTextContent('78 points spent')
    expect(skillPlanSection).toHaveTextContent('8 Nightmare and Hell quest skill points')
    expect(skillPlanSection).toHaveTextContent('10 Nightmare and Hell Lam Esen')
    expect(skillPlanSection).toHaveTextContent(/19 Charged Bolt/)
    expect(skillPlanSection).toHaveTextContent('No endgame respec is needed')

    const statTargetsSection = screen
      .getByRole('heading', { level: 2, name: 'Stat targets' })
      .closest('section')
    if (!statTargetsSection) throw new Error('Missing stat targets section')
    for (const stat of ['Strength', 'Dexterity', 'Vitality', 'Energy']) {
      expect(
        within(statTargetsSection).getByRole('heading', { level: 3, name: stat }),
      ).toBeInTheDocument()
    }
    expect(statTargetsSection).toHaveTextContent('156 for a Spirit Monarch')
    expect(statTargetsSection).toHaveTextContent('239 total with 229 points spent at level 75.')
    expect(statTargetsSection).toHaveTextContent('Base 35 with 0 points spent.')

    const gearSection = screen
      .getByRole('heading', { level: 2, name: 'Gear' })
      .closest('section')
    if (!gearSection) throw new Error('Missing gear section')
    expect(
      within(gearSection).getByRole('heading', { level: 3, name: 'Weapon' }),
    ).toBeInTheDocument()
    expect(
      within(gearSection).getByRole('heading', { level: 3, name: 'Shield' }),
    ).toBeInTheDocument()
    expect(
      within(gearSection).getByRole('heading', { level: 3, name: 'Weapon swap' }),
    ).toBeInTheDocument()
    expect(
      within(gearSection).getAllByText(
        'Requirement: 4-socket Crystal Sword base: 43 Str; Spirit requires level 25',
      ).length,
    ).toBeGreaterThan(0)
    expect(
      within(gearSection).getAllByText('Requirement: 4-socket Monarch base: 156 Str / level 54; Spirit requires level 25')
        .length,
    ).toBeGreaterThan(0)
    const spiritLinks = within(gearSection).getAllByRole('link', { name: 'Spirit' })
    expect(
      spiritLinks.some((link) => link.getAttribute('href') === '#/d2r-rotw/runewords/spirit'),
    ).toBe(true)

    const mercenarySection = screen
      .getByRole('heading', { level: 2, name: 'Mercenary' })
      .closest('section')
    if (!mercenarySection) throw new Error('Missing mercenary section')
    expect(mercenarySection).toHaveTextContent('Act 2 Desert Mercenary from Greiz')
    expect(mercenarySection).toHaveTextContent('Might aura')
    expect(mercenarySection).toHaveTextContent(/shift and 1 to 4/)
    expect(
      within(mercenarySection).getAllByText(
        'Requirement: Bill base: 95 Str / level 25; Insight requires level 27',
      ).length,
    ).toBeGreaterThan(0)
    expect(
      within(mercenarySection).getAllByText(
        'Requirement: Thresher base: 152 Str / 118 Dex / level 53; Infinity requires level 63',
      ).length,
    ).toBeGreaterThan(0)

    const breakpointsSection = screen
      .getByRole('heading', { level: 2, name: 'Breakpoints' })
      .closest('section')
    if (!breakpointsSection) throw new Error('Missing breakpoints section')
    expect(breakpointsSection).toHaveTextContent('37%.')
    expect(breakpointsSection).toHaveTextContent('63%.')
    expect(breakpointsSection).toHaveTextContent('23%, 52% and 78%.')
    expect(breakpointsSection).toHaveTextContent('117%; 194% is the next step.')
    expect(breakpointsSection).toHaveTextContent('105%.')
    expect(breakpointsSection).toHaveTextContent('86%; 142% is the next step.')
    expect(breakpointsSection).toHaveTextContent('No Softcore target.')
    expect(
      within(breakpointsSection).getByRole('heading', {
        level: 3,
        name: 'Faster Cast Rate (FCR) endgame',
      }),
    ).toBeInTheDocument()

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
      'endgame Notes come after Farming spots',
    ).toBeTruthy()
    expect(
      notesHeading.compareDocumentPosition(gearGuideHeading) & Node.DOCUMENT_POSITION_FOLLOWING,
      'endgame gear guide comes after Notes',
    ).toBeTruthy()

    expect(
      screen.getByRole('heading', { level: 2, name: 'How this plan works' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: 'Sources' })).toBeInTheDocument()

    const { top, bottom } = navigationBars()
    expect(within(top).getByRole('button', { name: 'Next level' })).toBeDisabled()
    expect(within(bottom).getByRole('button', { name: 'Next level' })).toBeDisabled()
    const bottomPrevious = within(bottom).getByRole('button', { name: 'Previous: Level 75' })
    expect(bottomPrevious).toBeEnabled()
    fireEvent.click(bottomPrevious)
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'lightning-sorceress-sc',
      level: 75,
    })
  })
})

describe('BuildDetail lightning sorceress navigation and fallbacks', () => {
  it('navigates between levels with buttons, picker and keyboard, stopping at boundaries', () => {
    const onNavigate = renderDetail(1)
    const { bottom } = navigationBars()
    fireEvent.click(within(bottom).getByRole('button', { name: 'Next: Level 2' }))
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'lightning-sorceress-sc',
      level: 2,
    })

    onNavigate.mockClear()
    fireEvent.keyDown(window, { key: 'ArrowLeft' })
    expect(onNavigate).not.toHaveBeenCalled()
    fireEvent.keyDown(window, { key: 'ArrowRight' })
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'lightning-sorceress-sc',
      level: 2,
    })

    const picker = screen.getByLabelText('Level') as HTMLSelectElement
    expect(picker.value).toBe('1')
    fireEvent.change(picker, { target: { value: '26' } })
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'lightning-sorceress-sc',
      level: 26,
    })
    onNavigate.mockClear()
    fireEvent.change(picker, { target: { value: 'endgame' } })
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'lightning-sorceress-sc',
      level: 'endgame',
    })

    cleanup()
    const endgameNavigate = renderDetail('endgame')
    expect((screen.getByLabelText('Level') as HTMLSelectElement).value).toBe('endgame')
    expect(screen.getAllByRole('option')).toHaveLength(76)
    fireEvent.keyDown(window, { key: 'ArrowRight' })
    expect(endgameNavigate).not.toHaveBeenCalled()
    fireEvent.keyDown(window, { key: 'ArrowLeft' })
    expect(endgameNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'lightning-sorceress-sc',
      level: 75,
    })
  })

  it('renders on the classic D2R version too and navigates back to the builds list', () => {
    const onNavigate = renderDetail(26, { version: 'd2r' })
    expect(screen.getByText('D2R')).toBeInTheDocument()
    expect(screen.getByText('Softcore')).toBeInTheDocument()
    const back = screen.getByRole('link', { name: 'Back to builds' })
    expect(back).toHaveAttribute('href', '#/d2r/builds')
    fireEvent.click(back)
    expect(onNavigate).toHaveBeenCalledWith({ kind: 'builds', version: 'd2r' })
  })

  it('falls back to level 1 for invalid levels and shows unavailable or unknown build notices', () => {
    renderDetail(999)
    expect(screen.getByRole('heading', { level: 2, name: 'Level 1' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { level: 2, name: 'Level 75' })).not.toBeInTheDocument()
    cleanup()

    const lodNavigate = renderDetail(26, { version: 'lod' })
    expect(screen.getByText('This build is not available in LoD.')).toBeInTheDocument()
    const back = screen.getByRole('link', { name: 'Back to builds' })
    expect(back).toHaveAttribute('href', '#/lod/builds')
    fireEvent.click(back)
    expect(lodNavigate).toHaveBeenCalledWith({ kind: 'builds', version: 'lod' })
    cleanup()

    renderDetail(undefined, { buildId: 'not-a-build' })
    expect(screen.getByText('That build is not in this guide.')).toBeInTheDocument()
    expect(
      screen.queryByRole('heading', { level: 1, name: 'Lightning Sorceress' }),
    ).not.toBeInTheDocument()
  })

  it('parses lightning sorceress routes and falls back for invalid levels and unknown ids', () => {
    expect(parseRoute('#/d2r/builds/lightning-sorceress-sc')).toEqual({
      kind: 'build',
      version: 'd2r',
      buildId: 'lightning-sorceress-sc',
    })
    expect(parseRoute('#/d2r-rotw/builds/lightning-sorceress-sc/26')).toEqual({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'lightning-sorceress-sc',
      level: 26,
    })
    expect(parseRoute('#/d2r-rotw/builds/lightning-sorceress-sc/endgame')).toEqual({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'lightning-sorceress-sc',
      level: 'endgame',
    })
    expect(parseRoute('#/d2r/builds/LIGHTNING-SORCERESS-SC/75')).toEqual({
      kind: 'build',
      version: 'd2r',
      buildId: 'lightning-sorceress-sc',
      level: 75,
    })
    for (const invalid of ['0', '76', 'abc', '2.5', '-1']) {
      expect(parseRoute(`#/d2r/builds/lightning-sorceress-sc/${invalid}`)).toEqual({
        kind: 'build',
        version: 'd2r',
        buildId: 'lightning-sorceress-sc',
      })
    }
    expect(parseRoute('#/d2r/builds/not-a-build')).toEqual({
      kind: 'builds',
      version: 'd2r',
    })
    expect(parseRoute('#/lod/builds/lightning-sorceress-sc')).toEqual({
      kind: 'builds',
      version: 'lod',
    })
  })
})
