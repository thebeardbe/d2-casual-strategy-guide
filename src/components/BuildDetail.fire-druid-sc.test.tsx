import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { BuildDetail } from './BuildDetail'
import { findBuildById, resolveBuildEndgame, resolveBuildLevel } from '../data/builds'
import { parseRoute } from '../lib/route'
import type { VersionId } from '../lib/version'

function requireFireDruid() {
  const build = findBuildById('fire-druid-sc')
  if (!build) throw new Error('Missing fire-druid-sc build')
  return build
}

function renderDetail(
  level: number | 'endgame' | undefined,
  options?: { version?: VersionId; buildId?: string },
) {
  const onNavigate = vi.fn()
  const version = options?.version ?? 'd2r-rotw'
  const buildId = options?.buildId ?? 'fire-druid-sc'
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

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

describe('BuildDetail fire druid pages', () => {
  it('renders level 1 with Softcore identity, first actions, Druid base stats and a collapsed gear guide', () => {
    const build = requireFireDruid()
    const page = resolveBuildLevel(build, 1)
    renderDetail(undefined)

    expect(screen.getByRole('heading', { level: 1, name: 'Fire Druid' })).toBeInTheDocument()
    expect(screen.getByText('Druid')).toBeInTheDocument()
    expect(screen.getByText('Softcore')).toBeInTheDocument()
    expect(screen.getByText('D2R · Reign of the Warlock')).toBeInTheDocument()
    expect(screen.getByText(build.summary)).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: 'Level 1' })).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('Level 1 of 75')
    expect(screen.getByText('Act 1 Normal and the first runeword bases')).toBeInTheDocument()

    const actions = screen.getByRole('region', { name: 'Do this at level 1' })
    expect(
      within(actions).getByText(
        'Create the Druid on Softcore and Normal, start Act 1 and clear the Den of Evil.',
      ),
    ).toBeInTheDocument()
    expect(within(actions).getAllByRole('listitem').map((item) => item.textContent)).toEqual(
      page.actions,
    )

    expect(screen.getByText('No skill points at level 1 yet.')).toBeInTheDocument()
    expect(screen.getByText('No skills learned yet.')).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { level: 3, name: 'Why these stats' }),
    ).toBeInTheDocument()
    expect(screen.getByText(/Only unlocks gear\./)).toBeInTheDocument()

    const charStats = screen
      .getByRole('heading', { level: 3, name: 'Character stats' })
      .closest<HTMLElement>('.build-stat-box')
    if (!charStats) throw new Error('Missing Character stats box')
    expect(within(charStats).getByText('Strength 15')).toBeInTheDocument()
    expect(within(charStats).getByText('Dexterity 20')).toBeInTheDocument()
    expect(within(charStats).getByText('Vitality 25')).toBeInTheDocument()
    expect(within(charStats).getByText('Energy 20')).toBeInTheDocument()

    expect(screen.getByText('Level 9: Bloodfist in a Heavy Gloves')).toBeInTheDocument()
    expect(screen.getByText('Level 15: Tarnhelm in a Skull Cap')).toBeInTheDocument()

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
      within(gearGuideFold).getByRole('heading', {
        level: 3,
        name: 'Which pelts, staves and bases to keep',
      }),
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

  it('renders the level 38 respec callout with 41 skill points and 190 stat points', () => {
    const page = resolveBuildLevel(requireFireDruid(), 38)
    renderDetail(38)

    expect(
      screen.getByText('Level 38 of 75 · Nightmare Acts 3 and 4 with Spirit and shield'),
    ).toBeInTheDocument()
    const callout = screen.getByRole('note', { name: 'Respec callout' })
    expect(callout).toHaveTextContent('Respec at level 38')
    expect(callout).toHaveTextContent("Use Akara's free respec: 41 skill points and 190 stat points.")
    expect(callout).toHaveTextContent('41 available points')
    expect(callout).toHaveTextContent('37 level-up plus Den of Evil, Radament and Izual')
    expect(callout).toHaveTextContent('20 Firestorm, 19 Fissure, 1 Molten Boulder and 1 Volcano')
    expect(callout).toHaveTextContent("Maxroll's leveling guide respecs to wind")

    const actions = screen.getByRole('region', { name: 'Do this at level 38' })
    expect(within(actions).getAllByRole('listitem').map((item) => item.textContent)).toEqual(
      page.actions,
    )
    expect(within(actions).getByText(/^Use the free Akara respec to reallocate 41 skill points:/))
      .toBeInTheDocument()
    expect(
      within(actions).getByText(
        'Use the free respec to reallocate 190 stat points: 157 points into Vitality and 33 into Strength.',
      ),
    ).toBeInTheDocument()
    expect(within(actions).queryByText(/^Complete Akara respec/)).not.toBeInTheDocument()

    expect(
      screen.getByText('41 skill points at the level 38 respec, 41 spent so far.'),
    ).toBeInTheDocument()
    expect(screen.getByText('Firestorm 20')).toBeInTheDocument()
    expect(screen.getByText('Molten Boulder 1')).toBeInTheDocument()
    expect(screen.getByText('Fissure 19')).toBeInTheDocument()
    expect(screen.getByText('Volcano 1')).toBeInTheDocument()

    expect(
      screen.getByText('Respec stat plan: 190 points total (Strength 33, Vitality 157).'),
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
    expect(within(spentSoFar).getByText('Strength 33')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Dexterity 0')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Vitality 157')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Energy 0')).toBeInTheDocument()

    const charStats = within(statsSection)
      .getByRole('heading', { level: 3, name: 'Character stats' })
      .closest<HTMLElement>('.build-stat-box')
    if (!charStats) throw new Error('Missing Character stats box')
    expect(within(charStats).getByText('Strength 48')).toBeInTheDocument()
    expect(within(charStats).getByText('Dexterity 20')).toBeInTheDocument()
    expect(within(charStats).getByText('Vitality 182')).toBeInTheDocument()
    expect(within(charStats).getByText('Energy 20')).toBeInTheDocument()
    expect(within(statsSection).getByText(/The level 38 respec is optional for pure fire/))
      .toBeInTheDocument()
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
        `level 38 gear guide comes after ${sectionName}`,
      ).toBeTruthy()
    }
  })

  it('renders level 75 with 78 skill points, final character stats and Endgame navigation', () => {
    const page = resolveBuildLevel(requireFireDruid(), 75)
    const onNavigate = renderDetail(75)

    expect(screen.getByText('Level 75 of 75 · Level 75 and the endgame switch')).toBeInTheDocument()
    const actions = screen.getByRole('region', { name: 'Do this at level 75' })
    expect(within(actions).getAllByRole('listitem').map((item) => item.textContent)).toEqual(
      page.actions,
    )
    expect(within(actions).getByText('Put 1 skill point into Armageddon.')).toBeInTheDocument()
    expect(within(actions).getByText('Put all 5 stat points into Vitality.')).toBeInTheDocument()

    expect(screen.getByText('1 skill point this level, 78 spent so far.')).toBeInTheDocument()
    expect(screen.getByText('Firestorm 20')).toBeInTheDocument()
    expect(screen.getByText('Fissure 20')).toBeInTheDocument()
    expect(screen.getByText('Volcano 20')).toBeInTheDocument()
    expect(screen.getByText('Armageddon 12')).toBeInTheDocument()
    expect(screen.getByText('Molten Boulder 1')).toBeInTheDocument()
    expect(screen.getByText('Raven 1')).toBeInTheDocument()
    expect(screen.getByText('Oak Sage 1')).toBeInTheDocument()
    expect(screen.getByText('Spirit Wolf 1')).toBeInTheDocument()
    expect(screen.getByText('Dire Wolf 1')).toBeInTheDocument()
    expect(screen.getByText('Grizzly 1')).toBeInTheDocument()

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
    expect(within(spentSoFar).getByText('Strength 45')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Dexterity 0')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Vitality 330')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Energy 0')).toBeInTheDocument()
    const charStats = within(statsSection)
      .getByRole('heading', { level: 3, name: 'Character stats' })
      .closest<HTMLElement>('.build-stat-box')
    if (!charStats) throw new Error('Missing Character stats box')
    expect(within(charStats).getByText('Strength 60')).toBeInTheDocument()
    expect(within(charStats).getByText('Dexterity 20')).toBeInTheDocument()
    expect(within(charStats).getByText('Vitality 355')).toBeInTheDocument()
    expect(within(charStats).getByText('Energy 20')).toBeInTheDocument()

    const gearGuide = screen
      .getByRole('heading', { level: 2, name: page.gearGuide.title })
      .closest('details')
    expect(gearGuide).not.toBeNull()
    expect(gearGuide).not.toHaveAttribute('open')

    const { top, bottom } = navigationBars()
    expect(within(top).getByRole('button', { name: 'Next level' })).toBeEnabled()
    expect(within(bottom).getByRole('button', { name: 'Previous: Level 74' })).toBeEnabled()
    const bottomNext = within(bottom).getByRole('button', { name: 'Next: Endgame' })
    expect(bottomNext).toBeEnabled()
    fireEvent.click(bottomNext)
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'fire-druid-sc',
      level: 'endgame',
    })
  })

  it('renders the fire druid endgame page with gear guide after Notes and boundary navigation', () => {
    const build = requireFireDruid()
    const page = resolveBuildEndgame(build)
    const onNavigate = renderDetail('endgame')

    expect(screen.getByRole('status')).toHaveTextContent('Endgame · Level 75+')
    expect(screen.getByRole('heading', { level: 1, name: 'Fire Druid' })).toBeInTheDocument()
    expect(screen.getByText('Druid')).toBeInTheDocument()
    expect(screen.getByText('Softcore')).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: 'Endgame' })).toBeInTheDocument()
    expect(screen.getByText(page.endgame.summary)).toBeInTheDocument()

    const skillPlanSection = screen
      .getByRole('heading', { level: 2, name: 'Skill plan' })
      .closest('section')
    if (!skillPlanSection) throw new Error('Missing skill plan section')
    expect(within(skillPlanSection).getByText(page.endgame.skillPlan.currentAt75))
      .toBeInTheDocument()
    expect(within(skillPlanSection).getByText(page.endgame.skillPlan.finalTarget))
      .toBeInTheDocument()
    expect(within(skillPlanSection).getByText(page.endgame.skillPlan.remaining))
      .toBeInTheDocument()
    expect(skillPlanSection).toHaveTextContent('78 points spent')
    expect(skillPlanSection).toHaveTextContent('8 Nightmare and Hell quest skill points')
    expect(skillPlanSection).toHaveTextContent('10 Nightmare and Hell Lam Esen stat points')

    const statTargetsSection = screen
      .getByRole('heading', { level: 2, name: 'Stat targets' })
      .closest('section')
    if (!statTargetsSection) throw new Error('Missing stat targets section')
    expect(
      within(statTargetsSection).getByRole('heading', { level: 3, name: 'Strength' }),
    ).toBeInTheDocument()
    expect(statTargetsSection).toHaveTextContent('60 total at level 75 with 45 allocated plus base 15')

    const gearSection = screen
      .getByRole('heading', { level: 2, name: 'Gear' })
      .closest('section')
    if (!gearSection) throw new Error('Missing gear section')
    const spirit = page.endgame.gear
      .find((slot) => slot.slot === 'weapon')
      ?.options.find((option) => option.item === 'Spirit')
    if (!spirit) throw new Error('Missing endgame Spirit weapon option')
    expect(spirit.requirement).toBe('4-socket Crystal Sword base: 43 Str; Spirit requires level 25')
    expect(
      within(gearSection).getAllByText(`Requirement: ${spirit.requirement}`).length,
    ).toBeGreaterThan(0)
    expect(within(gearSection).getAllByText(/Requirement: .*156 Str/).length).toBeGreaterThan(0)
    expect(
      within(gearSection).getByRole('heading', { level: 3, name: 'Weapon' }),
    ).toBeInTheDocument()
    expect(
      within(gearSection).getByRole('heading', { level: 3, name: 'Weapon swap' }),
    ).toBeInTheDocument()

    const mercenarySection = screen
      .getByRole('heading', { level: 2, name: 'Mercenary' })
      .closest('section')
    if (!mercenarySection) throw new Error('Missing mercenary section')
    expect(mercenarySection).toHaveTextContent('Act 2 Desert Mercenary with Might or Holy Freeze aura.')
    expect(mercenarySection).toHaveTextContent('Insight, Treachery and Bulwark')
    expect(mercenarySection).toHaveTextContent('Might with Infinity')
    expect(
      within(mercenarySection).getAllByText(/Requirement: .*Giant Thresher base: 188 Str \/ 140 Dex/)
        .length,
    ).toBeGreaterThan(0)

    const breakpointsSection = screen
      .getByRole('heading', { level: 2, name: 'Breakpoints' })
      .closest('section')
    if (!breakpointsSection) throw new Error('Missing breakpoints section')
    expect(breakpointsSection).toHaveTextContent('99%')
    expect(breakpointsSection).toHaveTextContent('0, 4, 10, 11, 19, 30, 46, 63, 68, 99, 142 and 163')
    expect(breakpointsSection).toHaveTextContent('At least 29% FHR')
    expect(breakpointsSection).toHaveTextContent('0, 3, 7, 13, 19, 29, 42, 63, 99, 174 and 456')
    expect(breakpointsSection).toHaveTextContent('52% FBR on Hardcore only.')
    expect(breakpointsSection).toHaveTextContent('Firestorm 0.6s')
    expect(breakpointsSection).toHaveTextContent('Molten Boulder 2s')
    expect(breakpointsSection).toHaveTextContent('Volcano 4s')
    expect(breakpointsSection).toHaveTextContent('Armageddon 6s')
    expect(
      within(breakpointsSection).getByRole('heading', { level: 3, name: 'Faster Cast Rate (FCR)' }),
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
      within(gearGuideFold).getByRole('heading', {
        level: 3,
        name: 'Which pelts, staves and bases to keep',
      }),
    ).toBeInTheDocument()
    expect(within(gearGuideFold).getByText(page.gearGuide.keep[0])).toBeInTheDocument()

    const farmingHeading = screen.getByRole('heading', { level: 2, name: 'Farming spots' })
    const notesHeading = screen.getByRole('heading', { level: 2, name: 'Notes' })
    expect(
      farmingHeading.compareDocumentPosition(notesHeading) & Node.DOCUMENT_POSITION_FOLLOWING,
      'endgame notes come after Farming spots',
    ).toBeTruthy()
    expect(
      notesHeading.compareDocumentPosition(gearGuideHeading) & Node.DOCUMENT_POSITION_FOLLOWING,
      'endgame gear guide comes after Notes',
    ).toBeTruthy()

    const { top, bottom } = navigationBars()
    expect(within(top).getByRole('button', { name: 'Next level' })).toBeDisabled()
    expect(within(top).getByRole('button', { name: 'Previous level' })).toBeEnabled()
    expect(within(bottom).getByRole('button', { name: 'Next level' })).toBeDisabled()
    const bottomPrevious = within(bottom).getByRole('button', { name: 'Previous: Level 75' })
    expect(bottomPrevious).toBeEnabled()
    fireEvent.click(bottomPrevious)
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'fire-druid-sc',
      level: 75,
    })
  })
})

describe('BuildDetail fire druid navigation and fallbacks', () => {
  it('navigates between levels with buttons and keyboard, stopping at level 1 and endgame', () => {
    const onNavigate = renderDetail(1)
    const back = screen.getByRole('link', { name: 'Back to builds' })
    expect(back).toHaveAttribute('href', '#/d2r-rotw/builds')
    fireEvent.click(back)
    expect(onNavigate).toHaveBeenCalledWith({ kind: 'builds', version: 'd2r-rotw' })
    onNavigate.mockClear()

    const { bottom } = navigationBars()
    fireEvent.click(within(bottom).getByRole('button', { name: 'Next: Level 2' }))
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'fire-druid-sc',
      level: 2,
    })

    onNavigate.mockClear()
    fireEvent.keyDown(window, { key: 'ArrowLeft' })
    expect(onNavigate).not.toHaveBeenCalled()
    fireEvent.keyDown(window, { key: 'ArrowRight' })
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'fire-druid-sc',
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
      buildId: 'fire-druid-sc',
      level: 75,
    })
  })

  it('jumps to chosen fire druid levels and endgame from the picker', () => {
    const onNavigate = renderDetail(1)
    const picker = screen.getByLabelText('Level') as HTMLSelectElement
    expect(picker.value).toBe('1')

    fireEvent.change(picker, { target: { value: '38' } })
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'fire-druid-sc',
      level: 38,
    })
    onNavigate.mockClear()
    fireEvent.change(picker, { target: { value: '75' } })
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'fire-druid-sc',
      level: 75,
    })
    onNavigate.mockClear()
    fireEvent.change(picker, { target: { value: 'endgame' } })
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'fire-druid-sc',
      level: 'endgame',
    })
  })

  it('renders in D2R as well as RotW', () => {
    renderDetail(38, { version: 'd2r' })
    expect(screen.getByText('D2R')).toBeInTheDocument()
    expect(screen.getByRole('note', { name: 'Respec callout' })).toHaveTextContent(
      'Respec at level 38',
    )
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
    expect(screen.queryByRole('heading', { level: 1, name: 'Fire Druid' })).not.toBeInTheDocument()
  })

  it('parses fire druid routes and falls back for invalid levels and unknown ids', () => {
    expect(parseRoute('#/d2r/builds/fire-druid-sc')).toEqual({
      kind: 'build',
      version: 'd2r',
      buildId: 'fire-druid-sc',
    })
    expect(parseRoute('#/d2r-rotw/builds/fire-druid-sc/38')).toEqual({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'fire-druid-sc',
      level: 38,
    })
    expect(parseRoute('#/d2r-rotw/builds/fire-druid-sc/endgame')).toEqual({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'fire-druid-sc',
      level: 'endgame',
    })
    expect(parseRoute('#/d2r/builds/FIRE-DRUID-SC/38')).toEqual({
      kind: 'build',
      version: 'd2r',
      buildId: 'fire-druid-sc',
      level: 38,
    })
    for (const invalid of ['0', '76', 'abc', '2.5', '-1']) {
      expect(parseRoute(`#/d2r/builds/fire-druid-sc/${invalid}`)).toEqual({
        kind: 'build',
        version: 'd2r',
        buildId: 'fire-druid-sc',
      })
    }
    expect(parseRoute('#/d2r/builds/not-a-build')).toEqual({
      kind: 'builds',
      version: 'd2r',
    })
  })
})
