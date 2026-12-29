import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { BuildDetail } from './BuildDetail'
import { findBuildById, resolveBuildEndgame, resolveBuildLevel } from '../data/builds'
import { parseRoute } from '../lib/route'
import type { VersionId } from '../lib/version'

function requireEchoingStrike() {
  const build = findBuildById('echoing-strike-warlock-sc')
  if (!build) throw new Error('Missing echoing-strike-warlock-sc build')
  return build
}

function renderDetail(
  level: number | 'endgame' | undefined,
  options?: { version?: VersionId; buildId?: string },
) {
  const onNavigate = vi.fn()
  const version = options?.version ?? 'd2r-rotw'
  const buildId = options?.buildId ?? 'echoing-strike-warlock-sc'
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

describe('BuildDetail echoing strike warlock pages', () => {
  it('renders level 1 with Softcore Warlock identity, base stats, rationale and a collapsed gear guide', () => {
    const build = requireEchoingStrike()
    const page = resolveBuildLevel(build, 1)
    renderDetail(undefined)

    expect(screen.getByRole('heading', { level: 1, name: 'Echoing Strike Warlock' })).toBeInTheDocument()
    expect(screen.getByText('Warlock')).toBeInTheDocument()
    expect(screen.getByText('Softcore')).toBeInTheDocument()
    expect(screen.getByText('D2R · Reign of the Warlock')).toBeInTheDocument()
    expect(screen.getByText(build.summary)).toBeInTheDocument()
    expect(screen.getByText('Physical damage')).toBeInTheDocument()
    expect(screen.getByText('Faster Cast Rate')).toBeInTheDocument()
    expect(screen.getByText('Softcore friendly')).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: 'Level 1' })).toBeInTheDocument()
    expect(screen.getByText('Miasma Bolt and the Den of Evil')).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('Level 1 of 75')

    const about = screen.getByRole('heading', { level: 2, name: 'About this build' }).closest('details')
    if (!about) throw new Error('Missing About this build fold')
    expect(within(about).getByText(build.overview.why)).toBeInTheDocument()
    expect(within(about).getByText(build.overview.strengths[0])).toBeInTheDocument()
    expect(within(about).getByText(build.overview.goodToKnow[0])).toBeInTheDocument()

    const actions = screen.getByRole('region', { name: 'Do this at level 1' })
    expect(
      within(actions).getByText(
        'Create the Warlock on Softcore and Normal, start Act 1 and clear the Den of Evil.',
      ),
    ).toBeInTheDocument()
    expect(within(actions).getAllByRole('listitem').map((item) => item.textContent)).toEqual(
      page.actions,
    )

    expect(screen.getByText('No skill points at level 1 yet.')).toBeInTheDocument()
    expect(screen.getByText('No skills learned yet.')).toBeInTheDocument()

    const charStats = screen
      .getByRole('heading', { level: 3, name: 'Character stats' })
      .closest<HTMLElement>('.build-stat-box')
    if (!charStats) throw new Error('Missing Character stats box')
    expect(within(charStats).getByText('Strength 15')).toBeInTheDocument()
    expect(within(charStats).getByText('Dexterity 20')).toBeInTheDocument()
    expect(within(charStats).getByText('Vitality 25')).toBeInTheDocument()
    expect(within(charStats).getByText('Energy 20')).toBeInTheDocument()

    expect(screen.getByRole('heading', { level: 3, name: 'Why these stats' })).toBeInTheDocument()
    expect(screen.getAllByText(/Strength only unlocks gear/).length).toBeGreaterThan(0)
    expect(screen.getByText(/Strength only unlocks gear and never raises Echoing Strike or Hex Purge damage/)).toBeInTheDocument()
    expect(screen.getAllByText(/Base 20 Energy is enough/).length).toBeGreaterThan(0)

    expect(screen.getByRole('heading', { level: 3, name: 'Coming up' })).toBeInTheDocument()
    expect(screen.getByText('Level 2: +Miasma Bolt dagger in a Dagger')).toBeInTheDocument()
    expect(screen.getByText('Level 7: Dagger with +Summon Goatman in a Dagger')).toBeInTheDocument()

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

    const { top, bottom } = navigationBars()
    expect(within(top).getByRole('button', { name: 'Previous level' })).toBeDisabled()
    expect(within(top).getByRole('button', { name: 'Next level' })).toBeEnabled()
    expect(within(bottom).getByRole('button', { name: 'Next: Level 2' })).toBeEnabled()
    expect(screen.getAllByRole('option')).toHaveLength(76)
  })

  it('renders level 25 with 10 stat points, Lam Esen and the gear guide after Quests and Notes', () => {
    const page = resolveBuildLevel(requireEchoingStrike(), 25)
    renderDetail(25)

    const actions = screen.getByRole('region', { name: 'Do this at level 25' })
    expect(within(actions).getAllByRole('listitem').map((item) => item.textContent)).toEqual(
      page.actions,
    )
    expect(
      within(actions).getByText('Put 5 points into Strength and 5 into Vitality.'),
    ).toBeInTheDocument()
    expect(
      within(actions).getByText(/^Complete Lam Esen's Tome in Act 3:/),
    ).toBeInTheDocument()

    const allocationBox = screen
      .getByRole('heading', { level: 3, name: 'Points spent this level' })
      .closest<HTMLElement>('.build-stat-box')
    if (!allocationBox) throw new Error('Missing Points spent this level box at level 25')
    expect(within(allocationBox).getByText('Strength +5')).toBeInTheDocument()
    expect(within(allocationBox).getByText('Vitality +5')).toBeInTheDocument()
    expect(within(allocationBox).queryByText('Dexterity +5')).not.toBeInTheDocument()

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

  it('renders the level 40 respec with 43 skill points, 200 stat points and the physical tree', () => {
    const page = resolveBuildLevel(requireEchoingStrike(), 40)
    renderDetail(40)

    expect(screen.getByText(`Level 40 of 75 · ${page.phase.title}`)).toBeInTheDocument()
    expect(screen.getByText('Level 40 of 75 · Insight, respec and Nightmare Countess')).toBeInTheDocument()
    const callout = screen.getByRole('note', { name: 'Respec callout' })
    expect(callout).toHaveTextContent('Respec at level 40')
    expect(callout).toHaveTextContent("Use Akara's free respec: 43 skill points and 200 stat points.")
    expect(callout.textContent).toContain(page.respec?.note ?? '')
    expect(callout).toHaveTextContent('43 points')
    expect(callout).toHaveTextContent('39 level-up points')
    expect(callout).toHaveTextContent('four Normal quest points')
    expect(callout).toHaveTextContent('caps Echoing Strike at 20')
    expect(callout).toHaveTextContent('Hex Purge hybrid')

    const actions = screen.getByRole('region', { name: 'Do this at level 40' })
    expect(within(actions).getAllByRole('listitem').map((item) => item.textContent)).toEqual(
      page.actions,
    )
    expect(
      within(actions).getByText(/^Use the free Akara respec to reallocate 43 skill points:/),
    ).toBeInTheDocument()
    expect(
      within(actions).getByText(
        'Use the free respec to reallocate 200 stat points: 115 points into Vitality and 75 into Strength and 10 into Energy.',
      ),
    ).toBeInTheDocument()
    expect(within(actions).getByText(/^Make Insight in a 4-socket Bill/)).toBeInTheDocument()
    expect(within(actions).queryByText(/^Complete Akara respec/)).not.toBeInTheDocument()

    expect(
      screen.getByText('43 skill points at the level 40 respec, 43 spent so far.'),
    ).toBeInTheDocument()
    expect(screen.getByText('Echoing Strike 20')).toBeInTheDocument()
    expect(screen.getByText('Mirrored Blades 4')).toBeInTheDocument()
    expect(screen.getByText('Levitate 3')).toBeInTheDocument()
    expect(screen.getByText('Summon Goatman 1')).toBeInTheDocument()
    expect(screen.getByText('Blade Warp 1')).toBeInTheDocument()
    expect(screen.getByText('Hex Bane 1')).toBeInTheDocument()
    expect(screen.getByText('Sigil Lethargy 1')).toBeInTheDocument()

    expect(
      screen.getByText('Respec stat plan: 200 points total (Strength 75, Vitality 115, Energy 10).'),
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
    expect(within(spentSoFar).getByText('Strength 75')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Dexterity 0')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Vitality 115')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Energy 10')).toBeInTheDocument()

    const charStats = within(statsSection)
      .getByRole('heading', { level: 3, name: 'Character stats' })
      .closest<HTMLElement>('.build-stat-box')
    if (!charStats) throw new Error('Missing Character stats box')
    expect(within(charStats).getByText('Strength 90')).toBeInTheDocument()
    expect(within(charStats).getByText('Dexterity 20')).toBeInTheDocument()
    expect(within(charStats).getByText('Vitality 140')).toBeInTheDocument()
    expect(within(charStats).getByText('Energy 30')).toBeInTheDocument()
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

  it('renders level 75 with 78 skills, 110-85-230-30 character stats and Endgame navigation', () => {
    const page = resolveBuildLevel(requireEchoingStrike(), 75)
    const onNavigate = renderDetail(75)

    expect(screen.getByText(`Level 75 of 75 · ${page.phase.title}`)).toBeInTheDocument()
    expect(
      screen.getByText('Level 75 of 75 · Hell Acts 4 and 5, Ancients and Baal'),
    ).toBeInTheDocument()
    const actions = screen.getByRole('region', { name: 'Do this at level 75' })
    expect(within(actions).getAllByRole('listitem').map((item) => item.textContent)).toEqual(
      page.actions,
    )
    expect(within(actions).getByText('Put 1 skill point into Blade Warp.')).toBeInTheDocument()
    expect(within(actions).getByText('Put all 5 stat points into Dexterity.')).toBeInTheDocument()
    expect(
      within(actions).getByText(
        'Equip Hellfire Torch and Black Cleft (Magic Sunder) in a Charm.',
      ),
    ).toBeInTheDocument()

    expect(screen.getByText('1 skill point this level, 78 spent so far.')).toBeInTheDocument()
    expect(screen.getByText('Echoing Strike 20')).toBeInTheDocument()
    expect(screen.getByText('Mirrored Blades 20')).toBeInTheDocument()
    expect(screen.getByText('Blade Warp 20')).toBeInTheDocument()
    expect(screen.getByText('Levitate 3')).toBeInTheDocument()
    expect(screen.getByText('Hex Bane 1')).toBeInTheDocument()
    expect(screen.getByText('Sigil Lethargy 1')).toBeInTheDocument()
    expect(screen.getByText('Cleave 1')).toBeInTheDocument()
    expect(screen.getByText('Bind Demon 1')).toBeInTheDocument()

    const spentSoFar = screen
      .getByRole('heading', { level: 3, name: 'Points spent so far' })
      .closest<HTMLElement>('.build-stat-box')
    if (!spentSoFar) throw new Error('Missing Points spent so far box at level 75')
    expect(within(spentSoFar).getByText('Strength 95')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Dexterity 65')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Vitality 205')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Energy 10')).toBeInTheDocument()

    const charStats = screen
      .getByRole('heading', { level: 3, name: 'Character stats' })
      .closest<HTMLElement>('.build-stat-box')
    if (!charStats) throw new Error('Missing Character stats box')
    expect(within(charStats).getByText('Strength 110')).toBeInTheDocument()
    expect(within(charStats).getByText('Dexterity 85')).toBeInTheDocument()
    expect(within(charStats).getByText('Vitality 230')).toBeInTheDocument()
    expect(within(charStats).getByText('Energy 30')).toBeInTheDocument()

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
      buildId: 'echoing-strike-warlock-sc',
      level: 'endgame',
    })
  })

  it('renders the Echoing Strike endgame page with gear, mercenary, breakpoints, conflict notes and collapsed guide', () => {
    const build = requireEchoingStrike()
    const page = resolveBuildEndgame(build)
    const onNavigate = renderDetail('endgame')

    expect(screen.getByRole('status')).toHaveTextContent('Endgame · Level 75+')
    expect(screen.getByRole('heading', { level: 1, name: 'Echoing Strike Warlock' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: 'Endgame' })).toBeInTheDocument()
    expect(screen.getByText('Warlock')).toBeInTheDocument()
    expect(screen.getByText('Softcore')).toBeInTheDocument()
    expect(screen.getByText(page.endgame.summary)).toBeInTheDocument()
    expect(screen.getByText(page.endgame.skillPlan.currentAt75)).toBeInTheDocument()
    expect(screen.getByText(page.endgame.skillPlan.finalTarget)).toBeInTheDocument()
    const remaining = screen.getByText(page.endgame.skillPlan.remaining)
    expect(remaining).toHaveTextContent('8 Nightmare and Hell quest skill points')
    expect(remaining).toHaveTextContent('4 per difficulty')
    expect(remaining).toHaveTextContent('10 stat points')
    expect(remaining).toHaveTextContent('5 per difficulty')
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
    expect(
      screen.getAllByText(/Requirement: Mage Plate base: 55 Str; Enigma requires level 65/)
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
      '75% minimum; 125% on the Standard and Magic Find setups.',
    )
    expect(breakpointsSection).toHaveTextContent('0, 9, 18, 30, 48, 75 and 125%')
    expect(breakpointsSection).toHaveTextContent(
      'Echoing Strike uses Faster Cast Rate, not Increased Attack Speed.',
    )
    expect(breakpointsSection).toHaveTextContent('At least 26% Faster Hit Recovery.')
    expect(breakpointsSection).toHaveTextContent(
      'No Softcore target; 52% FBR only matters on Hardcore with a block setup.',
    )

    const notesHeading = screen.getByRole('heading', { level: 2, name: 'Notes' })
    const notesFold = notesHeading.closest('details')
    if (!notesFold) throw new Error('Missing Notes fold')
    expect(
      within(notesFold).getByRole('heading', { level: 3, name: 'Hex Purge hybrid vs physical tree' }),
    ).toBeInTheDocument()
    expect(
      within(notesFold).getByText(
        /Maxroll Season 16 and Icy Veins Hex Purge make Hex Purge the main damage with 20 points and 1 Echoing Strike\./,
      ),
    ).toBeInTheDocument()
    expect(
      within(notesFold).getByText(
        /The newest source wins for the endgame target, while the level pages keep the physical route/,
      ),
    ).toBeInTheDocument()
    expect(
      within(notesFold).getByRole('heading', { level: 3, name: 'Echoing Strike uses FCR, not IAS' }),
    ).toBeInTheDocument()
    expect(
      within(notesFold).getByText(
        /Echoing Strike spawns echoes with Faster Cast Rate, so Increased Attack Speed does nothing for your blades/,
      ),
    ).toBeInTheDocument()
    expect(
      within(notesFold).getByRole('heading', { level: 3, name: 'Attack Rating since patch 3.2' }),
    ).toBeInTheDocument()
    expect(
      within(notesFold).getByRole('heading', { level: 3, name: 'Softcore and Hardcore differences' }),
    ).toBeInTheDocument()

    const farmingHeading = screen.getByRole('heading', { level: 2, name: 'Farming spots' })
    const farmingFold = farmingHeading.closest('details')
    if (!farmingFold) throw new Error('Missing Farming spots fold')
    expect(
      within(farmingFold).getByRole('heading', { level: 3, name: /The Pit/ }),
    ).toBeInTheDocument()
    expect(
      within(farmingFold).getByRole('heading', { level: 3, name: /Mephisto/ }),
    ).toBeInTheDocument()
    expect(within(farmingFold).getAllByText('Starter friendly').length).toBeGreaterThan(0)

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
      farmingHeading.compareDocumentPosition(notesHeading) & Node.DOCUMENT_POSITION_FOLLOWING,
      'endgame Notes comes after Farming spots',
    ).toBeTruthy()
    expect(
      notesHeading.compareDocumentPosition(gearGuideHeading) & Node.DOCUMENT_POSITION_FOLLOWING,
      'endgame gear guide comes after Notes',
    ).toBeTruthy()

    const howItWorks = screen
      .getByRole('heading', { level: 2, name: 'How this plan works' })
      .closest('details')
    if (!howItWorks) throw new Error('Missing How this plan works fold')
    expect(within(howItWorks).getByText(page.howToUse[0])).toBeInTheDocument()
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
      buildId: 'echoing-strike-warlock-sc',
      level: 75,
    })
  })
})

describe('BuildDetail echoing strike warlock navigation and fallbacks', () => {
  it('navigates between levels with buttons, keyboard and the picker', () => {
    const onNavigate = renderDetail(1)
    const { bottom } = navigationBars()
    fireEvent.click(within(bottom).getByRole('button', { name: 'Next: Level 2' }))
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'echoing-strike-warlock-sc',
      level: 2,
    })

    onNavigate.mockClear()
    fireEvent.keyDown(window, { key: 'ArrowLeft' })
    expect(onNavigate).not.toHaveBeenCalled()
    fireEvent.keyDown(window, { key: 'ArrowRight' })
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'echoing-strike-warlock-sc',
      level: 2,
    })

    const picker = screen.getByLabelText('Level') as HTMLSelectElement
    expect(picker.value).toBe('1')
    fireEvent.change(picker, { target: { value: '40' } })
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'echoing-strike-warlock-sc',
      level: 40,
    })
    onNavigate.mockClear()
    fireEvent.change(picker, { target: { value: 'endgame' } })
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'echoing-strike-warlock-sc',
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
      buildId: 'echoing-strike-warlock-sc',
      level: 75,
    })
  })

  it('falls back to level 1 for invalid levels and marks the build unavailable outside d2r-rotw', () => {
    renderDetail(999)
    expect(screen.getByRole('heading', { level: 2, name: 'Level 1' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { level: 2, name: 'Level 75' })).not.toBeInTheDocument()
    cleanup()

    const d2rNavigate = renderDetail(40, { version: 'd2r' })
    expect(screen.getByText('This build is not available in D2R.')).toBeInTheDocument()
    expect(
      screen.queryByRole('heading', { level: 1, name: 'Echoing Strike Warlock' }),
    ).not.toBeInTheDocument()
    const back = screen.getByRole('link', { name: 'Back to builds' })
    expect(back).toHaveAttribute('href', '#/d2r/builds')
    fireEvent.click(back)
    expect(d2rNavigate).toHaveBeenCalledWith({ kind: 'builds', version: 'd2r' })
    cleanup()

    renderDetail(75, { version: 'lod' })
    expect(screen.getByText('This build is not available in LoD.')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Back to builds' })).toHaveAttribute(
      'href',
      '#/lod/builds',
    )
    cleanup()

    renderDetail(undefined, { buildId: 'not-a-build' })
    expect(screen.getByText('That build is not in this guide.')).toBeInTheDocument()
    expect(
      screen.queryByRole('heading', { level: 1, name: 'Echoing Strike Warlock' }),
    ).not.toBeInTheDocument()
  })

  it('parses echoing strike routes and rejects the build outside d2r-rotw', () => {
    expect(parseRoute('#/d2r-rotw/builds/echoing-strike-warlock-sc')).toEqual({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'echoing-strike-warlock-sc',
    })
    expect(parseRoute('#/d2r-rotw/builds/echoing-strike-warlock-sc/40')).toEqual({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'echoing-strike-warlock-sc',
      level: 40,
    })
    expect(parseRoute('#/d2r-rotw/builds/echoing-strike-warlock-sc/75')).toEqual({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'echoing-strike-warlock-sc',
      level: 75,
    })
    expect(parseRoute('#/d2r-rotw/builds/echoing-strike-warlock-sc/endgame')).toEqual({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'echoing-strike-warlock-sc',
      level: 'endgame',
    })
    expect(parseRoute('#/d2r-rotw/builds/ECHOING-STRIKE-WARLOCK-SC/40')).toEqual({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'echoing-strike-warlock-sc',
      level: 40,
    })
    for (const invalid of ['0', '76', 'abc', '2.5', '-1']) {
      expect(parseRoute(`#/d2r-rotw/builds/echoing-strike-warlock-sc/${invalid}`)).toEqual({
        kind: 'build',
        version: 'd2r-rotw',
        buildId: 'echoing-strike-warlock-sc',
      })
    }
    expect(parseRoute('#/d2r/builds/echoing-strike-warlock-sc')).toEqual({
      kind: 'builds',
      version: 'd2r',
    })
    expect(parseRoute('#/lod/builds/echoing-strike-warlock-sc')).toEqual({
      kind: 'builds',
      version: 'lod',
    })
    expect(parseRoute('#/pd2/builds/echoing-strike-warlock-sc')).toEqual({
      kind: 'builds',
      version: 'pd2',
    })
    expect(parseRoute('#/d2r-rotw/builds/not-a-build')).toEqual({
      kind: 'builds',
      version: 'd2r-rotw',
    })
  })
})
