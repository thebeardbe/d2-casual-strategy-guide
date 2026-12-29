import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { BuildDetail } from './BuildDetail'
import { findBuildById, resolveBuildEndgame, resolveBuildLevel } from '../data/builds'
import { parseRoute } from '../lib/route'
import type { VersionId } from '../lib/version'

function requireNovaSorceress() {
  const build = findBuildById('nova-sorceress-sc')
  if (!build) throw new Error('Missing nova-sorceress-sc build')
  return build
}

function renderDetail(
  level: number | 'endgame' | undefined,
  options?: { version?: VersionId; buildId?: string },
) {
  const onNavigate = vi.fn()
  const version = options?.version ?? 'd2r-rotw'
  const buildId = options?.buildId ?? 'nova-sorceress-sc'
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

function sectionFor(title: string): HTMLElement {
  const section = screen
    .getByRole('heading', { level: 2, name: title })
    .closest<HTMLElement>('section')
  if (!section) throw new Error(`Missing ${title} section`)
  return section
}

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

describe('BuildDetail nova sorceress pages', () => {
  it('renders level 1 with Softcore identity, first actions, Sorceress base stats and a collapsed gear guide', () => {
    const build = requireNovaSorceress()
    const page = resolveBuildLevel(build, 1)
    renderDetail(undefined)

    expect(screen.getByRole('heading', { level: 1, name: 'Nova Sorceress' })).toBeInTheDocument()
    expect(screen.getByText('Sorceress')).toBeInTheDocument()
    expect(screen.getByText('Softcore')).toBeInTheDocument()
    expect(screen.queryByText('Hardcore')).not.toBeInTheDocument()
    expect(screen.getByText('D2R · Reign of the Warlock')).toBeInTheDocument()
    expect(screen.getByText(build.summary)).toBeInTheDocument()

    const header = screen.getByRole('heading', { level: 1 }).closest('header')
    if (!header) throw new Error('Missing level 1 header')
    const headerItems = within(header).getAllByRole('listitem').map((item) => item.textContent)
    for (const tag of build.playstyleTags) {
      expect(headerItems, `header tag ${tag}`).toContain(tag)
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
    expect(screen.getByText('Charged Bolt and the Den of Evil')).toBeInTheDocument()

    const actions = screen.getByRole('region', { name: 'Do this at level 1' })
    expect(
      within(actions).getByText(
        'Create the Sorceress on Softcore and Normal, start Act 1 and clear the Den of Evil.',
      ),
    ).toBeInTheDocument()
    expect(
      within(actions).getByText('Buy a Short Staff of Charged Bolt from Akara as gold allows.'),
    ).toBeInTheDocument()
    expect(within(actions).getAllByRole('listitem').map((item) => item.textContent)).toEqual(
      page.actions,
    )
    expect(within(actions).queryByRole('note', { name: 'Respec callout' })).not.toBeInTheDocument()

    const charStats = statBox('Character stats')
    expect(within(charStats).getByText('Strength 10')).toBeInTheDocument()
    expect(within(charStats).getByText('Dexterity 25')).toBeInTheDocument()
    expect(within(charStats).getByText('Vitality 10')).toBeInTheDocument()
    expect(within(charStats).getByText('Energy 35')).toBeInTheDocument()
    const spentNow = statBox('Points spent this level')
    expect(within(spentNow).getByText('No points to spend at level 1.')).toBeInTheDocument()

    const statsSection = sectionFor('Stats')
    expect(statsSection).toHaveTextContent('Strength only unlocks gear')
    expect(statsSection).toHaveTextContent('Softcore spends 0 points and keeps base 25')
    expect(statsSection).toHaveTextContent('Vitality gives 2 life per point')
    expect(statsSection).toHaveTextContent('Energy gives 2 mana per point')

    const gearSection = sectionFor('Gear at this level')
    expect(
      within(gearSection).getByText('Requirement: No Str or Dex requirement'),
    ).toBeInTheDocument()
    expect(
      within(gearSection).getByText('Level 6: 2-socket white helm (Gemmed Cap) in a 2-socket Cap'),
    ).toBeInTheDocument()
    expect(
      within(gearSection).getByText('Level 10: Ring or Amulet of the Apprentice'),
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

  it('renders the optional level 75 respec callout with 78 skill points, 375 stat points and 156/25/239/35 character stats', () => {
    const build = requireNovaSorceress()
    const page = resolveBuildLevel(build, 75)
    const onNavigate = renderDetail(75)

    expect(screen.getByText(`Level 75 of 75 · ${page.phase.title}`)).toBeInTheDocument()
    expect(screen.getByText('Softcore')).toBeInTheDocument()
    expect(screen.queryByText('Hardcore')).not.toBeInTheDocument()

    const callout = screen.getByRole('note', { name: 'Respec callout' })
    expect(callout).toHaveTextContent('Respec at level 75')
    expect(callout).toHaveTextContent(
      "Use Akara's free respec: 78 skill points and 375 stat points.",
    )
    expect(callout).toHaveTextContent(
      'No respec is needed: the pre-respec route reaches all 78 points at level 75 with Telekinesis 7 (74 level-up points plus the 4 Normal quest points), matching the final tree',
    )
    expect(callout).toHaveTextContent('The level 75 respec is optional cleanup')
    expect(callout).toHaveTextContent('it keeps the same 78-point list')
    expect(callout).toHaveTextContent('All three Akara respecs stay free')

    const actions = screen.getByRole('region', { name: 'Do this at level 75' })
    expect(within(actions).getAllByRole('listitem').map((item) => item.textContent)).toEqual(
      page.actions,
    )
    const respecAction = within(actions).getByText(
      /^Use the free Akara respec to reallocate 78 skill points:/,
    )
    for (const phrase of [
      'Nova 20',
      'Lightning Mastery 20',
      'Static Field 20',
      'Telekinesis 7',
      'Energy Shield 1',
      'Frozen Armor 1',
      'Warmth 1',
      'Teleport 1',
      'Charged Bolt 4',
      'Frost Nova 1',
      'Lightning 1',
      'Chain Lightning 1',
    ]) {
      expect(respecAction, `respec action lists ${phrase}`).toHaveTextContent(phrase)
    }
    expect(
      within(actions).getByText(
        'Use the free respec to reallocate 375 stat points: 229 points into Vitality and 146 into Strength.',
      ),
    ).toBeInTheDocument()
    expect(within(actions).queryByText(/^Complete Akara respec/)).not.toBeInTheDocument()

    expect(
      screen.getByText('78 skill points at the level 75 respec, 78 spent so far.'),
    ).toBeInTheDocument()
    const skillsSection = sectionFor('Skills')
    for (const line of [
      'Nova 20',
      'Lightning Mastery 20',
      'Static Field 20',
      'Telekinesis 7',
      'Energy Shield 1',
      'Frozen Armor 1',
      'Warmth 1',
      'Teleport 1',
      'Charged Bolt 4',
      'Frost Nova 1',
      'Lightning 1',
      'Chain Lightning 1',
    ]) {
      expect(within(skillsSection).getByText(line), `level 75 total ${line}`).toBeInTheDocument()
    }

    expect(
      screen.getByText('Respec stat plan: 375 points total (Strength 146, Vitality 229).'),
    ).toBeInTheDocument()
    const statsSection = sectionFor('Stats')
    expect(
      within(statsSection).queryByRole('heading', { level: 3, name: 'Points spent this level' }),
    ).not.toBeInTheDocument()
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
    expect(statsSection).toHaveTextContent('optional level 75 respec gives 375 stat points')
    expect(statsSection).toHaveTextContent('10 Nightmare and Hell Lam Esen points add 10 more Vitality later')
    expect(
      within(statsSection).getByRole('heading', { level: 3, name: 'Why these stats' }),
    ).toBeInTheDocument()

    const gearSection = sectionFor('Gear at this level')
    expect(
      within(gearSection).getByText(
        "Requirement: Dusk Shroud base: 77 Str / level 49; Ormus' Robes requires level 75",
      ),
    ).toBeInTheDocument()
    expect(
      within(gearSection).getAllByText('Requirement: level 75').length,
    ).toBeGreaterThanOrEqual(2)

    const notesSection = sectionFor('Notes')
    expect(
      within(notesSection).getByRole('heading', { level: 3, name: 'Magic Find is its own variant' }),
    ).toBeInTheDocument()
    expect(
      within(notesSection).getByRole('heading', {
        level: 3,
        name: /^Hybrid prerequisites are easy to miss/,
      }),
    ).toBeInTheDocument()
    expect(
      within(notesSection).getByRole('heading', { level: 3, name: /^Endgame quest points/ }),
    ).toBeInTheDocument()

    const gearGuideHeading = screen.getByRole('heading', {
      level: 2,
      name: page.gearGuide.title,
    })
    const notesHeading = screen.getByRole('heading', { level: 2, name: 'Notes' })
    expect(
      notesHeading.compareDocumentPosition(gearGuideHeading) & Node.DOCUMENT_POSITION_FOLLOWING,
      'level 75 gear guide comes after Notes',
    ).toBeTruthy()
    const gearGuideFold = gearGuideHeading.closest('details')
    if (!gearGuideFold) throw new Error('Missing level 75 gear guide fold')
    expect(gearGuideFold).not.toHaveAttribute('open')
    expect(within(gearGuideFold).getByText(page.gearGuide.keep[0])).toBeInTheDocument()

    const { top, bottom } = navigationBars()
    expect(within(top).getByRole('button', { name: 'Previous level' })).toBeEnabled()
    expect(within(top).getByRole('button', { name: 'Next level' })).toBeEnabled()
    expect(within(bottom).getByRole('button', { name: 'Previous: Level 74' })).toBeEnabled()
    const bottomNext = within(bottom).getByRole('button', { name: 'Next: Endgame' })
    expect(bottomNext).toBeEnabled()
    fireEvent.click(bottomNext)
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'nova-sorceress-sc',
      level: 'endgame',
    })
  })

  it('renders the endgame page with skill plan, gear requirements, breakpoints, collapsed gear guide after Notes and boundary navigation', () => {
    const build = requireNovaSorceress()
    const page = resolveBuildEndgame(build)
    const onNavigate = renderDetail('endgame')

    expect(screen.getByRole('status')).toHaveTextContent('Endgame · Level 75+')
    expect(screen.getByRole('heading', { level: 1, name: 'Nova Sorceress' })).toBeInTheDocument()
    expect(screen.getByText('Sorceress')).toBeInTheDocument()
    expect(screen.getByText('Softcore')).toBeInTheDocument()
    expect(screen.getByText('D2R · Reign of the Warlock')).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: 'Endgame' })).toBeInTheDocument()
    expect(screen.getByText(page.endgame.summary)).toBeInTheDocument()

    const skillPlanSection = sectionFor('Skill plan')
    expect(
      within(skillPlanSection).getByText(page.endgame.skillPlan.currentAt75),
    ).toBeInTheDocument()
    expect(
      within(skillPlanSection).getByText(page.endgame.skillPlan.finalTarget),
    ).toBeInTheDocument()
    expect(within(skillPlanSection).getByText(page.endgame.skillPlan.remaining)).toBeInTheDocument()
    expect(
      within(skillPlanSection).getByText(page.endgame.skillPlan.differenceNote ?? ''),
    ).toBeInTheDocument()
    expect(skillPlanSection).toHaveTextContent('78 points spent')
    expect(skillPlanSection).toHaveTextContent('86 points spent')
    expect(skillPlanSection).toHaveTextContent('No endgame respec is required')
    expect(skillPlanSection).toHaveTextContent('106-point core at 95')

    const statTargetsSection = sectionFor('Stat targets')
    for (const stat of ['Strength', 'Dexterity', 'Vitality', 'Energy']) {
      expect(
        within(statTargetsSection).getByRole('heading', { level: 3, name: stat }),
      ).toBeInTheDocument()
    }
    expect(statTargetsSection).toHaveTextContent('156 for a Spirit Monarch')
    expect(statTargetsSection).toHaveTextContent('41 for a self-wield Infinity Scythe')
    expect(statTargetsSection).toHaveTextContent(
      '239 total with 229 points spent at level 75, including the 5 Normal Lam Esen points.',
    )
    expect(statTargetsSection).toHaveTextContent(
      'Base 35 with 0 points spent on the level pages; 264 total with 229 points on the Standard Spirit Monarch setup, or 363 total with 328 points for a self-wield Infinity Scythe.',
    )

    const gearSection = sectionFor('Gear')
    expect(
      within(gearSection).getByRole('heading', { level: 3, name: 'Weapon' }),
    ).toBeInTheDocument()
    expect(
      within(gearSection).getByRole('heading', { level: 3, name: 'Shield' }),
    ).toBeInTheDocument()
    expect(
      within(gearSection).getByRole('heading', { level: 3, name: 'Helmet' }),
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
      within(gearSection).getAllByText(
        'Requirement: 4-socket Monarch base: 156 Str / level 54; Spirit requires level 25',
      ).length,
    ).toBeGreaterThan(0)
    expect(
      within(gearSection).getAllByText(
        'Requirement: 3-socket helm: Base varies for 3 sockets: Mask 23, Crown 55, Great Helm 63, Winged Helm 115 Str; Coven requires level 51',
      ).length,
    ).toBeGreaterThan(0)
    const spiritLinks = within(gearSection).getAllByRole('link', { name: 'Spirit' })
    expect(
      spiritLinks.some((link) => link.getAttribute('href') === '#/d2r-rotw/runewords/spirit'),
    ).toBe(true)
    expect(within(gearSection).queryByRole('link', { name: 'Coven' })).not.toBeInTheDocument()

    const mercenarySection = sectionFor('Mercenary')
    expect(mercenarySection).toHaveTextContent('Act 2 Desert Mercenary from Greiz')
    expect(mercenarySection).toHaveTextContent('Holy Freeze as the safe default with Insight')
    expect(mercenarySection).toHaveTextContent('Might is the optional damage pick')
    expect(mercenarySection).toHaveTextContent(/shift and 1 to 4/)
    expect(
      within(mercenarySection).getAllByText(
        'Requirement: Bill base: 95 Str / level 25; Insight requires level 27',
      ).length,
    ).toBeGreaterThan(0)
    expect(
      within(mercenarySection).getAllByText(
        'Requirement: Giant Thresher base: 188 Str / 140 Dex / level 66; Infinity requires level 63',
      ).length,
    ).toBeGreaterThan(0)

    const breakpointsSection = sectionFor('Breakpoints')
    expect(breakpointsSection).toHaveTextContent('37%.')
    expect(breakpointsSection).toHaveTextContent('63%.')
    expect(breakpointsSection).toHaveTextContent('105%.')
    expect(breakpointsSection).toHaveTextContent('200%.')
    expect(breakpointsSection).toHaveTextContent('25% is 11 frames, 37% is 10 and 63% is 9.')
    expect(breakpointsSection).toHaveTextContent('At least 20%.')
    expect(breakpointsSection).toHaveTextContent('20% at level 1, 75% at hard 20 and 95% cap.')
    expect(breakpointsSection).toHaveTextContent(
      '2.0 mana per HP at Telekinesis 0, 1.0 at 16 and 0.75 at 20.',
    )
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
      buildId: 'nova-sorceress-sc',
      level: 75,
    })
  })
})

describe('BuildDetail nova sorceress navigation and fallbacks', () => {
  it('navigates between level 1, picked level 75 and endgame with buttons, picker and keyboard', () => {
    const onNavigate = renderDetail(1)
    const { bottom } = navigationBars()
    fireEvent.click(within(bottom).getByRole('button', { name: 'Next: Level 2' }))
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'nova-sorceress-sc',
      level: 2,
    })

    onNavigate.mockClear()
    fireEvent.keyDown(window, { key: 'ArrowLeft' })
    expect(onNavigate).not.toHaveBeenCalled()
    fireEvent.keyDown(window, { key: 'ArrowRight' })
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'nova-sorceress-sc',
      level: 2,
    })

    const picker = screen.getByLabelText('Level') as HTMLSelectElement
    expect(picker.value).toBe('1')
    fireEvent.change(picker, { target: { value: '75' } })
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'nova-sorceress-sc',
      level: 75,
    })
    onNavigate.mockClear()
    fireEvent.change(picker, { target: { value: 'endgame' } })
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'nova-sorceress-sc',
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
      buildId: 'nova-sorceress-sc',
      level: 75,
    })
  })

  it('renders the optional level 75 respec on the classic D2R version and navigates back to the builds list', () => {
    const onNavigate = renderDetail(75, { version: 'd2r' })
    expect(screen.getByText('D2R')).toBeInTheDocument()
    expect(screen.getByText('Softcore')).toBeInTheDocument()
    const callout = screen.getByRole('note', { name: 'Respec callout' })
    expect(callout).toHaveTextContent('Respec at level 75')
    expect(callout).toHaveTextContent(
      "Use Akara's free respec: 78 skill points and 375 stat points.",
    )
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

    const lodNavigate = renderDetail(75, { version: 'lod' })
    expect(screen.getByText('This build is not available in LoD.')).toBeInTheDocument()
    const back = screen.getByRole('link', { name: 'Back to builds' })
    expect(back).toHaveAttribute('href', '#/lod/builds')
    fireEvent.click(back)
    expect(lodNavigate).toHaveBeenCalledWith({ kind: 'builds', version: 'lod' })
    cleanup()

    renderDetail(undefined, { buildId: 'not-a-build' })
    expect(screen.getByText('That build is not in this guide.')).toBeInTheDocument()
    expect(
      screen.queryByRole('heading', { level: 1, name: 'Nova Sorceress' }),
    ).not.toBeInTheDocument()
  })

  it('parses nova sorceress routes and falls back for invalid levels and unknown ids', () => {
    expect(parseRoute('#/d2r/builds/nova-sorceress-sc')).toEqual({
      kind: 'build',
      version: 'd2r',
      buildId: 'nova-sorceress-sc',
    })
    expect(parseRoute('#/d2r-rotw/builds/nova-sorceress-sc/75')).toEqual({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'nova-sorceress-sc',
      level: 75,
    })
    expect(parseRoute('#/d2r-rotw/builds/nova-sorceress-sc/endgame')).toEqual({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'nova-sorceress-sc',
      level: 'endgame',
    })
    expect(parseRoute('#/d2r/builds/NOVA-SORCERESS-SC/1')).toEqual({
      kind: 'build',
      version: 'd2r',
      buildId: 'nova-sorceress-sc',
      level: 1,
    })
    for (const invalid of ['0', '76', 'abc', '2.5', '-1']) {
      expect(parseRoute(`#/d2r/builds/nova-sorceress-sc/${invalid}`)).toEqual({
        kind: 'build',
        version: 'd2r',
        buildId: 'nova-sorceress-sc',
      })
    }
    expect(parseRoute('#/d2r/builds/not-a-build')).toEqual({
      kind: 'builds',
      version: 'd2r',
    })
    expect(parseRoute('#/lod/builds/nova-sorceress-sc')).toEqual({
      kind: 'builds',
      version: 'lod',
    })
  })
})
