import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { BuildDetail } from './BuildDetail'
import { findBuildById, resolveBuildEndgame, resolveBuildLevel } from '../data/builds'
import { parseRoute } from '../lib/route'
import type { VersionId } from '../lib/version'

function requireMeteorb() {
  const build = findBuildById('meteorb-sorceress-sc')
  if (!build) throw new Error('Missing meteorb-sorceress-sc build')
  return build
}

function renderDetail(
  level: number | 'endgame' | undefined,
  options?: { version?: VersionId; buildId?: string },
) {
  const onNavigate = vi.fn()
  const version = options?.version ?? 'd2r-rotw'
  const buildId = options?.buildId ?? 'meteorb-sorceress-sc'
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

function sectionByHeading(name: string): HTMLElement {
  const heading = screen.getByRole('heading', { level: 2, name })
  const section = heading.closest('section')
  if (!section) throw new Error(`Missing ${name} section`)
  return section
}

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

describe('BuildDetail meteorb sorceress pages', () => {
  it('renders level 1 with Softcore identity, first actions, Sorceress base stats and a collapsed gear guide', () => {
    const build = requireMeteorb()
    const page = resolveBuildLevel(build, 1)
    renderDetail(undefined)

    expect(
      screen.getByRole('heading', { level: 1, name: 'Meteorb Sorceress' }),
    ).toBeInTheDocument()
    expect(screen.getByText('Sorceress')).toBeInTheDocument()
    expect(screen.getByText('Softcore')).toBeInTheDocument()
    expect(screen.getByText('D2R · Reign of the Warlock')).toBeInTheDocument()
    expect(screen.getByText(build.summary)).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: 'Level 1' })).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('Level 1 of 75')
    expect(screen.getByText('Fire Bolt and the Den of Evil')).toBeInTheDocument()

    const actions = screen.getByRole('region', { name: 'Do this at level 1' })
    expect(
      within(actions).getByText(
        'Create the Sorceress on Softcore and Normal, start Act 1 and clear the Den of Evil.',
      ),
    ).toBeInTheDocument()
    expect(
      within(actions).getByText('Buy a fire-skill staff or orb from Akara and equip it.'),
    ).toBeInTheDocument()
    expect(within(actions).getAllByRole('listitem').map((item) => item.textContent)).toEqual(
      page.actions,
    )

    const spentThisLevel = statBox('Points spent this level')
    expect(within(spentThisLevel).getByText('No points to spend at level 1.')).toBeInTheDocument()
    const spentSoFar = statBox('Points spent so far')
    expect(within(spentSoFar).getByText('Strength 0')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Dexterity 0')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Vitality 0')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Energy 0')).toBeInTheDocument()
    const charStats = statBox('Character stats')
    expect(within(charStats).getByText('Strength 10')).toBeInTheDocument()
    expect(within(charStats).getByText('Dexterity 25')).toBeInTheDocument()
    expect(within(charStats).getByText('Vitality 10')).toBeInTheDocument()
    expect(within(charStats).getByText('Energy 35')).toBeInTheDocument()

    const statsSection = sectionByHeading('Stats')
    expect(
      within(statsSection).getByRole('heading', { level: 3, name: 'Why these stats' }),
    ).toBeInTheDocument()
    expect(statsSection).toHaveTextContent('Strength only unlocks gear')
    expect(statsSection).toHaveTextContent('Softcore spends 0 points and keeps base 25')
    expect(statsSection).toHaveTextContent('Vitality gives 2 life per point')

    expect(
      screen.getByText(
        'Level 3: 2-socket white helm with Ral or Tir (Gemmed Cap) in a 2-socket Cap',
      ),
    ).toBeInTheDocument()
    expect(screen.getByText("Level 5: Hsarus' Iron Heel in a Chain Boots")).toBeInTheDocument()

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

  it('renders the level 25 Normal Lam Esen stat points and quest reminder', () => {
    const page = resolveBuildLevel(requireMeteorb(), 25)
    renderDetail(25)

    expect(screen.getByText(`Level 25 of 75 · ${page.phase.title}`)).toBeInTheDocument()
    const actions = screen.getByRole('region', { name: 'Do this at level 25' })
    expect(within(actions).getAllByRole('listitem').map((item) => item.textContent)).toEqual(
      page.actions,
    )
    expect(within(actions).getByText('Put 10 stat points into Vitality.')).toBeInTheDocument()

    const spentThisLevel = statBox('Points spent this level')
    expect(within(spentThisLevel).getByText('Vitality +10')).toBeInTheDocument()
    const spentSoFar = statBox('Points spent so far')
    expect(within(spentSoFar).getByText('Strength 37')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Vitality 88')).toBeInTheDocument()
    const charStats = statBox('Character stats')
    expect(within(charStats).getByText('Strength 47')).toBeInTheDocument()
    expect(within(charStats).getByText('Dexterity 25')).toBeInTheDocument()
    expect(within(charStats).getByText('Vitality 98')).toBeInTheDocument()
    expect(within(charStats).getByText('Energy 35')).toBeInTheDocument()

    const questsSection = sectionByHeading('Quests')
    expect(
      within(questsSection).getByRole('heading', { level: 3, name: /Lam Esen's Tome/ }),
    ).toBeInTheDocument()
    expect(questsSection).toHaveTextContent('Reward: +5 attribute points.')
    expect(questsSection).toHaveTextContent(/put them into Vitality/i)
    expect(
      within(questsSection).getByRole('heading', {
        level: 3,
        name: 'Rescue on Mount Arreat (Act 5 Quest 2)',
      }),
    ).toBeInTheDocument()
  })

  it('renders the level 30 respec callout with 33 skill points, 150 stat points and prerequisites', () => {
    const page = resolveBuildLevel(requireMeteorb(), 30)
    renderDetail(30)

    expect(screen.getByText(`Level 30 of 75 · ${page.phase.title}`)).toBeInTheDocument()
    const callout = screen.getByRole('note', { name: 'Respec callout' })
    expect(callout).toHaveTextContent('Respec at level 30')
    expect(callout).toHaveTextContent(
      "Use Akara's free respec: 33 skill points and 150 stat points.",
    )
    expect(callout).toHaveTextContent('29 level-up points')
    expect(callout).toHaveTextContent('four Normal quest points')
    expect(callout).toHaveTextContent(
      'Ice Bolt, Ice Blast, Glacial Spike, Blizzard and Frost Nova prerequisites',
    )
    expect(callout).toHaveTextContent('Telekinesis chain')
    expect(callout).toHaveTextContent('Frozen Orb is already 20 when Nightmare starts')

    const actions = screen.getByRole('region', { name: 'Do this at level 30' })
    expect(within(actions).getAllByRole('listitem').map((item) => item.textContent)).toEqual(
      page.actions,
    )
    const respecAction = within(actions).getByText(
      /^Use the free Akara respec to reallocate 33 skill points:/,
    )
    expect(respecAction).toHaveTextContent('Warmth 1')
    expect(respecAction).toHaveTextContent('Static Field 1')
    expect(respecAction).toHaveTextContent('Telekinesis 1')
    expect(respecAction).toHaveTextContent('Teleport 1')
    expect(respecAction).toHaveTextContent('Frozen Armor 1')
    expect(respecAction).toHaveTextContent('Cold Mastery 1')
    expect(respecAction).toHaveTextContent('Ice Bolt 3')
    expect(respecAction).toHaveTextContent('Ice Blast 1')
    expect(respecAction).toHaveTextContent('Glacial Spike 1')
    expect(respecAction).toHaveTextContent('Blizzard 1')
    expect(respecAction).toHaveTextContent('Frost Nova 1')
    expect(respecAction).toHaveTextContent('Frozen Orb 20')
    expect(
      within(actions).getByText(
        'Use the free respec to reallocate 150 stat points: 113 points into Vitality and 37 into Strength.',
      ),
    ).toBeInTheDocument()
    expect(within(actions).getByText('Equip Telling of Beads.')).toBeInTheDocument()
    expect(within(actions).queryByText(/^Complete Akara respec/)).not.toBeInTheDocument()

    const skillsSection = sectionByHeading('Skills')
    expect(
      within(skillsSection).getByText('33 skill points at the level 30 respec, 33 spent so far.'),
    ).toBeInTheDocument()
    for (const skillLine of [
      'Warmth 1',
      'Static Field 1',
      'Telekinesis 1',
      'Teleport 1',
      'Frozen Armor 1',
      'Cold Mastery 1',
      'Ice Bolt 3',
      'Ice Blast 1',
      'Glacial Spike 1',
      'Blizzard 1',
      'Frost Nova 1',
      'Frozen Orb 20',
    ]) {
      expect(within(skillsSection).getByText(skillLine), `skill total ${skillLine}`).toBeInTheDocument()
    }

    expect(
      screen.getByText('Respec stat plan: 150 points total (Strength 37, Vitality 113).'),
    ).toBeInTheDocument()
    const statsSection = sectionByHeading('Stats')
    expect(
      within(statsSection).queryByRole('heading', { level: 3, name: 'Points spent this level' }),
    ).not.toBeInTheDocument()
    const spentSoFar = statBox('Points spent so far')
    expect(within(spentSoFar).getByText('Strength 37')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Dexterity 0')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Vitality 113')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Energy 0')).toBeInTheDocument()
    const charStats = statBox('Character stats')
    expect(within(charStats).getByText('Strength 47')).toBeInTheDocument()
    expect(within(charStats).getByText('Dexterity 25')).toBeInTheDocument()
    expect(within(charStats).getByText('Vitality 123')).toBeInTheDocument()
    expect(within(charStats).getByText('Energy 35')).toBeInTheDocument()
    expect(
      within(statsSection).getByText(/The level 30 respec gives 150 stat points to reallocate/),
    ).toBeInTheDocument()
    expect(
      within(statsSection).getByText(/all remaining 113 points into Vitality/),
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
        `level 30 gear guide comes after ${sectionName}`,
      ).toBeTruthy()
    }
  })

  it('renders level 75 with 78 skill points, final character stats and Endgame navigation', () => {
    const page = resolveBuildLevel(requireMeteorb(), 75)
    const onNavigate = renderDetail(75)

    expect(screen.getByText(`Level 75 of 75 · ${page.phase.title}`)).toBeInTheDocument()
    const actions = screen.getByRole('region', { name: 'Do this at level 75' })
    expect(within(actions).getAllByRole('listitem').map((item) => item.textContent)).toEqual(
      page.actions,
    )
    expect(within(actions).getByText('Put 1 skill point into Fire Mastery.')).toBeInTheDocument()
    expect(within(actions).getByText('Put all 5 stat points into Vitality.')).toBeInTheDocument()
    expect(
      within(actions).getByText("Equip Ormus' Robes in a Dusk Shroud."),
    ).toBeInTheDocument()
    expect(within(actions).getByText('Equip Hellfire Torch in a Charm.')).toBeInTheDocument()

    const skillsSection = sectionByHeading('Skills')
    expect(
      within(skillsSection).getByText('1 skill point this level, 78 spent so far.'),
    ).toBeInTheDocument()
    for (const skillLine of [
      'Frozen Orb 20',
      'Ice Bolt 20',
      'Meteor 20',
      'Fire Mastery 3',
      'Fire Ball 1',
      'Warmth 1',
      'Static Field 1',
      'Telekinesis 1',
      'Teleport 1',
      'Frozen Armor 1',
      'Cold Mastery 1',
      'Ice Blast 1',
      'Glacial Spike 1',
      'Blizzard 1',
      'Frost Nova 1',
      'Fire Bolt 1',
      'Inferno 1',
      'Blaze 1',
      'Fire Wall 1',
    ]) {
      expect(within(skillsSection).getByText(skillLine), `skill total ${skillLine}`).toBeInTheDocument()
    }

    const statsSection = sectionByHeading('Stats')
    const spentThisLevel = statBox('Points spent this level')
    expect(within(spentThisLevel).getByText('Vitality +5')).toBeInTheDocument()
    expect(within(spentThisLevel).queryByText(/Strength \+/)).not.toBeInTheDocument()
    const spentSoFar = statBox('Points spent so far')
    expect(within(spentSoFar).getByText('Strength 146')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Dexterity 0')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Vitality 229')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Energy 0')).toBeInTheDocument()
    const charStats = statBox('Character stats')
    expect(within(charStats).getByText('Strength 156')).toBeInTheDocument()
    expect(within(charStats).getByText('Dexterity 25')).toBeInTheDocument()
    expect(within(charStats).getByText('Vitality 239')).toBeInTheDocument()
    expect(within(charStats).getByText('Energy 35')).toBeInTheDocument()
    expect(
      within(statsSection).getByRole('heading', { level: 3, name: 'Why these stats' }),
    ).toBeInTheDocument()
    expect(
      within(statsSection).queryByText(/The level 30 respec gives 150 stat points/),
    ).not.toBeInTheDocument()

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
    expect(
      screen.getByRole('heading', { level: 2, name: 'Sources for level 75' }),
    ).toBeInTheDocument()

    const { top, bottom } = navigationBars()
    expect(within(top).getByRole('button', { name: 'Previous level' })).toBeEnabled()
    expect(within(top).getByRole('button', { name: 'Next level' })).toBeEnabled()
    const bottomNext = within(bottom).getByRole('button', { name: 'Next: Endgame' })
    expect(bottomNext).toBeEnabled()
    fireEvent.click(bottomNext)
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'meteorb-sorceress-sc',
      level: 'endgame',
    })
  })

  it('renders the endgame page with skill plan, gear requirements, breakpoints, collapsed gear guide after Notes and boundary navigation', () => {
    const build = requireMeteorb()
    const page = resolveBuildEndgame(build)
    const onNavigate = renderDetail('endgame')

    expect(screen.getByRole('status')).toHaveTextContent('Endgame · Level 75+')
    expect(
      screen.getByRole('heading', { level: 1, name: 'Meteorb Sorceress' }),
    ).toBeInTheDocument()
    expect(screen.getByText('Sorceress')).toBeInTheDocument()
    expect(screen.getByText('Softcore')).toBeInTheDocument()
    expect(screen.getByText('D2R · Reign of the Warlock')).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: 'Endgame' })).toBeInTheDocument()
    expect(screen.getByText(page.endgame.summary)).toBeInTheDocument()

    const skillPlanSection = sectionByHeading('Skill plan')
    expect(
      within(skillPlanSection).getByText(page.endgame.skillPlan.currentAt75),
    ).toBeInTheDocument()
    expect(
      within(skillPlanSection).getByText(page.endgame.skillPlan.finalTarget),
    ).toBeInTheDocument()
    expect(
      within(skillPlanSection).getByText(page.endgame.skillPlan.remaining),
    ).toBeInTheDocument()
    if (page.endgame.skillPlan.differenceNote) {
      expect(
        within(skillPlanSection).getByText(page.endgame.skillPlan.differenceNote),
      ).toBeInTheDocument()
    }
    expect(skillPlanSection).toHaveTextContent('78 points spent')
    expect(skillPlanSection).toHaveTextContent('8 Nightmare and Hell quest skill points')
    expect(skillPlanSection).toHaveTextContent(
      "Nightmare and Hell Lam Esen's Tome adds 10 more stat points",
    )
    expect(skillPlanSection).toHaveTextContent('11 Fire Mastery')
    expect(skillPlanSection).toHaveTextContent('114 points')
    expect(skillPlanSection).toHaveTextContent('110 point cap')

    const statTargetsSection = sectionByHeading('Stat targets')
    for (const stat of ['Strength', 'Dexterity', 'Vitality', 'Energy']) {
      expect(
        within(statTargetsSection).getByRole('heading', { level: 3, name: stat }),
      ).toBeInTheDocument()
    }
    expect(statTargetsSection).toHaveTextContent('156 for a Spirit Monarch')
    expect(statTargetsSection).toHaveTextContent('239 total with 229 points spent at level 75.')
    expect(statTargetsSection).toHaveTextContent('Base 35 with 0 points spent.')
    expect(statTargetsSection).toHaveTextContent('Base 25 with 0 points spent')
    expect(statTargetsSection).toHaveTextContent('146 points for 156 total')

    const gearSection = sectionByHeading('Gear')
    for (const label of [
      'Weapon',
      'Shield',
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
        within(gearSection).getByRole('heading', { level: 3, name: label }),
        `gear slot ${label}`,
      ).toBeInTheDocument()
    }
    expect(
      within(gearSection).getAllByText(
        'Requirement: Crystal Sword base: 43 Str / level 0; Spirit requires level 25',
      ).length,
    ).toBeGreaterThan(0)
    expect(
      within(gearSection).getAllByText(
        'Requirement: Monarch base: 156 Str / level 54; Spirit requires level 25',
      ).length,
    ).toBeGreaterThan(0)
    expect(
      within(gearSection).getAllByText(/Requirement: .*156 Str/).length,
    ).toBeGreaterThan(0)
    const spiritLinks = within(gearSection).getAllByRole('link', { name: 'Spirit' })
    expect(
      spiritLinks.some((link) => link.getAttribute('href') === '#/d2r-rotw/runewords/spirit'),
    ).toBe(true)
    const hotoLinks = within(gearSection).getAllByRole('link', { name: 'Heart of the Oak' })
    expect(
      hotoLinks.some(
        (link) => link.getAttribute('href') === '#/d2r-rotw/runewords/heart-of-the-oak',
      ),
    ).toBe(true)

    const mercenarySection = sectionByHeading('Mercenary')
    expect(mercenarySection).toHaveTextContent('Act 2 Desert Mercenary from Greiz')
    expect(mercenarySection).toHaveTextContent('Might aura')
    expect(mercenarySection).toHaveTextContent('use Insight if you do not have Infinity')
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
        'Requirement: Bill base: 95 Str / level 25; Insight requires level 27',
      ).length,
    ).toBeGreaterThan(0)
    expect(
      within(mercenarySection).getAllByText(/Requirement: .*Thresher base: 152 Str \/ 118 Dex/)
        .length,
    ).toBeGreaterThan(0)

    const breakpointsSection = sectionByHeading('Breakpoints')
    expect(breakpointsSection).toHaveTextContent('37%.')
    expect(breakpointsSection).toHaveTextContent('63%.')
    expect(breakpointsSection).toHaveTextContent('105%.')
    expect(breakpointsSection).toHaveTextContent('200%.')
    expect(breakpointsSection).toHaveTextContent('At least 60%; 86% with the full Tal Rasha set.')
    expect(breakpointsSection).toHaveTextContent('Frozen Orb 25 frames; Meteor 30 frames.')
    expect(breakpointsSection).toHaveTextContent('No Softcore target.')
    expect(breakpointsSection).toHaveTextContent(
      'FCR 9 / 20 / 37 / 63 / 105 / 200; FHR 5 / 9 / 14 / 20 / 30 / 42 / 60 / 86 / 142 / 280.',
    )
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
    expect(
      within(gearGuideFold).getByRole('heading', {
        level: 3,
        name: page.gearGuide.priorities[0].name,
      }),
    ).toBeInTheDocument()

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
      buildId: 'meteorb-sorceress-sc',
      level: 75,
    })
  })
})

describe('BuildDetail meteorb sorceress navigation and fallbacks', () => {
  it('navigates between levels with buttons, picker and keyboard, stopping at boundaries', () => {
    const onNavigate = renderDetail(1)
    const { bottom } = navigationBars()
    fireEvent.click(within(bottom).getByRole('button', { name: 'Next: Level 2' }))
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'meteorb-sorceress-sc',
      level: 2,
    })

    onNavigate.mockClear()
    fireEvent.keyDown(window, { key: 'ArrowLeft' })
    expect(onNavigate).not.toHaveBeenCalled()
    fireEvent.keyDown(window, { key: 'ArrowRight' })
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'meteorb-sorceress-sc',
      level: 2,
    })

    const picker = screen.getByLabelText('Level') as HTMLSelectElement
    expect(picker.value).toBe('1')
    fireEvent.change(picker, { target: { value: '30' } })
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'meteorb-sorceress-sc',
      level: 30,
    })
    onNavigate.mockClear()
    fireEvent.change(picker, { target: { value: 'endgame' } })
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'meteorb-sorceress-sc',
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
      buildId: 'meteorb-sorceress-sc',
      level: 75,
    })
  })

  it('navigates back to the builds list and keeps the version in the link', () => {
    const onNavigate = renderDetail(1)
    const back = screen.getByRole('link', { name: 'Back to builds' })
    expect(back).toHaveAttribute('href', '#/d2r-rotw/builds')
    fireEvent.click(back)
    expect(onNavigate).toHaveBeenCalledWith({ kind: 'builds', version: 'd2r-rotw' })

    cleanup()
    const d2rNavigate = renderDetail(undefined, { version: 'd2r' })
    expect(screen.getByText('D2R')).toBeInTheDocument()
    const d2rBack = screen.getByRole('link', { name: 'Back to builds' })
    expect(d2rBack).toHaveAttribute('href', '#/d2r/builds')
    fireEvent.click(d2rBack)
    expect(d2rNavigate).toHaveBeenCalledWith({ kind: 'builds', version: 'd2r' })
  })

  it('falls back to level 1 for invalid levels and shows unavailable or unknown build notices', () => {
    renderDetail(999)
    expect(screen.getByRole('heading', { level: 2, name: 'Level 1' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { level: 2, name: 'Level 75' })).not.toBeInTheDocument()
    cleanup()

    const lodNavigate = renderDetail(30, { version: 'lod' })
    expect(screen.getByText('This build is not available in LoD.')).toBeInTheDocument()
    const back = screen.getByRole('link', { name: 'Back to builds' })
    expect(back).toHaveAttribute('href', '#/lod/builds')
    fireEvent.click(back)
    expect(lodNavigate).toHaveBeenCalledWith({ kind: 'builds', version: 'lod' })
    cleanup()

    renderDetail(undefined, { buildId: 'not-a-build' })
    expect(screen.getByText('That build is not in this guide.')).toBeInTheDocument()
    expect(
      screen.queryByRole('heading', { level: 1, name: 'Meteorb Sorceress' }),
    ).not.toBeInTheDocument()
  })

  it('parses meteorb sorceress routes and falls back for invalid levels and unknown ids', () => {
    expect(parseRoute('#/d2r/builds/meteorb-sorceress-sc')).toEqual({
      kind: 'build',
      version: 'd2r',
      buildId: 'meteorb-sorceress-sc',
    })
    expect(parseRoute('#/d2r-rotw/builds/meteorb-sorceress-sc/30')).toEqual({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'meteorb-sorceress-sc',
      level: 30,
    })
    expect(parseRoute('#/d2r-rotw/builds/meteorb-sorceress-sc/endgame')).toEqual({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'meteorb-sorceress-sc',
      level: 'endgame',
    })
    expect(parseRoute('#/d2r/builds/METEORB-SORCERESS-SC/75')).toEqual({
      kind: 'build',
      version: 'd2r',
      buildId: 'meteorb-sorceress-sc',
      level: 75,
    })
    for (const invalid of ['0', '76', 'abc', '2.5', '-1']) {
      expect(parseRoute(`#/d2r/builds/meteorb-sorceress-sc/${invalid}`)).toEqual({
        kind: 'build',
        version: 'd2r',
        buildId: 'meteorb-sorceress-sc',
      })
    }
    expect(parseRoute('#/d2r/builds/not-a-build')).toEqual({
      kind: 'builds',
      version: 'd2r',
    })
    expect(parseRoute('#/lod/builds/meteorb-sorceress-sc')).toEqual({
      kind: 'builds',
      version: 'lod',
    })
  })
})
