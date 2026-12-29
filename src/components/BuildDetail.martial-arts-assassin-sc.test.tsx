import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { BuildDetail } from './BuildDetail'
import { findBuildById, resolveBuildEndgame, resolveBuildLevel } from '../data/builds'
import { parseRoute } from '../lib/route'
import type { VersionId } from '../lib/version'

function requireMartialArts() {
  const build = findBuildById('martial-arts-assassin-sc')
  if (!build) throw new Error('Missing martial-arts-assassin-sc build')
  return build
}

function renderDetail(
  level: number | 'endgame' | undefined,
  options?: { version?: VersionId; buildId?: string },
) {
  const onNavigate = vi.fn()
  const version = options?.version ?? 'd2r-rotw'
  const buildId = options?.buildId ?? 'martial-arts-assassin-sc'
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

function expectCollapsedGearGuideAfter(
  title: string,
  sectionNames: string[],
): HTMLElement {
  const gearGuideHeading = screen.getByRole('heading', { level: 2, name: title })
  const gearGuideFold = gearGuideHeading.closest('details')
  if (!gearGuideFold) throw new Error('Missing gear guide fold')
  expect(gearGuideFold).not.toHaveAttribute('open')
  expect((gearGuideFold as HTMLDetailsElement).open).toBe(false)
  for (const sectionName of sectionNames) {
    const sectionHeading = screen.getByRole('heading', { level: 2, name: sectionName })
    expect(
      sectionHeading.compareDocumentPosition(gearGuideHeading) &
        Node.DOCUMENT_POSITION_FOLLOWING,
      `gear guide comes after ${sectionName}`,
    ).toBeTruthy()
  }
  return gearGuideFold
}

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

describe('BuildDetail martial arts assassin pages', () => {
  it('renders level 1 with Softcore identity, actions, Assassin base stats, coming gear and a collapsed gear guide', () => {
    const build = requireMartialArts()
    const page = resolveBuildLevel(build, 1)
    renderDetail(undefined)

    expect(screen.getByRole('heading', { level: 1, name: 'Martial Arts Assassin' })).toBeInTheDocument()
    expect(screen.getByText('Assassin')).toBeInTheDocument()
    expect(screen.getByText('Softcore')).toBeInTheDocument()
    expect(screen.getByText('D2R · Reign of the Warlock')).toBeInTheDocument()
    expect(screen.getByText(build.summary)).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: 'Level 1' })).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('Level 1 of 75')
    expect(screen.getByText('Start in Act 1 Normal')).toBeInTheDocument()

    expect(
      screen.getByRole('heading', { level: 2, name: 'About this build' }),
    ).toBeInTheDocument()
    expect(screen.getByText(build.overview.why)).toBeInTheDocument()
    expect(screen.getByText('Martial Arts')).toBeInTheDocument()

    const actions = screen.getByRole('region', { name: 'Do this at level 1' })
    expect(
      within(actions).getByText(
        'Create the Assassin on Softcore and Normal, start Act 1 and clear the Den of Evil.',
      ),
    ).toBeInTheDocument()
    expect(within(actions).getByText('Equip the free starting Katar.')).toBeInTheDocument()
    expect(within(actions).getAllByRole('listitem').map((item) => item.textContent)).toEqual(
      page.actions,
    )

    const charStats = statBox('Character stats')
    expect(within(charStats).getByText('Strength 20')).toBeInTheDocument()
    expect(within(charStats).getByText('Dexterity 20')).toBeInTheDocument()
    expect(within(charStats).getByText('Vitality 20')).toBeInTheDocument()
    expect(within(charStats).getByText('Energy 25')).toBeInTheDocument()
    const statsSection = screen
      .getByRole('heading', { level: 2, name: 'Stats' })
      .closest('section')
    if (!statsSection) throw new Error('Missing stats section at level 1')
    expect(
      within(statsSection).getByRole('heading', { level: 3, name: 'Why these stats' }),
    ).toBeInTheDocument()
    expect(statsSection).toHaveTextContent('Strength only unlocks gear')
    expect(statsSection).toHaveTextContent('Mana after each kill works')

    expect(screen.getByText('Weapon: Starting Katar')).toBeInTheDocument()
    expect(screen.getByText(/^Level 11: 3-row belt/)).toBeInTheDocument()
    expect(screen.getByText(/^Level 12: Blade Talons/)).toBeInTheDocument()
    expect(screen.getByText('Requirement: Katar base: 20 Str / 20 Dex')).toBeInTheDocument()

    const gearGuideFold = expectCollapsedGearGuideAfter(page.gearGuide.title, ['Shop', 'Notes'])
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
        name: 'Maxroll Phoenix Strike Assassin Endgame Build Guide for Season 16',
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

  it('renders the level 41 respec with 44 skill points, 205 stat points and the callout', () => {
    const page = resolveBuildLevel(requireMartialArts(), 41)
    renderDetail(41)

    expect(screen.getByText(`Level 41 of 75 · ${page.phase.title}`)).toBeInTheDocument()
    const callout = screen.getByRole('note', { name: 'Respec callout' })
    expect(callout).toHaveTextContent('Respec at level 41')
    expect(callout).toHaveTextContent(
      "Use Akara's free respec: 44 skill points and 205 stat points.",
    )
    expect(callout).toHaveTextContent('40 level-up points')
    expect(callout).toHaveTextContent('four Normal quest points')
    expect(callout).toHaveTextContent('Phoenix Strike 20, Claws of Thunder 8, Burst of Speed 4')
    expect(callout).toHaveTextContent('one point in Claw Mastery, Psychic Hammer, Tiger Strike')
    expect(callout).toHaveTextContent('prerequisite one-pointers are derived')
    expect(callout).toHaveTextContent('Waiting until Act 4 Nightmare')

    const actions = screen.getByRole('region', { name: 'Do this at level 41' })
    expect(within(actions).getAllByRole('listitem').map((item) => item.textContent)).toEqual(
      page.actions,
    )
    const respecAction = within(actions).getByText(
      /^Use the free Akara respec to reallocate 44 skill points:/,
    )
    expect(respecAction).toHaveTextContent('Phoenix Strike 20')
    expect(respecAction).toHaveTextContent('Claws of Thunder 8')
    expect(respecAction).toHaveTextContent('Burst of Speed 4')
    expect(respecAction).toHaveTextContent('Claw Mastery 1')
    expect(respecAction).toHaveTextContent('Cloak of Shadows 1')
    expect(respecAction).toHaveTextContent('Mind Blast 1')
    expect(
      within(actions).getByText(
        'Use the free respec to reallocate 205 stat points: 145 points into Vitality and 30 into Strength and 30 into Dexterity.',
      ),
    ).toBeInTheDocument()
    expect(within(actions).queryByText(/^Complete Akara respec/)).not.toBeInTheDocument()

    expect(
      screen.getByText('44 skill points at the level 41 respec, 44 spent so far.'),
    ).toBeInTheDocument()
    for (const line of [
      'Phoenix Strike 20',
      'Claws of Thunder 8',
      'Blades of Ice 1',
      'Burst of Speed 4',
      'Claw Mastery 1',
      'Weapon Block 1',
      'Cloak of Shadows 1',
      'Mind Blast 1',
      'Fade 1',
      'Psychic Hammer 1',
      'Tiger Strike 1',
      'Cobra Strike 1',
      'Dragon Talon 1',
      'Dragon Claw 1',
      'Fists of Fire 1',
    ]) {
      expect(screen.getByText(line), `skills so far ${line}`).toBeInTheDocument()
    }

    expect(
      screen.getByText(
        'Respec stat plan: 205 points total (Strength 30, Dexterity 30, Vitality 145).',
      ),
    ).toBeInTheDocument()
    const statsSection = screen
      .getByRole('heading', { level: 2, name: 'Stats' })
      .closest('section')
    if (!statsSection) throw new Error('Missing stats section at level 41')
    expect(
      within(statsSection).queryByRole('heading', { level: 3, name: 'Points spent this level' }),
    ).not.toBeInTheDocument()
    const spentSoFar = statBox('Points spent so far')
    expect(within(spentSoFar).getByText('Strength 30')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Dexterity 30')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Vitality 145')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Energy 0')).toBeInTheDocument()
    const charStats = statBox('Character stats')
    expect(within(charStats).getByText('Strength 50')).toBeInTheDocument()
    expect(within(charStats).getByText('Dexterity 50')).toBeInTheDocument()
    expect(within(charStats).getByText('Vitality 165')).toBeInTheDocument()
    expect(within(charStats).getByText('Energy 25')).toBeInTheDocument()
    expect(statsSection).toHaveTextContent(
      'The level 41 respec gives 205 stat points to reallocate',
    )
    expect(
      within(statsSection).getByRole('heading', { level: 3, name: 'Why these stats' }),
    ).toBeInTheDocument()

    expectCollapsedGearGuideAfter(page.gearGuide.title, ['Farm', 'Quests', 'Notes'])
    expect(
      screen.getByRole('heading', { level: 2, name: 'Sources for level 41' }),
    ).toBeInTheDocument()
  })

  it('renders level 75 with 78 points spent, final character stats and Endgame navigation', () => {
    const page = resolveBuildLevel(requireMartialArts(), 75)
    const onNavigate = renderDetail(75)

    expect(screen.getByText(`Level 75 of 75 · ${page.phase.title}`)).toBeInTheDocument()
    const actions = screen.getByRole('region', { name: 'Do this at level 75' })
    expect(within(actions).getAllByRole('listitem').map((item) => item.textContent)).toEqual(
      page.actions,
    )
    expect(within(actions).getByText('Put 1 skill point into Claw Mastery.')).toBeInTheDocument()
    expect(within(actions).getByText('Put all 5 stat points into Vitality.')).toBeInTheDocument()
    expect(
      within(actions).getByText('Equip Crack of the Heavens in a Charm.'),
    ).toBeInTheDocument()

    expect(
      screen.getByText('1 skill point this level, 78 spent so far.'),
    ).toBeInTheDocument()
    for (const line of [
      'Phoenix Strike 20',
      'Claws of Thunder 20',
      'Blades of Ice 20',
      'Burst of Speed 4',
      'Claw Mastery 4',
      'Weapon Block 1',
      'Cloak of Shadows 1',
      'Mind Blast 1',
      'Fade 1',
      'Psychic Hammer 1',
      'Tiger Strike 1',
      'Cobra Strike 1',
      'Dragon Talon 1',
      'Dragon Claw 1',
      'Fists of Fire 1',
    ]) {
      expect(screen.getByText(line), `level 75 skills so far ${line}`).toBeInTheDocument()
    }

    const statsSection = screen
      .getByRole('heading', { level: 2, name: 'Stats' })
      .closest('section')
    if (!statsSection) throw new Error('Missing stats section at level 75')
    const spentThisLevel = statBox('Points spent this level')
    expect(within(spentThisLevel).getByText('Vitality +5')).toBeInTheDocument()
    const spentSoFar = statBox('Points spent so far')
    expect(within(spentSoFar).getByText('Strength 30')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Dexterity 30')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Vitality 315')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Energy 0')).toBeInTheDocument()
    const charStats = statBox('Character stats')
    expect(within(charStats).getByText('Strength 50')).toBeInTheDocument()
    expect(within(charStats).getByText('Dexterity 50')).toBeInTheDocument()
    expect(within(charStats).getByText('Vitality 335')).toBeInTheDocument()
    expect(within(charStats).getByText('Energy 25')).toBeInTheDocument()
    expect(
      within(statsSection).getByRole('heading', { level: 3, name: 'Why these stats' }),
    ).toBeInTheDocument()

    expectCollapsedGearGuideAfter(page.gearGuide.title, ['Farm', 'Notes'])

    const { top, bottom } = navigationBars()
    expect(within(top).getByRole('button', { name: 'Previous level' })).toBeEnabled()
    expect(within(top).getByRole('button', { name: 'Next level' })).toBeEnabled()
    const bottomNext = within(bottom).getByRole('button', { name: 'Next: Endgame' })
    expect(bottomNext).toBeEnabled()
    fireEvent.click(bottomNext)
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'martial-arts-assassin-sc',
      level: 'endgame',
    })
  })

  it('renders the endgame page with skill plan, gear, mercenary, breakpoints, collapsed gear guide after Notes and boundaries', () => {
    const build = requireMartialArts()
    const page = resolveBuildEndgame(build)
    const onNavigate = renderDetail('endgame')

    expect(screen.getByRole('status')).toHaveTextContent('Endgame · Level 75+')
    expect(screen.getByRole('heading', { level: 1, name: 'Martial Arts Assassin' })).toBeInTheDocument()
    expect(screen.getByText('Assassin')).toBeInTheDocument()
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
    expect(skillPlanSection).toHaveTextContent('86 points')
    expect(skillPlanSection).toHaveTextContent('8 Nightmare and Hell quest skill points')
    expect(skillPlanSection).toHaveTextContent('4 per difficulty')
    expect(skillPlanSection).toHaveTextContent('adds 10 more stat points')
    expect(skillPlanSection).toHaveTextContent('Mosaic is disabled on Ladder')

    const statTargetsSection = screen
      .getByRole('heading', { level: 2, name: 'Stat targets' })
      .closest('section')
    if (!statTargetsSection) throw new Error('Missing stat targets section')
    for (const stat of ['Strength', 'Dexterity', 'Vitality', 'Energy']) {
      expect(
        within(statTargetsSection).getByRole('heading', { level: 3, name: stat }),
      ).toBeInTheDocument()
    }
    expect(statTargetsSection).toHaveTextContent('50 for Blade Talons at level 75')
    expect(statTargetsSection).toHaveTextContent('79 for Greater Talons')
    expect(statTargetsSection).toHaveTextContent('115 for Runic Talons')
    expect(statTargetsSection).toHaveTextContent('Weapon Block is skill-based')
    expect(statTargetsSection).toHaveTextContent(
      '315 points at level 75 in this plan for 335 total Vitality',
    )
    expect(statTargetsSection).toHaveTextContent('Base 25 is enough; 0 points in this plan.')

    const gearSection = screen
      .getByRole('heading', { level: 2, name: 'Gear' })
      .closest('section')
    if (!gearSection) throw new Error('Missing gear section')
    for (const slotLabel of [
      'Weapon',
      'Off-hand claw or shield',
      'Weapon swap',
      'Helmet',
      'Body armor',
      'Gloves',
      'Belt',
      'Boots',
      'Amulet',
      'Rings',
      'Charms',
    ]) {
      expect(
        within(gearSection).getByRole('heading', { level: 3, name: slotLabel }),
      ).toBeInTheDocument()
    }
    expect(
      within(gearSection).getAllByText(
        'Requirement: Blade Talons base: 50 Str / 50 Dex; Pattern requires level 23',
      ).length,
    ).toBeGreaterThan(0)
    expect(
      within(gearSection).getAllByText(
        'Requirement: Greater Talons base: 79 Str / 79 Dex; Mosaic requires level 53',
      ).length,
    ).toBeGreaterThan(0)
    expect(
      within(gearSection).getAllByText(/Requirement: .*156 Str/).length,
    ).toBeGreaterThan(0)
    const mosaicLinks = within(gearSection).getAllByRole('link', { name: /^Mosaic / })
    expect(
      mosaicLinks.some((link) => link.getAttribute('href') === '#/d2r-rotw/runewords/mosaic'),
    ).toBe(true)
    const patternLinks = within(gearSection).getAllByRole('link', { name: /^Pattern / })
    expect(
      patternLinks.some((link) => link.getAttribute('href') === '#/d2r-rotw/runewords/pattern'),
    ).toBe(true)

    const mercenarySection = screen
      .getByRole('heading', { level: 2, name: 'Mercenary' })
      .closest('section')
    if (!mercenarySection) throw new Error('Missing mercenary section')
    expect(mercenarySection).toHaveTextContent(
      'Act 2 Desert Mercenary with Blessed Aim while leveling',
    )
    expect(mercenarySection).toHaveTextContent('Might with Infinity')
    expect(mercenarySection).toHaveTextContent('Insight and Bulwark')
    for (const slotLabel of ['Mercenary weapon', 'Mercenary armor', 'Mercenary helmet']) {
      expect(
        within(mercenarySection).getByRole('heading', { level: 3, name: slotLabel }),
      ).toBeInTheDocument()
    }
    expect(
      within(mercenarySection).getAllByText(
        'Requirement: Bill base: 95 Str / level 25; Insight requires level 27',
      ).length,
    ).toBeGreaterThan(0)
    expect(
      within(mercenarySection).getAllByText(
        'Requirement: 4-socket Thresher base: 152 Str / 118 Dex; Infinity requires level 63',
      ).length,
    ).toBeGreaterThan(0)

    const breakpointsSection = screen
      .getByRole('heading', { level: 2, name: 'Breakpoints' })
      .closest('section')
    if (!breakpointsSection) throw new Error('Missing breakpoints section')
    expect(breakpointsSection).toHaveTextContent('9 frames per attack')
    expect(breakpointsSection).toHaveTextContent('At least 48% FHR.')
    expect(breakpointsSection).toHaveTextContent('32% FBR')
    expect(breakpointsSection).toHaveTextContent('45% FCR for Teleport with Enigma')
    expect(breakpointsSection).toHaveTextContent('105% on the Magic Find swap.')
    expect(breakpointsSection).toHaveTextContent('Hit with a finisher every 15 seconds')

    const gearGuideFold = expectCollapsedGearGuideAfter(page.gearGuide.title, [
      'Farming spots',
      'Notes',
    ])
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
    const notesDetails = notesHeading.closest('details')
    if (!notesDetails) throw new Error('Missing endgame notes details')
    expect(notesDetails).toHaveTextContent('Mosaic is disabled on Ladder')
    expect(notesDetails).toHaveTextContent('8-point delta')
    expect(notesDetails).toHaveTextContent('about 40% chance to hit')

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
      buildId: 'martial-arts-assassin-sc',
      level: 75,
    })
  })
})

describe('BuildDetail martial arts assassin navigation and fallbacks', () => {
  it('navigates between levels with buttons, picker and keyboard, and back to builds', () => {
    const onNavigate = renderDetail(1)
    const { bottom } = navigationBars()
    fireEvent.click(within(bottom).getByRole('button', { name: 'Next: Level 2' }))
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'martial-arts-assassin-sc',
      level: 2,
    })

    onNavigate.mockClear()
    fireEvent.keyDown(window, { key: 'ArrowLeft' })
    expect(onNavigate).not.toHaveBeenCalled()
    fireEvent.keyDown(window, { key: 'ArrowRight' })
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'martial-arts-assassin-sc',
      level: 2,
    })

    const picker = screen.getByLabelText('Level') as HTMLSelectElement
    expect(picker.value).toBe('1')
    fireEvent.change(picker, { target: { value: '41' } })
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'martial-arts-assassin-sc',
      level: 41,
    })
    onNavigate.mockClear()
    fireEvent.change(picker, { target: { value: 'endgame' } })
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'martial-arts-assassin-sc',
      level: 'endgame',
    })

    const back = screen.getByRole('link', { name: 'Back to builds' })
    expect(back).toHaveAttribute('href', '#/d2r-rotw/builds')
    fireEvent.click(back)
    expect(onNavigate).toHaveBeenCalledWith({ kind: 'builds', version: 'd2r-rotw' })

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
      buildId: 'martial-arts-assassin-sc',
      level: 75,
    })
  })

  it('falls back to level 1 for invalid levels and shows unavailable or unknown build notices', () => {
    renderDetail(999)
    expect(screen.getByRole('heading', { level: 2, name: 'Level 1' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { level: 2, name: 'Level 75' })).not.toBeInTheDocument()
    cleanup()

    const lodNavigate = renderDetail(41, { version: 'lod' })
    expect(screen.getByText('This build is not available in LoD.')).toBeInTheDocument()
    const back = screen.getByRole('link', { name: 'Back to builds' })
    expect(back).toHaveAttribute('href', '#/lod/builds')
    fireEvent.click(back)
    expect(lodNavigate).toHaveBeenCalledWith({ kind: 'builds', version: 'lod' })
    cleanup()

    renderDetail(undefined, { buildId: 'not-a-build' })
    expect(screen.getByText('That build is not in this guide.')).toBeInTheDocument()
    expect(
      screen.queryByRole('heading', { level: 1, name: 'Martial Arts Assassin' }),
    ).not.toBeInTheDocument()
  })

  it('parses martial arts assassin routes and falls back for invalid levels and unknown ids', () => {
    expect(parseRoute('#/d2r/builds/martial-arts-assassin-sc')).toEqual({
      kind: 'build',
      version: 'd2r',
      buildId: 'martial-arts-assassin-sc',
    })
    expect(parseRoute('#/d2r-rotw/builds/martial-arts-assassin-sc/41')).toEqual({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'martial-arts-assassin-sc',
      level: 41,
    })
    expect(parseRoute('#/d2r-rotw/builds/martial-arts-assassin-sc/endgame')).toEqual({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'martial-arts-assassin-sc',
      level: 'endgame',
    })
    expect(parseRoute('#/d2r/builds/MARTIAL-ARTS-ASSASSIN-SC/75')).toEqual({
      kind: 'build',
      version: 'd2r',
      buildId: 'martial-arts-assassin-sc',
      level: 75,
    })
    for (const invalid of ['0', '76', 'abc', '2.5', '-1']) {
      expect(parseRoute(`#/d2r/builds/martial-arts-assassin-sc/${invalid}`)).toEqual({
        kind: 'build',
        version: 'd2r',
        buildId: 'martial-arts-assassin-sc',
      })
    }
    expect(parseRoute('#/d2r/builds/not-a-build')).toEqual({
      kind: 'builds',
      version: 'd2r',
    })
    expect(parseRoute('#/lod/builds/martial-arts-assassin-sc')).toEqual({
      kind: 'builds',
      version: 'lod',
    })
  })
})
