import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { BuildDetail } from './BuildDetail'
import { findBuildById, resolveBuildEndgame, resolveBuildLevel } from '../data/builds'
import { parseRoute } from '../lib/route'
import type { VersionId } from '../lib/version'

function requireBladeAssassin() {
  const build = findBuildById('blade-assassin-sc')
  if (!build) throw new Error('Missing blade-assassin-sc build')
  return build
}

function renderDetail(
  level: number | 'endgame' | undefined,
  options?: { version?: VersionId; buildId?: string },
) {
  const onNavigate = vi.fn()
  const version = options?.version ?? 'd2r-rotw'
  const buildId = options?.buildId ?? 'blade-assassin-sc'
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

function statBox(title: string) {
  const box = screen
    .getByRole('heading', { level: 3, name: title })
    .closest<HTMLElement>('.build-stat-box')
  if (!box) throw new Error(`Missing ${title} box`)
  return box
}

function sectionFor(title: string) {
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

describe('BuildDetail blade assassin pages', () => {
  it('renders level 1 with Softcore identity, overview, actions, Assassin base stats and a collapsed gear guide', () => {
    const build = requireBladeAssassin()
    const page = resolveBuildLevel(build, 1)
    renderDetail(undefined)

    expect(screen.getByRole('heading', { level: 1, name: 'Blade Assassin' })).toBeInTheDocument()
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
    expect(within(actions).queryByRole('note', { name: 'Respec callout' })).not.toBeInTheDocument()

    const charStats = statBox('Character stats')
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
    expect(rationale).toHaveTextContent('Strength mostly unlocks gear')
    expect(rationale).toHaveTextContent('Base 25 Energy is enough')

    expect(screen.getByRole('heading', { level: 3, name: 'Coming up' })).toBeInTheDocument()
    expect(screen.getByText(/Level 2: Starting one-handed weapon in a Katar/)).toBeInTheDocument()
    expect(screen.getByText(/Level 4: 3-row belt in a Belt/)).toBeInTheDocument()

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
    expect(
      within(gearGuideFold).getByRole('heading', {
        level: 3,
        name: page.gearGuide.priorities[0].name,
      }),
    ).toBeInTheDocument()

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

  it('renders level 25 with the Lam Esen stat points, Strength milestone and gear guide after Farm, Quests and Notes', () => {
    const page = resolveBuildLevel(requireBladeAssassin(), 25)
    renderDetail(25)

    expect(screen.getByText(`Level 25 of 75 · ${page.phase.title}`)).toBeInTheDocument()
    expect(screen.getByText('Softcore')).toBeInTheDocument()
    expect(screen.queryByText('Hardcore')).not.toBeInTheDocument()

    const actions = screen.getByRole('region', { name: 'Do this at level 25' })
    expect(within(actions).getAllByRole('listitem').map((item) => item.textContent)).toEqual(
      page.actions,
    )
    expect(within(actions).getByText('Put 1 skill point into Blade Fury.')).toBeInTheDocument()
    expect(within(actions).getByText('Put 10 stat points into Vitality.')).toBeInTheDocument()
    expect(
      within(actions).getByText(
        'Make Strength in a 2-socket Barbed Club and use Blade Fury on bosses.',
      ),
    ).toBeInTheDocument()
    expect(within(actions).getByText(/^Complete Lam Esen's Tome in Act 3:/)).toBeInTheDocument()

    expect(screen.getByText('1 skill point this level, 28 spent so far.')).toBeInTheDocument()
    const skillsSection = sectionFor('Skills')
    expect(within(skillsSection).getByText('Blade Sentinel 20')).toBeInTheDocument()
    expect(within(skillsSection).getByText('Blade Fury 4')).toBeInTheDocument()
    expect(within(skillsSection).getByText('Claw Mastery 1')).toBeInTheDocument()
    expect(within(skillsSection).getByText('Fire Blast 1')).toBeInTheDocument()
    expect(within(skillsSection).getByText('Wake of Fire 1')).toBeInTheDocument()

    const thisLevel = statBox('Points spent this level')
    expect(within(thisLevel).getByText('Vitality +10')).toBeInTheDocument()
    const spentSoFar = statBox('Points spent so far')
    expect(within(spentSoFar).getByText('Strength 45')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Dexterity 20')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Vitality 60')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Energy 0')).toBeInTheDocument()
    const charStats = statBox('Character stats')
    expect(within(charStats).getByText('Strength 65')).toBeInTheDocument()
    expect(within(charStats).getByText('Dexterity 40')).toBeInTheDocument()
    expect(within(charStats).getByText('Vitality 80')).toBeInTheDocument()
    expect(within(charStats).getByText('Energy 25')).toBeInTheDocument()

    const gearSection = sectionFor('Gear at this level')
    expect(
      within(gearSection).getByText(
        'Requirement: Barbed Club base: 30 Str / level 20; Strength requires level 25',
      ),
    ).toBeInTheDocument()
    expect(
      within(gearSection).getByText(
        'At level 25 your planned stats are 65 Strength and 40 Dexterity, which meets 30 Strength.',
      ),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { level: 3, name: /^Lam Esen's Tome/ }),
    ).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 3, name: 'Act 2 mercenary' })).toBeInTheDocument()

    const farmHeading = screen.getByRole('heading', { level: 2, name: 'Farm' })
    const questsHeading = screen.getByRole('heading', { level: 2, name: 'Quests' })
    const notesHeading = screen.getByRole('heading', { level: 2, name: 'Notes' })
    const gearGuideHeading = screen.getByRole('heading', {
      level: 2,
      name: page.gearGuide.title,
    })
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

  it('renders the optional level 75 respec callout with 78 skill points and 375 stat points', () => {
    const build = requireBladeAssassin()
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
    expect(callout).toHaveTextContent('No respec is needed to level with blades')
    expect(callout).toHaveTextContent('78 points are 74 level-up points plus the 4 Normal quest points')
    expect(callout).toHaveTextContent(
      'extra Burst of Speed, Weapon Block or Dexterity points',
    )

    const actions = screen.getByRole('region', { name: 'Do this at level 75' })
    expect(within(actions).getAllByRole('listitem').map((item) => item.textContent)).toEqual(
      page.actions,
    )
    const respecAction = within(actions).getByText(
      /^Use the free Akara respec to reallocate 78 skill points:/,
    )
    for (const phrase of [
      'Claw Mastery 1',
      'Burst of Speed 1',
      'Blade Sentinel 20',
      'Blade Fury 20',
      'Blade Shield 20',
      'Fire Blast 3',
      'Wake of Fire 1',
      'Shock Web 1',
      'Charged Bolt Sentry 1',
      'Lightning Sentry 1',
      'Death Sentry 6',
      'Psychic Hammer 1',
      'Cloak of Shadows 1',
      'Fade 1',
    ]) {
      expect(respecAction, `respec action lists ${phrase}`).toHaveTextContent(phrase)
    }
    expect(
      within(actions).getByText(
        'Use the free respec to reallocate 375 stat points: 254 points into Vitality and 82 into Strength and 39 into Dexterity.',
      ),
    ).toBeInTheDocument()
    expect(within(actions).queryByText(/^Complete Akara respec/)).not.toBeInTheDocument()

    expect(
      screen.getByText('78 skill points at the level 75 respec, 78 spent so far.'),
    ).toBeInTheDocument()
    const skillsSection = sectionFor('Skills')
    for (const line of [
      'Claw Mastery 1',
      'Burst of Speed 1',
      'Blade Sentinel 20',
      'Blade Fury 20',
      'Blade Shield 20',
      'Fire Blast 3',
      'Wake of Fire 1',
      'Shock Web 1',
      'Charged Bolt Sentry 1',
      'Lightning Sentry 1',
      'Death Sentry 6',
      'Psychic Hammer 1',
      'Cloak of Shadows 1',
      'Fade 1',
    ]) {
      expect(within(skillsSection).getByText(line), `level 75 total ${line}`).toBeInTheDocument()
    }

    expect(
      screen.getByText('Respec stat plan: 375 points total (Strength 82, Dexterity 39, Vitality 254).'),
    ).toBeInTheDocument()
    const statsSection = sectionFor('Stats')
    expect(
      within(statsSection).queryByRole('heading', { level: 3, name: 'Points spent this level' }),
    ).not.toBeInTheDocument()
    const spentSoFar = within(statsSection)
      .getByRole('heading', { level: 3, name: 'Points spent so far' })
      .closest<HTMLElement>('.build-stat-box')
    if (!spentSoFar) throw new Error('Missing Points spent so far box at level 75')
    expect(within(spentSoFar).getByText('Strength 82')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Dexterity 39')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Vitality 254')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Energy 0')).toBeInTheDocument()
    const charStats = within(statsSection)
      .getByRole('heading', { level: 3, name: 'Character stats' })
      .closest<HTMLElement>('.build-stat-box')
    if (!charStats) throw new Error('Missing Character stats box at level 75')
    expect(within(charStats).getByText('Strength 102')).toBeInTheDocument()
    expect(within(charStats).getByText('Dexterity 59')).toBeInTheDocument()
    expect(within(charStats).getByText('Vitality 274')).toBeInTheDocument()
    expect(within(charStats).getByText('Energy 25')).toBeInTheDocument()
    expect(statsSection).toHaveTextContent('No respec is needed for the blade route')
    expect(
      within(statsSection).getByRole('heading', { level: 3, name: 'Why these stats' }),
    ).toBeInTheDocument()
    expect(within(statsSection).getByText(/Strength mostly unlocks gear/)).toBeInTheDocument()

    const notesHeading = screen.getByRole('heading', { level: 2, name: 'Notes' })
    const gearGuideHeading = screen.getByRole('heading', {
      level: 2,
      name: page.gearGuide.title,
    })
    expect(
      notesHeading.compareDocumentPosition(gearGuideHeading) & Node.DOCUMENT_POSITION_FOLLOWING,
      'gear guide comes after Notes',
    ).toBeTruthy()
    const gearGuideFold = gearGuideHeading.closest('details')
    if (!gearGuideFold) throw new Error('Missing level 75 gear guide fold')
    expect(gearGuideFold).not.toHaveAttribute('open')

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
      buildId: 'blade-assassin-sc',
      level: 'endgame',
    })
  })

  it('renders the blade assassin endgame page with collapsed gear guide after Notes and boundary navigation', () => {
    const build = requireBladeAssassin()
    const page = resolveBuildEndgame(build)
    const onNavigate = renderDetail('endgame')

    expect(screen.getByRole('status')).toHaveTextContent('Endgame · Level 75+')
    expect(screen.getByRole('heading', { level: 1, name: 'Blade Assassin' })).toBeInTheDocument()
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
    expect(skillPlanSection).toHaveTextContent('10 Nightmare and Hell Lam Esen stat points')
    expect(skillPlanSection).toHaveTextContent('5 per difficulty')
    expect(skillPlanSection).toHaveTextContent('110 points')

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

    const gearSection = sectionFor('Gear')
    for (const slotName of [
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
        within(gearSection).getByRole('heading', { level: 3, name: slotName }),
        `gear slot ${slotName}`,
      ).toBeInTheDocument()
    }
    expect(
      within(gearSection).getAllByText(
        'Requirement: Scissors Suwayyah: 118 Str / 118 Dex / level 64; Plague requires level 67',
      ).length,
    ).toBeGreaterThan(0)
    expect(
      within(gearSection).getAllByText(
        'Requirement: Monarch: 156 Str / level 54; Spirit requires level 25',
      ).length,
    ).toBe(2)
    expect(
      within(gearSection).getAllByText(/^Requirement: .*requires level/).length,
    ).toBeGreaterThan(0)

    const mercenarySection = sectionFor('Mercenary')
    expect(mercenarySection).toHaveTextContent(page.endgame.mercenary.choice)
    expect(mercenarySection).toHaveTextContent(
      'Act 2 Desert Mercenary with Might aura; Blessed Aim is fine if hit chance is the problem.',
    )
    expect(mercenarySection).toHaveTextContent('Hire from Greiz in Act 2')
    expect(mercenarySection).toHaveTextContent('The Reaper\'s Toll adds 33% Decrepify on striking')
    expect(mercenarySection).toHaveTextContent(
      'Starter planner uses an Act 2 Offensive mercenary with Insight Partizan, Treachery Tigulated Mail and Bulwark Winged Helm',
    )
    expect(
      within(mercenarySection).getByRole('heading', { level: 3, name: 'Mercenary weapon' }),
    ).toBeInTheDocument()
    expect(
      within(mercenarySection).getByRole('heading', { level: 3, name: 'Mercenary armor' }),
    ).toBeInTheDocument()
    expect(
      within(mercenarySection).getByRole('heading', { level: 3, name: 'Mercenary helmet' }),
    ).toBeInTheDocument()
    expect(
      within(mercenarySection).getAllByText(
        'Requirement: Thresher: 152 Str / 118 Dex / level 75',
      ).length,
    ).toBeGreaterThan(0)
    expect(
      within(mercenarySection).getAllByText(
        'Requirement: 3-socket helm: Base varies for 3 sockets: Mask 23, Crown 55, Great Helm 63, Winged Helm 115 Str; Bulwark requires level 35',
      ).length,
    ).toBeGreaterThan(0)

    const breakpointsSection = sectionFor('Breakpoints')
    expect(breakpointsSection).toHaveTextContent(
      'Burst of Speed supplies IAS on -20 or -30 weapon speed bases.',
    )
    expect(breakpointsSection).toHaveTextContent(
      'Blade Fury is a fixed 5 frames per attack with a wind-up even when frozen',
    )
    expect(breakpointsSection).toHaveTextContent('At least 48% Faster Hit Recovery.')
    expect(breakpointsSection).toHaveTextContent(
      'No FCR breakpoint for blade skills; FCR only speeds up Teleport, Cloak of Shadows and Mind Blast.',
    )
    expect(breakpointsSection).toHaveTextContent(
      'No Softcore block target; dual claws get Weapon Block instead.',
    )
    expect(breakpointsSection).toHaveTextContent(
      'Never cast Blade Shield with an ethereal weapon.',
    )
    expect(breakpointsSection).toHaveTextContent(
      'Shoots every 31 frames; 5 base shots plus 1 per 3 Fire Blast points up to 11 shots.',
    )
    expect(breakpointsSection).toHaveTextContent(
      'Corpse explosion deals 40 to 80% of monster base life split fire and physical, cannot be blocked and does not scale with player count.',
    )

    const farmingHeading = screen.getByRole('heading', { level: 2, name: 'Farming spots' })
    const notesHeading = screen.getByRole('heading', { level: 2, name: 'Notes' })
    expect(farmingHeading.closest('details')).not.toHaveAttribute('open')
    expect(notesHeading.closest('details')).not.toHaveAttribute('open')
    expect(
      farmingHeading.compareDocumentPosition(notesHeading) & Node.DOCUMENT_POSITION_FOLLOWING,
      'Farming spots comes before Notes',
    ).toBeTruthy()

    const gearGuideHeading = screen.getByRole('heading', {
      level: 2,
      name: page.gearGuide.title,
    })
    const gearGuideFold = gearGuideHeading.closest('details')
    if (!gearGuideFold) throw new Error('Missing endgame gear guide fold')
    expect(gearGuideFold).toHaveClass('build-gear-guide')
    expect(gearGuideFold).not.toHaveAttribute('open')
    expect((gearGuideFold as HTMLDetailsElement).open).toBe(false)
    expect(
      notesHeading.compareDocumentPosition(gearGuideHeading) & Node.DOCUMENT_POSITION_FOLLOWING,
      'endgame gear guide comes after Notes',
    ).toBeTruthy()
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
    expect(within(top).getByRole('button', { name: 'Previous level' })).toBeEnabled()
    expect(within(top).getByRole('button', { name: 'Next level' })).toBeDisabled()
    expect(within(bottom).getByRole('button', { name: 'Next level' })).toBeDisabled()
    const bottomPrevious = within(bottom).getByRole('button', { name: 'Previous: Level 75' })
    expect(bottomPrevious).toBeEnabled()
    fireEvent.click(bottomPrevious)
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'blade-assassin-sc',
      level: 75,
    })
  })
})

describe('BuildDetail blade assassin navigation and fallbacks', () => {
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
      buildId: 'blade-assassin-sc',
      level: 2,
    })

    onNavigate.mockClear()
    fireEvent.keyDown(window, { key: 'ArrowLeft' })
    expect(onNavigate).not.toHaveBeenCalled()
    fireEvent.keyDown(window, { key: 'ArrowRight' })
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'blade-assassin-sc',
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
      buildId: 'blade-assassin-sc',
      level: 75,
    })
  })

  it('jumps to chosen blade assassin levels and endgame from the picker', () => {
    const onNavigate = renderDetail(1)
    const picker = screen.getByLabelText('Level') as HTMLSelectElement
    expect(picker.value).toBe('1')

    fireEvent.change(picker, { target: { value: '25' } })
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'blade-assassin-sc',
      level: 25,
    })
    onNavigate.mockClear()
    fireEvent.change(picker, { target: { value: '75' } })
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'blade-assassin-sc',
      level: 75,
    })
    onNavigate.mockClear()
    fireEvent.change(picker, { target: { value: 'endgame' } })
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'blade-assassin-sc',
      level: 'endgame',
    })
  })

  it('renders in D2R as well as RotW', () => {
    renderDetail(75, { version: 'd2r' })
    expect(screen.getByText('D2R')).toBeInTheDocument()
    expect(screen.getByRole('note', { name: 'Respec callout' })).toHaveTextContent(
      'Respec at level 75',
    )
    expect(screen.getByRole('note', { name: 'Respec callout' })).toHaveTextContent(
      "Use Akara's free respec: 78 skill points and 375 stat points.",
    )
  })

  it('falls back to level 1 for invalid levels and shows unavailable or unknown build notices', () => {
    renderDetail(999)
    expect(screen.getByRole('heading', { level: 2, name: 'Level 1' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { level: 2, name: 'Level 75' })).not.toBeInTheDocument()
    cleanup()

    const lodNavigate = renderDetail(25, { version: 'lod' })
    expect(screen.getByText('This build is not available in LoD.')).toBeInTheDocument()
    const back = screen.getByRole('link', { name: 'Back to builds' })
    expect(back).toHaveAttribute('href', '#/lod/builds')
    fireEvent.click(back)
    expect(lodNavigate).toHaveBeenCalledWith({ kind: 'builds', version: 'lod' })

    cleanup()
    renderDetail(undefined, { buildId: 'not-a-build' })
    expect(screen.getByText('That build is not in this guide.')).toBeInTheDocument()
    expect(
      screen.queryByRole('heading', { level: 1, name: 'Blade Assassin' }),
    ).not.toBeInTheDocument()
  })

  it('parses blade assassin routes and falls back for invalid levels and unknown ids', () => {
    expect(parseRoute('#/d2r/builds/blade-assassin-sc')).toEqual({
      kind: 'build',
      version: 'd2r',
      buildId: 'blade-assassin-sc',
    })
    expect(parseRoute('#/d2r-rotw/builds/blade-assassin-sc/25')).toEqual({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'blade-assassin-sc',
      level: 25,
    })
    expect(parseRoute('#/d2r-rotw/builds/blade-assassin-sc/75')).toEqual({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'blade-assassin-sc',
      level: 75,
    })
    expect(parseRoute('#/d2r-rotw/builds/blade-assassin-sc/endgame')).toEqual({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'blade-assassin-sc',
      level: 'endgame',
    })
    expect(parseRoute('#/d2r/builds/BLADE-ASSASSIN-SC/38')).toEqual({
      kind: 'build',
      version: 'd2r',
      buildId: 'blade-assassin-sc',
      level: 38,
    })
    for (const invalid of ['0', '76', 'abc', '2.5', '-1']) {
      expect(parseRoute(`#/d2r/builds/blade-assassin-sc/${invalid}`)).toEqual({
        kind: 'build',
        version: 'd2r',
        buildId: 'blade-assassin-sc',
      })
    }
    expect(parseRoute('#/d2r/builds/not-a-build')).toEqual({
      kind: 'builds',
      version: 'd2r',
    })
    expect(parseRoute('#/lod/builds/blade-assassin-sc')).toEqual({
      kind: 'builds',
      version: 'lod',
    })
  })
})
