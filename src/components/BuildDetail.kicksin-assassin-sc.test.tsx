import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { BuildDetail } from './BuildDetail'
import { findBuildById, resolveBuildEndgame, resolveBuildLevel } from '../data/builds'
import { parseRoute } from '../lib/route'
import type { VersionId } from '../lib/version'

function requireKicksin() {
  const build = findBuildById('kicksin-assassin-sc')
  if (!build) throw new Error('Missing kicksin-assassin-sc build')
  return build
}

function renderDetail(
  level: number | 'endgame' | undefined,
  options?: { version?: VersionId; buildId?: string },
) {
  const onNavigate = vi.fn()
  const version = options?.version ?? 'd2r-rotw'
  const buildId = options?.buildId ?? 'kicksin-assassin-sc'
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
  const section = screen.getByRole('heading', { level: 2, name: title }).closest<HTMLElement>('section')
  if (!section) throw new Error(`Missing ${title} section`)
  return section
}

function expectCollapsedGearGuideAfter(title: string, sectionNames: string[]): HTMLElement {
  const gearGuideHeading = screen.getByRole('heading', { level: 2, name: title })
  const gearGuideFold = gearGuideHeading.closest('details')
  if (!gearGuideFold) throw new Error('Missing gear guide fold')
  expect(gearGuideFold).toHaveClass('build-gear-guide')
  expect(gearGuideFold).not.toHaveAttribute('open')
  expect((gearGuideFold as HTMLDetailsElement).open).toBe(false)
  for (const sectionName of sectionNames) {
    const sectionHeading = screen.getByRole('heading', { level: 2, name: sectionName })
    expect(
      sectionHeading.compareDocumentPosition(gearGuideHeading) & Node.DOCUMENT_POSITION_FOLLOWING,
      `gear guide comes after ${sectionName}`,
    ).toBeTruthy()
  }
  return gearGuideFold
}

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

describe('BuildDetail kicksin assassin pages', () => {
  it('renders level 1 with Softcore identity, actions, Assassin base stats, gear and a collapsed gear guide', () => {
    const build = requireKicksin()
    const page = resolveBuildLevel(build, 1)
    renderDetail(undefined)

    expect(screen.getByRole('heading', { level: 1, name: 'Kicksin Assassin' })).toBeInTheDocument()
    expect(screen.getByText('Assassin')).toBeInTheDocument()
    expect(screen.getByText('Softcore')).toBeInTheDocument()
    expect(screen.queryByText('Hardcore')).not.toBeInTheDocument()
    expect(screen.getByText('D2R · Reign of the Warlock')).toBeInTheDocument()
    expect(screen.getByText(build.summary)).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: 'Level 1' })).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('Level 1 of 75')
    expect(screen.getByText('Start in Act 1 Normal')).toBeInTheDocument()

    const aboutHeading = screen.getByRole('heading', { level: 2, name: 'About this build' })
    const about = aboutHeading.closest('details')
    if (!about) throw new Error('Missing About this build fold')
    expect(within(about).getByText(build.overview.why)).toBeInTheDocument()
    expect(within(about).getByText('Strengths')).toBeInTheDocument()
    expect(within(about).getByText('Good to know')).toBeInTheDocument()

    const actions = screen.getByRole('region', { name: 'Do this at level 1' })
    expect(within(actions).getAllByRole('listitem').map((item) => item.textContent)).toEqual(
      page.actions,
    )
    expect(
      within(actions).getByText(
        'Create the Assassin on Softcore and Normal, start Act 1 and clear the Den of Evil.',
      ),
    ).toBeInTheDocument()
    expect(within(actions).getByText('Equip the starting Katar and Buckler.')).toBeInTheDocument()
    expect(within(actions).queryByRole('note', { name: 'Respec callout' })).not.toBeInTheDocument()

    const charStats = statBox('Character stats')
    expect(within(charStats).getByText('Strength 20')).toBeInTheDocument()
    expect(within(charStats).getByText('Dexterity 20')).toBeInTheDocument()
    expect(within(charStats).getByText('Vitality 20')).toBeInTheDocument()
    expect(within(charStats).getByText('Energy 25')).toBeInTheDocument()

    const statsSection = sectionFor('Stats')
    expect(
      within(statsSection).getByRole('heading', { level: 3, name: 'Why these stats' }),
    ).toBeInTheDocument()
    expect(statsSection).toHaveTextContent('Strength only unlocks gear')
    expect(statsSection).toHaveTextContent('Base 25 Energy is enough')
    expect(statsSection).toHaveTextContent('Vitality gives 3 life per point')

    const gearSection = sectionFor('Gear at this level')
    expect(
      within(gearSection).getByText(
        'Requirement: Katar: 20 Str / 20 Dex; Buckler: 12 Str / level 0',
      ),
    ).toBeInTheDocument()
    expect(within(gearSection).getByText(/Weapon: Starting Katar and Buckler/)).toBeInTheDocument()
    expect(
      within(gearSection).getByRole('heading', { level: 3, name: 'Coming up' }),
    ).toBeInTheDocument()
    expect(within(gearSection).getByText('Level 3: Boots upgrade in a Heavy Boots')).toBeInTheDocument()
    expect(within(gearSection).getByText('Level 9: Bloodfist in a Heavy Gloves')).toBeInTheDocument()

    expect(screen.getByRole('heading', { level: 2, name: 'Notes' })).toBeInTheDocument()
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

    expect(screen.getByRole('heading', { level: 2, name: 'Sources for level 1' })).toBeInTheDocument()
    expect(
      screen.getAllByRole('link', {
        name: 'Maxroll Dragon Talon Assassin Endgame Build Guide for Season 16',
      }).length,
    ).toBeGreaterThan(0)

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

  it('renders the optional level 75 respec with 78 skill points, 375 stat points and 50/20/365/25 stats', () => {
    const build = requireKicksin()
    const page = resolveBuildLevel(build, 75)
    const onNavigate = renderDetail(75)

    expect(screen.getByRole('heading', { level: 1, name: 'Kicksin Assassin' })).toBeInTheDocument()
    expect(screen.getByText('Softcore')).toBeInTheDocument()
    expect(screen.queryByText('Hardcore')).not.toBeInTheDocument()
    expect(screen.getByText(`Level 75 of 75 · ${page.phase.title}`)).toBeInTheDocument()

    const callout = screen.getByRole('note', { name: 'Respec callout' })
    expect(callout).toHaveTextContent('Respec at level 75')
    expect(callout).toHaveTextContent(
      "Use Akara's free respec: 78 skill points and 375 stat points.",
    )
    expect(callout).toHaveTextContent('Optional at level 75')
    expect(callout).toHaveTextContent('trims Burst of Speed from 4 to 1 and moves those 3 points into Death Sentry')
    expect(callout).toHaveTextContent('78 points are 74 level-up points plus the 4 Normal quest points')
    expect(callout).toHaveTextContent('both end at 78 points')

    const actions = screen.getByRole('region', { name: 'Do this at level 75' })
    expect(within(actions).getAllByRole('listitem').map((item) => item.textContent)).toEqual(
      page.actions,
    )
    const respecAction = within(actions).getByText(
      /^Use the free Akara respec to reallocate 78 skill points:/,
    )
    for (const phrase of [
      'Dragon Talon 20',
      'Fade 20',
      'Venom 20',
      'Death Sentry 6',
      'Burst of Speed 1',
      'Cloak of Shadows 1',
      'Mind Blast 1',
      'Dragon Flight 1',
      'Claw Mastery 1',
      'Psychic Hammer 1',
      'Dragon Claw 1',
      'Dragon Tail 1',
      'Fire Blast 1',
      'Shock Web 1',
      'Charged Bolt Sentry 1',
      'Lightning Sentry 1',
    ]) {
      expect(respecAction, `level 75 respec lists ${phrase}`).toHaveTextContent(phrase)
    }
    expect(
      within(actions).getByText(
        'Use the free respec to reallocate 375 stat points: 345 points into Vitality and 30 into Strength.',
      ),
    ).toBeInTheDocument()
    expect(within(actions).getByText('Optional: Equip Hellfire Torch and Annihilus.')).toBeInTheDocument()
    expect(within(actions).queryByText(/^Complete Akara respec/)).not.toBeInTheDocument()

    expect(
      screen.getByText('78 skill points at the level 75 respec, 78 spent so far.'),
    ).toBeInTheDocument()
    const skillsSection = sectionFor('Skills')
    for (const line of [
      'Dragon Talon 20',
      'Fade 20',
      'Venom 20',
      'Death Sentry 6',
      'Burst of Speed 1',
      'Cloak of Shadows 1',
      'Mind Blast 1',
      'Dragon Flight 1',
      'Claw Mastery 1',
      'Psychic Hammer 1',
      'Dragon Claw 1',
      'Dragon Tail 1',
      'Fire Blast 1',
      'Shock Web 1',
      'Charged Bolt Sentry 1',
      'Lightning Sentry 1',
    ]) {
      expect(within(skillsSection).getByText(line), `level 75 total ${line}`).toBeInTheDocument()
    }

    expect(
      screen.getByText(
        'Respec stat plan: 375 points total (Strength 30, Vitality 345).',
      ),
    ).toBeInTheDocument()
    const statsSection = sectionFor('Stats')
    expect(
      within(statsSection).queryByRole('heading', { level: 3, name: 'Points spent this level' }),
    ).not.toBeInTheDocument()
    const spentSoFar = statBox('Points spent so far')
    expect(within(spentSoFar).getByText('Strength 30')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Dexterity 0')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Vitality 345')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Energy 0')).toBeInTheDocument()
    const charStats = statBox('Character stats')
    expect(within(charStats).getByText('Strength 50')).toBeInTheDocument()
    expect(within(charStats).getByText('Dexterity 20')).toBeInTheDocument()
    expect(within(charStats).getByText('Vitality 365')).toBeInTheDocument()
    expect(within(charStats).getByText('Energy 25')).toBeInTheDocument()
    expect(statsSection).toHaveTextContent('The optional level 75 respec only trims Burst of Speed into Death Sentry')
    expect(statsSection).toHaveTextContent('375 points are 370 level-up points plus 5 from Normal Lam Esen')
    expect(
      within(statsSection).getByRole('heading', { level: 3, name: 'Why these stats' }),
    ).toBeInTheDocument()

    const gearSection = sectionFor('Gear at this level')
    expect(
      within(gearSection).getByText(
        'Requirement: Charm: no Strength or Dexterity requirement; Hellfire Torch requires level 75 and Annihilus requires level 70',
      ),
    ).toBeInTheDocument()
    expect(
      within(gearSection).queryByRole('heading', { level: 3, name: 'Coming up' }),
    ).not.toBeInTheDocument()

    expect(screen.getByRole('heading', { level: 2, name: 'Notes' })).toBeInTheDocument()
    expectCollapsedGearGuideAfter(page.gearGuide.title, ['Shop', 'Farm', 'Quests', 'Notes'])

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
      buildId: 'kicksin-assassin-sc',
      level: 'endgame',
    })
  })

  it('renders the endgame page with skill plan, gear, mercenary, breakpoints, farming, notes and boundaries', () => {
    const build = requireKicksin()
    const page = resolveBuildEndgame(build)
    const onNavigate = renderDetail('endgame')

    expect(screen.getByRole('status')).toHaveTextContent('Endgame · Level 75+')
    expect(screen.getByRole('heading', { level: 1, name: 'Kicksin Assassin' })).toBeInTheDocument()
    expect(screen.getByText('Assassin')).toBeInTheDocument()
    expect(screen.getByText('Softcore')).toBeInTheDocument()
    expect(screen.queryByText('Hardcore')).not.toBeInTheDocument()
    expect(screen.getByText('D2R · Reign of the Warlock')).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: 'Endgame' })).toBeInTheDocument()
    expect(screen.getByText(page.endgame.summary)).toBeInTheDocument()

    const skillPlanSection = sectionFor('Skill plan')
    expect(within(skillPlanSection).getByText(page.endgame.skillPlan.currentAt75)).toBeInTheDocument()
    expect(within(skillPlanSection).getByText(page.endgame.skillPlan.finalTarget)).toBeInTheDocument()
    expect(within(skillPlanSection).getByText(page.endgame.skillPlan.remaining)).toBeInTheDocument()
    expect(
      within(skillPlanSection).getByText(page.endgame.skillPlan.differenceNote ?? ''),
    ).toBeInTheDocument()
    expect(skillPlanSection).toHaveTextContent('78 points spent')
    expect(skillPlanSection).toHaveTextContent('8 Nightmare and Hell quest skill points')
    expect(skillPlanSection).toHaveTextContent('4 per difficulty')
    expect(skillPlanSection).toHaveTextContent('10 more stat points')
    expect(skillPlanSection).toHaveTextContent('5 per difficulty')
    expect(skillPlanSection).toHaveTextContent('take it from 6 to 14')
    expect(skillPlanSection).toHaveTextContent('Maxroll Budget planner tab instead runs Venom 16 and Shadow Master 20')

    const statTargetsSection = sectionFor('Stat targets')
    for (const stat of ['Strength', 'Dexterity', 'Vitality', 'Energy']) {
      expect(
        within(statTargetsSection).getByRole('heading', { level: 3, name: stat }),
      ).toBeInTheDocument()
    }
    for (const target of page.endgame.statTargets) {
      expect(statTargetsSection).toHaveTextContent(`Target: ${target.target}`)
      expect(statTargetsSection).toHaveTextContent(target.note)
    }
    expect(statTargetsSection).toHaveTextContent('50 at level 75 with 30 allocated')
    expect(statTargetsSection).toHaveTextContent('345 points at level 75 for 365 total Vitality with base 20')
    expect(statTargetsSection).toHaveTextContent('Base 25; 0 points allocated.')

    const gearSection = sectionFor('Gear')
    for (const slotLabel of [
      'Weapon',
      'Shield or off-hand claw',
      'Helmet',
      'Body armor',
      'Gloves',
      'Belt',
      'Boots',
      'Amulet',
      'Rings',
      'Charms',
      'Weapon swap',
    ]) {
      expect(
        within(gearSection).getByRole('heading', { level: 3, name: slotLabel }),
        `gear slot ${slotLabel}`,
      ).toBeInTheDocument()
    }
    for (const requirement of [
      'Requirement: Flail: 41 Str / 35 Dex; Black requires level 35',
      'Requirement: Troll Nest: 106 Str / level 57; Sanctuary requires level 49',
      'Requirement: Berserker Axe: 138 Str / 59 Dex / level 64; Beast requires level 63',
      'Requirement: Greater Talons: 79 Str / 79 Dex / level 37; Mosaic requires level 53',
    ]) {
      expect(
        within(gearSection).getAllByText(requirement).length,
        `gear requirement ${requirement}`,
      ).toBeGreaterThan(0)
    }
    const mosaicLinks = within(gearSection).getAllByRole('link', { name: /^Mosaic / })
    expect(
      mosaicLinks.some((link) => link.getAttribute('href') === '#/d2r-rotw/runewords/mosaic'),
    ).toBe(true)
    expect(within(gearSection).queryByRole('link', { name: 'Black' })).not.toBeInTheDocument()
    expect(within(gearSection).queryByRole('link', { name: 'Beast' })).not.toBeInTheDocument()
    expect(within(gearSection).queryByRole('link', { name: 'Sanctuary' })).not.toBeInTheDocument()

    const mercenarySection = sectionFor('Mercenary')
    expect(mercenarySection).toHaveTextContent(page.endgame.mercenary.choice)
    expect(mercenarySection).toHaveTextContent('Enchant, up to +452% attack rating')
    expect(mercenarySection).toHaveTextContent('shift and 1 to 4')
    expect(mercenarySection).toHaveTextContent('Lidless Wall Grim Shield at 58 Strength and level 41')
    expect(mercenarySection).toHaveTextContent('Spirit Monarch at 156 Strength and level 54')
    expect(mercenarySection).toHaveTextContent("2021 guide uses an Act 2 mercenary with Infinity, Fortitude and Andariel's Visage")
    expect(mercenarySection).toHaveTextContent('newer Act 3 Enchant merc fixes attack rating')
    for (const slotLabel of ['Mercenary weapon', 'Mercenary armor', 'Mercenary helmet']) {
      expect(
        within(mercenarySection).getByRole('heading', { level: 3, name: slotLabel }),
      ).toBeInTheDocument()
    }
    expect(
      within(mercenarySection).getAllByText(
        'Requirement: 4-socket Bill base: 95 Str; Insight requires level 27',
      ).length,
    ).toBeGreaterThan(0)
    expect(
      within(mercenarySection).getAllByText(
        'Requirement: 4-socket Thresher base: 152 Str / 118 Dex; Infinity requires level 63',
      ).length,
    ).toBeGreaterThan(0)

    const breakpointsSection = sectionFor('Breakpoints')
    expect(breakpointsSection).toHaveTextContent('At least 42% FCR for Teleport and casts.')
    expect(breakpointsSection).toHaveTextContent('At least 48% FHR.')
    expect(breakpointsSection).toHaveTextContent(
      'At least 32% FBR when using a shield; Softcore has no block target.',
    )
    expect(breakpointsSection).toHaveTextContent('Floor(Dragon Talon level / 6) + 1 kicks per attack.')
    expect(breakpointsSection).toHaveTextContent('7 kicks at effective level 36 to 41 and 8 kicks at 42 to 47')
    expect(breakpointsSection).toHaveTextContent('Deadly Strike does not apply to kicks')
    expect(breakpointsSection).toHaveTextContent('Dragon Talon gives up to 685% attack rating')
    expect(breakpointsSection).toHaveTextContent('Maxroll recommends level 90 before Ubers')

    const farmingHeading = screen.getByRole('heading', { level: 2, name: 'Farming spots' })
    const notesHeading = screen.getByRole('heading', { level: 2, name: 'Notes' })
    expect(farmingHeading.closest('details')).not.toHaveAttribute('open')
    expect(notesHeading.closest('details')).not.toHaveAttribute('open')
    expect(
      farmingHeading.compareDocumentPosition(notesHeading) & Node.DOCUMENT_POSITION_FOLLOWING,
      'Farming spots comes before Notes',
    ).toBeTruthy()
    const farmingDetails = farmingHeading.closest('details')
    if (!farmingDetails) throw new Error('Missing farming spots details')
    expect(farmingDetails).toHaveTextContent('Uber Tristram and the Mini Ubers')
    expect(farmingDetails).toHaveTextContent('The Countess')
    expect(farmingDetails).toHaveTextContent('Baal and the Waves')
    const notesDetails = notesHeading.closest('details')
    if (!notesDetails) throw new Error('Missing endgame notes details')
    expect(notesDetails).toHaveTextContent('Mosaic is disabled on Ladder in Season 16')
    expect(notesDetails).toHaveTextContent('Venom 16 and Shadow Master 20')
    expect(notesDetails).toHaveTextContent('Maxroll calls this build hardcore viable')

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
    expect(
      within(gearGuideFold).getByRole('heading', {
        level: 3,
        name: page.gearGuide.priorities[0].name,
      }),
    ).toBeInTheDocument()

    expect(screen.getByRole('heading', { level: 2, name: 'How this plan works' })).toBeInTheDocument()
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
      buildId: 'kicksin-assassin-sc',
      level: 75,
    })
  })
})

describe('BuildDetail kicksin assassin navigation and fallbacks', () => {
  it('navigates between levels 1, 75 and endgame with buttons, picker, keyboard and back link', () => {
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
      buildId: 'kicksin-assassin-sc',
      level: 2,
    })
    onNavigate.mockClear()

    fireEvent.keyDown(window, { key: 'ArrowLeft' })
    expect(onNavigate).not.toHaveBeenCalled()
    fireEvent.keyDown(window, { key: 'ArrowRight' })
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'kicksin-assassin-sc',
      level: 2,
    })
    onNavigate.mockClear()

    const picker = screen.getByLabelText('Level') as HTMLSelectElement
    expect(picker.value).toBe('1')
    fireEvent.change(picker, { target: { value: '75' } })
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'kicksin-assassin-sc',
      level: 75,
    })
    onNavigate.mockClear()
    fireEvent.change(picker, { target: { value: 'endgame' } })
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'kicksin-assassin-sc',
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
      buildId: 'kicksin-assassin-sc',
      level: 75,
    })
  })

  it('renders in D2R as well as RotW and falls back for invalid levels, versions and unknown builds', () => {
    renderDetail(75, { version: 'd2r' })
    expect(screen.getByText('D2R')).toBeInTheDocument()
    const callout = screen.getByRole('note', { name: 'Respec callout' })
    expect(callout).toHaveTextContent('Respec at level 75')
    expect(callout).toHaveTextContent("Use Akara's free respec: 78 skill points and 375 stat points.")
    cleanup()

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
      screen.queryByRole('heading', { level: 1, name: 'Kicksin Assassin' }),
    ).not.toBeInTheDocument()
  })

  it('parses kicksin assassin routes and falls back for invalid levels and unknown ids', () => {
    expect(parseRoute('#/d2r/builds/kicksin-assassin-sc')).toEqual({
      kind: 'build',
      version: 'd2r',
      buildId: 'kicksin-assassin-sc',
    })
    expect(parseRoute('#/d2r-rotw/builds/kicksin-assassin-sc/75')).toEqual({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'kicksin-assassin-sc',
      level: 75,
    })
    expect(parseRoute('#/d2r-rotw/builds/kicksin-assassin-sc/endgame')).toEqual({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'kicksin-assassin-sc',
      level: 'endgame',
    })
    expect(parseRoute('#/d2r/builds/KICKSIN-ASSASSIN-SC/1')).toEqual({
      kind: 'build',
      version: 'd2r',
      buildId: 'kicksin-assassin-sc',
      level: 1,
    })
    for (const invalid of ['0', '76', 'abc', '2.5', '-1']) {
      expect(parseRoute(`#/d2r/builds/kicksin-assassin-sc/${invalid}`)).toEqual({
        kind: 'build',
        version: 'd2r',
        buildId: 'kicksin-assassin-sc',
      })
    }
    expect(parseRoute('#/d2r/builds/not-a-build')).toEqual({
      kind: 'builds',
      version: 'd2r',
    })
    expect(parseRoute('#/lod/builds/kicksin-assassin-sc')).toEqual({
      kind: 'builds',
      version: 'lod',
    })
  })
})
