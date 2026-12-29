import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { BuildDetail } from './BuildDetail'
import { findBuildById, resolveBuildEndgame, resolveBuildLevel } from '../data/builds'
import { parseRoute } from '../lib/route'
import type { VersionId } from '../lib/version'

function requirePoisonNova() {
  const build = findBuildById('poison-nova-necromancer-sc')
  if (!build) throw new Error('Missing poison-nova-necromancer-sc build')
  return build
}

function renderDetail(
  level: number | 'endgame' | undefined,
  options?: { version?: VersionId; buildId?: string },
) {
  const onNavigate = vi.fn()
  const version = options?.version ?? 'd2r-rotw'
  const buildId = options?.buildId ?? 'poison-nova-necromancer-sc'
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
  const box = screen
    .getByRole('heading', { level: 3, name: title })
    .closest<HTMLElement>('.build-stat-box')
  if (!box) throw new Error(`Missing ${title} box`)
  return box
}

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

describe('BuildDetail poison nova necromancer pages', () => {
  it('renders level 1 with Softcore identity, first actions, base stats, rationale and a collapsed gear guide', () => {
    const build = requirePoisonNova()
    const page = resolveBuildLevel(build, 1)
    renderDetail(undefined)

    expect(
      screen.getByRole('heading', { level: 1, name: 'Poison Nova Necromancer' }),
    ).toBeInTheDocument()
    expect(screen.getByText('Necromancer')).toBeInTheDocument()
    expect(screen.getByText('Softcore')).toBeInTheDocument()
    expect(screen.getByText('D2R · Reign of the Warlock')).toBeInTheDocument()
    expect(screen.getByText(build.summary)).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: 'Level 1' })).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('Level 1 of 75')
    expect(screen.getByText('Start in Act 1 Normal')).toBeInTheDocument()

    const actions = screen.getByRole('region', { name: 'Do this at level 1' })
    expect(
      within(actions).getByText(
        'Create the Necromancer on Softcore and Normal, start Act 1 and clear the Den of Evil.',
      ),
    ).toBeInTheDocument()
    expect(within(actions).getAllByRole('listitem').map((item) => item.textContent)).toEqual(
      page.actions,
    )
    expect(within(actions).queryByRole('note', { name: 'Respec callout' })).not.toBeInTheDocument()

    const charStats = statBox('Character stats')
    expect(within(charStats).getByText('Strength 15')).toBeInTheDocument()
    expect(within(charStats).getByText('Dexterity 25')).toBeInTheDocument()
    expect(within(charStats).getByText('Vitality 15')).toBeInTheDocument()
    expect(within(charStats).getByText('Energy 25')).toBeInTheDocument()

    expect(screen.getByText('No skill points to spend this level.')).toBeInTheDocument()
    expect(screen.getByText('No skills learned yet.')).toBeInTheDocument()
    expect(screen.getByText('No points to spend at level 1.')).toBeInTheDocument()

    expect(screen.getByRole('heading', { level: 3, name: 'Why these stats' })).toBeInTheDocument()
    expect(
      screen.getByText(
        /Strength only unlocks gear and never raises poison damage or Corpse Explosion/,
      ),
    ).toBeInTheDocument()
    expect(
      screen.getByText(/Dexterity unlocks gear only in Softcore and there is no block target/),
    ).toBeInTheDocument()

    expect(screen.getByText(/Level 2: Fast dagger/)).toBeInTheDocument()
    expect(screen.getByText(/Level 6: 2-socket gray body armor/)).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: 'Notes' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { level: 2, name: 'Quests' })).not.toBeInTheDocument()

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

    for (const sectionName of ['Farm', 'Notes']) {
      const sectionHeading = screen.getByRole('heading', { level: 2, name: sectionName })
      expect(
        sectionHeading.compareDocumentPosition(gearGuideHeading) &
          Node.DOCUMENT_POSITION_FOLLOWING,
        `level 1 gear guide comes after ${sectionName}`,
      ).toBeTruthy()
    }

    const { top, bottom } = navigationBars()
    expect(within(top).getByRole('button', { name: 'Previous level' })).toBeDisabled()
    expect(within(top).getByRole('button', { name: 'Next level' })).toBeEnabled()
    expect(within(bottom).getByRole('button', { name: 'Next: Level 2' })).toBeEnabled()
    expect(screen.getAllByRole('option')).toHaveLength(76)
  })

  it('renders the level 31 respec with 34 skill points and 155 stat points', () => {
    const build = requirePoisonNova()
    const page = resolveBuildLevel(build, 31)
    renderDetail(31)

    expect(screen.getByText(`Level 31 of 75 · ${page.phase.title}`)).toBeInTheDocument()
    expect(screen.getByText('End of Normal and Nightmare Act 1')).toBeInTheDocument()

    const callout = screen.getByRole('note', { name: 'Respec callout' })
    expect(callout).toHaveTextContent('Respec at level 31')
    expect(callout).toHaveTextContent(
      "Use Akara's free respec: 34 skill points and 155 stat points.",
    )
    expect(callout).toHaveTextContent('30 level-up points')
    expect(callout).toHaveTextContent('4 Normal quest points')
    expect(callout).toHaveTextContent('15 points into Poison Nova')
    expect(callout).toHaveTextContent('seven-point curse chain')
    expect(callout).toHaveTextContent('1 of the game')

    const actions = screen.getByRole('region', { name: 'Do this at level 31' })
    expect(within(actions).getAllByRole('listitem').map((item) => item.textContent)).toEqual(
      page.actions,
    )
    expect(
      within(actions).getByText(/^Use the free Akara respec to reallocate 34 skill points:/),
    ).toBeInTheDocument()
    expect(
      within(actions).getByText(
        'Use the free respec to reallocate 155 stat points: 123 points into Vitality and 32 into Strength.',
      ),
    ).toBeInTheDocument()
    expect(within(actions).queryByText(/^Complete Akara respec/)).not.toBeInTheDocument()

    expect(
      screen.getByText('34 skill points at the level 31 respec, 34 spent so far.'),
    ).toBeInTheDocument()
    expect(screen.getByText('Poison Nova 15')).toBeInTheDocument()
    expect(screen.getByText('Poison Explosion 1')).toBeInTheDocument()
    expect(screen.getByText('Poison Dagger 1')).toBeInTheDocument()
    expect(screen.getByText('Corpse Explosion 1')).toBeInTheDocument()
    expect(screen.getByText('Lower Resist 1')).toBeInTheDocument()
    expect(screen.getByText('Iron Maiden 1')).toBeInTheDocument()
    expect(screen.getByText('Summon Resist 1')).toBeInTheDocument()
    expect(screen.getByText('Skeleton Mastery 1')).toBeInTheDocument()

    expect(
      screen.getByText('Respec stat plan: 155 points total (Strength 32, Vitality 123).'),
    ).toBeInTheDocument()
    const statsSection = screen
      .getByRole('heading', { level: 2, name: 'Stats' })
      .closest('section')
    if (!statsSection) throw new Error('Missing stats section at level 31')
    expect(
      within(statsSection).queryByRole('heading', { level: 3, name: 'Points spent this level' }),
    ).not.toBeInTheDocument()
    const spentSoFar = within(statsSection)
      .getByRole('heading', { level: 3, name: 'Points spent so far' })
      .closest<HTMLElement>('.build-stat-box')
    if (!spentSoFar) throw new Error('Missing Points spent so far box at level 31')
    expect(within(spentSoFar).getByText('Strength 32')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Dexterity 0')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Vitality 123')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Energy 0')).toBeInTheDocument()
    const charStats = within(statsSection)
      .getByRole('heading', { level: 3, name: 'Character stats' })
      .closest<HTMLElement>('.build-stat-box')
    if (!charStats) throw new Error('Missing Character stats box at level 31')
    expect(within(charStats).getByText('Strength 47')).toBeInTheDocument()
    expect(within(charStats).getByText('Dexterity 25')).toBeInTheDocument()
    expect(within(charStats).getByText('Vitality 138')).toBeInTheDocument()
    expect(within(charStats).getByText('Energy 25')).toBeInTheDocument()
    expect(
      within(statsSection).getByText(/The level 31 respec gives 155 stat points/),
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
    expect((gearGuide as HTMLDetailsElement).open).toBe(false)
    for (const sectionName of ['Farm', 'Quests', 'Notes']) {
      const sectionHeading = screen.getByRole('heading', { level: 2, name: sectionName })
      expect(
        sectionHeading.compareDocumentPosition(gearGuideHeading) &
          Node.DOCUMENT_POSITION_FOLLOWING,
        `level 31 gear guide comes after ${sectionName}`,
      ).toBeTruthy()
    }
    expect(screen.getByText('Akara respec')).toBeInTheDocument()

    const { top, bottom } = navigationBars()
    expect(within(top).getByRole('button', { name: 'Previous level' })).toBeEnabled()
    expect(within(top).getByRole('button', { name: 'Next level' })).toBeEnabled()
    expect(within(bottom).getByRole('button', { name: 'Previous: Level 30' })).toBeEnabled()
    expect(within(bottom).getByRole('button', { name: 'Next: Level 32' })).toBeEnabled()
  })

  it('renders level 75 with 78 skill points, 375 stat points, final character stats and Endgame navigation', () => {
    const page = resolveBuildLevel(requirePoisonNova(), 75)
    const onNavigate = renderDetail(75)

    expect(screen.getByText(`Level 75 of 75 · ${page.phase.title}`)).toBeInTheDocument()
    expect(screen.getByText('Hell Act 4 and Act 5')).toBeInTheDocument()
    expect(screen.queryByRole('note', { name: 'Respec callout' })).not.toBeInTheDocument()

    const actions = screen.getByRole('region', { name: 'Do this at level 75' })
    expect(within(actions).getAllByRole('listitem').map((item) => item.textContent)).toEqual(
      page.actions,
    )
    expect(within(actions).getByText('Put 1 skill point into Poison Dagger.')).toBeInTheDocument()
    expect(within(actions).getByText('Put all 5 stat points into Vitality.')).toBeInTheDocument()
    expect(
      within(actions).getByText(
        "Carry Rotting Fissure, Flame Rift, Bone Break, Gheed's Fortune, Hellfire Torch and Annihilus as you find them.",
      ),
    ).toBeInTheDocument()

    expect(
      screen.getByText('1 skill point this level, 78 spent so far.'),
    ).toBeInTheDocument()
    expect(screen.getByText('Poison Nova 20')).toBeInTheDocument()
    expect(screen.getByText('Poison Explosion 20')).toBeInTheDocument()
    expect(screen.getByText('Poison Dagger 19')).toBeInTheDocument()
    expect(screen.getByText('Corpse Explosion 1')).toBeInTheDocument()
    expect(screen.getByText('Teeth 1')).toBeInTheDocument()
    expect(screen.getByText('Lower Resist 1')).toBeInTheDocument()
    expect(screen.getByText('Bone Armor 1')).toBeInTheDocument()
    expect(screen.getByText('Raise Skeletal Mage 1')).toBeInTheDocument()
    expect(screen.getByText('Revive 1')).toBeInTheDocument()

    const statsSection = screen
      .getByRole('heading', { level: 2, name: 'Stats' })
      .closest('section')
    if (!statsSection) throw new Error('Missing stats section at level 75')
    const thisLevel = within(statsSection)
      .getByRole('heading', { level: 3, name: 'Points spent this level' })
      .closest<HTMLElement>('.build-stat-box')
    if (!thisLevel) throw new Error('Missing Points spent this level box at level 75')
    expect(within(thisLevel).getByText('Vitality +5')).toBeInTheDocument()
    const spentSoFar = within(statsSection)
      .getByRole('heading', { level: 3, name: 'Points spent so far' })
      .closest<HTMLElement>('.build-stat-box')
    if (!spentSoFar) throw new Error('Missing Points spent so far box at level 75')
    expect(within(spentSoFar).getByText('Strength 43')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Dexterity 0')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Vitality 332')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Energy 0')).toBeInTheDocument()
    const charStats = within(statsSection)
      .getByRole('heading', { level: 3, name: 'Character stats' })
      .closest<HTMLElement>('.build-stat-box')
    if (!charStats) throw new Error('Missing Character stats box at level 75')
    expect(within(charStats).getByText('Strength 58')).toBeInTheDocument()
    expect(within(charStats).getByText('Dexterity 25')).toBeInTheDocument()
    expect(within(charStats).getByText('Vitality 347')).toBeInTheDocument()
    expect(within(charStats).getByText('Energy 25')).toBeInTheDocument()
    expect(
      within(statsSection).getByRole('heading', { level: 3, name: 'Why these stats' }),
    ).toBeInTheDocument()

    expect(
      screen.getByText(
        "Requirement: Charms: no Strength or Dexterity requirement; Rotting Fissure, Flame Rift and Bone Break require level 75; Gheed's Fortune level 62; Annihilus level 70; Hellfire Torch level 75",
      ),
    ).toBeInTheDocument()

    const gearGuideHeading = screen.getByRole('heading', {
      level: 2,
      name: page.gearGuide.title,
    })
    const gearGuide = gearGuideHeading.closest('details')
    expect(gearGuide).not.toBeNull()
    expect(gearGuide).not.toHaveAttribute('open')
    expect((gearGuide as HTMLDetailsElement).open).toBe(false)
    for (const sectionName of ['Farm', 'Notes']) {
      const sectionHeading = screen.getByRole('heading', { level: 2, name: sectionName })
      expect(
        sectionHeading.compareDocumentPosition(gearGuideHeading) &
          Node.DOCUMENT_POSITION_FOLLOWING,
        `level 75 gear guide comes after ${sectionName}`,
      ).toBeTruthy()
    }

    const { top, bottom } = navigationBars()
    expect(within(top).getByRole('button', { name: 'Next level' })).toBeEnabled()
    const bottomNext = within(bottom).getByRole('button', { name: 'Next: Endgame' })
    expect(bottomNext).toBeEnabled()
    fireEvent.click(bottomNext)
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'poison-nova-necromancer-sc',
      level: 'endgame',
    })
  })

  it('renders the endgame page with skill plan, stat targets, gear, mercenary, breakpoints and boundary navigation', () => {
    const build = requirePoisonNova()
    const page = resolveBuildEndgame(build)
    const onNavigate = renderDetail('endgame')

    expect(screen.getByRole('status')).toHaveTextContent('Endgame · Level 75+')
    expect(
      screen.getByRole('heading', { level: 1, name: 'Poison Nova Necromancer' }),
    ).toBeInTheDocument()
    expect(screen.getByText('Necromancer')).toBeInTheDocument()
    expect(screen.getByText('Softcore')).toBeInTheDocument()
    expect(screen.getByText('D2R · Reign of the Warlock')).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: 'Endgame' })).toBeInTheDocument()
    expect(screen.getByText(page.endgame.summary)).toBeInTheDocument()

    const skillPlanSection = screen
      .getByRole('heading', { level: 2, name: 'Skill plan' })
      .closest('section')
    if (!skillPlanSection) throw new Error('Missing skill plan section')
    expect(within(skillPlanSection).getByText(page.endgame.skillPlan.currentAt75)).toBeInTheDocument()
    expect(within(skillPlanSection).getByText(page.endgame.skillPlan.finalTarget)).toBeInTheDocument()
    expect(within(skillPlanSection).getByText(page.endgame.skillPlan.remaining)).toBeInTheDocument()
    expect(
      within(skillPlanSection).getByText(page.endgame.skillPlan.differenceNote ?? ''),
    ).toBeInTheDocument()
    expect(skillPlanSection).toHaveTextContent('78 points spent')
    expect(skillPlanSection).toHaveTextContent('8 Nightmare and Hell quest skill points')
    expect(skillPlanSection).toHaveTextContent('4 in Nightmare and 4 in Hell')
    expect(skillPlanSection).toHaveTextContent('10 more stat points')
    expect(skillPlanSection).toHaveTextContent('98 points')
    expect(skillPlanSection).toHaveTextContent('level 87')

    const statTargetsSection = screen
      .getByRole('heading', { level: 2, name: 'Stat targets' })
      .closest('section')
    if (!statTargetsSection) throw new Error('Missing stat targets section')
    for (const stat of ['Strength', 'Dexterity', 'Vitality', 'Energy']) {
      expect(
        within(statTargetsSection).getByRole('heading', { level: 3, name: stat }),
      ).toBeInTheDocument()
    }
    const strengthTarget = page.endgame.statTargets.find((target) => target.stat === 'Strength')
    const vitalityTarget = page.endgame.statTargets.find((target) => target.stat === 'Vitality')
    expect(statTargetsSection).toHaveTextContent(`Target: ${strengthTarget?.target}`)
    expect(statTargetsSection).toHaveTextContent(`Target: ${vitalityTarget?.target}`)

    const gearSection = screen
      .getByRole('heading', { level: 2, name: 'Gear' })
      .closest('section')
    if (!gearSection) throw new Error('Missing gear section')
    for (const heading of [
      'Weapon',
      'Shield or necromancer head',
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
        within(gearSection).getByRole('heading', { level: 3, name: heading }),
        `gear slot ${heading}`,
      ).toBeInTheDocument()
    }
    const spirit = page.endgame.gear
      .find((slot) => slot.slot === 'weapon')
      ?.options.find((option) => option.item === 'Spirit')
    if (!spirit) throw new Error('Missing endgame Spirit weapon option')
    expect(
      within(gearSection).getAllByText(`Requirement: ${spirit.requirement}`).length,
    ).toBeGreaterThan(0)
    expect(
      within(gearSection).getAllByText(
        "Requirement: Unearthed Wand 25 Str / level 64, 2 sockets; Death's Web requires level 66",
      ).length,
    ).toBeGreaterThan(0)
    expect(
      within(gearSection).getAllByText(
        'Requirement: Heavy Bracers 58 Str / level 25; Trang-Oul\'s Claws requires level 45',
      ).length,
    ).toBeGreaterThan(0)
    expect(
      within(gearSection).getAllByText(
        'Requirement: Gnarled Staff 0 Str / level 0 or Long Staff 0 Str / level 0; Teleport charges require level 24',
      ).length,
    ).toBeGreaterThan(0)

    const mercenarySection = screen
      .getByRole('heading', { level: 2, name: 'Mercenary' })
      .closest('section')
    if (!mercenarySection) throw new Error('Missing mercenary section')
    expect(mercenarySection).toHaveTextContent(
      'Act 2 Nightmare Offensive mercenary with Might, hired from Greiz.',
    )
    expect(mercenarySection).toHaveTextContent('Might boosts')
    expect(mercenarySection).toHaveTextContent("Andariel's Visage")
    for (const heading of [
      'Mercenary weapon',
      'Mercenary armor',
      'Mercenary helmet',
    ]) {
      expect(
        within(mercenarySection).getByRole('heading', { level: 3, name: heading }),
        `mercenary slot ${heading}`,
      ).toBeInTheDocument()
    }
    expect(
      within(mercenarySection).getAllByText(
        'Requirement: Dusk Shroud 77 Str / level 49 or Archon Plate 103 Str / level 63; 4 sockets; El + Sol + Dol + Lo; Fortitude requires level 59',
      ).length,
    ).toBeGreaterThan(0)
    expect(
      within(mercenarySection).getAllByText(
        "Requirement: Demonhead 102 Str / level 55; Andariel's Visage requires level 83",
      ).length,
    ).toBeGreaterThan(0)

    const breakpointsSection = screen
      .getByRole('heading', { level: 2, name: 'Breakpoints' })
      .closest('section')
    if (!breakpointsSection) throw new Error('Missing breakpoints section')
    expect(breakpointsSection).toHaveTextContent(
      '75% for Starter; 125% for Standard and Magic Find.',
    )
    expect(breakpointsSection).toHaveTextContent('0, 9, 18, 30, 48, 75 and 125 FCR')
    expect(breakpointsSection).toHaveTextContent('At least 39% FHR.')
    expect(breakpointsSection).toHaveTextContent('No Softcore target; optional breakpoints only.')
    expect(breakpointsSection).toHaveTextContent('Baseline 8 yards, +1 yard per skill level.')
    expect(
      within(breakpointsSection).getByRole('heading', {
        level: 3,
        name: 'Faster Cast Rate (FCR)',
      }),
    ).toBeInTheDocument()
    expect(
      within(breakpointsSection).getByRole('heading', {
        level: 3,
        name: 'Faster Hit Recovery (FHR)',
      }),
    ).toBeInTheDocument()
    expect(
      within(breakpointsSection).getByRole('heading', {
        level: 3,
        name: 'Lower Resist thresholds',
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
      'endgame notes come after Farming spots',
    ).toBeTruthy()
    expect(
      notesHeading.compareDocumentPosition(gearGuideHeading) & Node.DOCUMENT_POSITION_FOLLOWING,
      'endgame gear guide comes after Notes',
    ).toBeTruthy()
    expect(screen.getByText('The Pit')).toBeInTheDocument()
    expect(screen.getByText('Version differences')).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: 'How this plan works' })).toBeInTheDocument()
    expect(screen.getByText(build.howToUse[0])).toBeInTheDocument()

    const { top, bottom } = navigationBars()
    expect(within(top).getByRole('button', { name: 'Next level' })).toBeDisabled()
    expect(within(bottom).getByRole('button', { name: 'Next level' })).toBeDisabled()
    const bottomPrevious = within(bottom).getByRole('button', { name: 'Previous: Level 75' })
    expect(bottomPrevious).toBeEnabled()
    fireEvent.click(bottomPrevious)
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'poison-nova-necromancer-sc',
      level: 75,
    })
  })
})

describe('BuildDetail poison nova necromancer navigation and fallbacks', () => {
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
      buildId: 'poison-nova-necromancer-sc',
      level: 2,
    })

    onNavigate.mockClear()
    fireEvent.keyDown(window, { key: 'ArrowLeft' })
    expect(onNavigate).not.toHaveBeenCalled()
    fireEvent.keyDown(window, { key: 'ArrowRight' })
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'poison-nova-necromancer-sc',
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
      buildId: 'poison-nova-necromancer-sc',
      level: 75,
    })
  })

  it('jumps to chosen necromancer levels and endgame from the picker', () => {
    const onNavigate = renderDetail(1)
    const picker = screen.getByLabelText('Level') as HTMLSelectElement
    expect(picker.value).toBe('1')

    fireEvent.change(picker, { target: { value: '31' } })
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'poison-nova-necromancer-sc',
      level: 31,
    })
    onNavigate.mockClear()
    fireEvent.change(picker, { target: { value: '75' } })
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'poison-nova-necromancer-sc',
      level: 75,
    })
    onNavigate.mockClear()
    fireEvent.change(picker, { target: { value: 'endgame' } })
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'poison-nova-necromancer-sc',
      level: 'endgame',
    })
  })

  it('renders in D2R as well as RotW', () => {
    renderDetail(31, { version: 'd2r' })
    expect(screen.getByText('D2R')).toBeInTheDocument()
    expect(screen.getByRole('note', { name: 'Respec callout' })).toHaveTextContent(
      'Respec at level 31',
    )
  })

  it('falls back to level 1 for invalid levels and shows unavailable or unknown build notices', () => {
    renderDetail(999)
    expect(screen.getByRole('heading', { level: 2, name: 'Level 1' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { level: 2, name: 'Level 75' })).not.toBeInTheDocument()
    cleanup()

    const lodNavigate = renderDetail(31, { version: 'lod' })
    expect(screen.getByText('This build is not available in LoD.')).toBeInTheDocument()
    const back = screen.getByRole('link', { name: 'Back to builds' })
    expect(back).toHaveAttribute('href', '#/lod/builds')
    fireEvent.click(back)
    expect(lodNavigate).toHaveBeenCalledWith({ kind: 'builds', version: 'lod' })

    cleanup()
    renderDetail(undefined, { buildId: 'not-a-build' })
    expect(screen.getByText('That build is not in this guide.')).toBeInTheDocument()
    expect(
      screen.queryByRole('heading', { level: 1, name: 'Poison Nova Necromancer' }),
    ).not.toBeInTheDocument()
  })

  it('parses poison nova necromancer routes and falls back for invalid levels and unknown ids', () => {
    expect(parseRoute('#/d2r/builds/poison-nova-necromancer-sc')).toEqual({
      kind: 'build',
      version: 'd2r',
      buildId: 'poison-nova-necromancer-sc',
    })
    expect(parseRoute('#/d2r-rotw/builds/poison-nova-necromancer-sc/31')).toEqual({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'poison-nova-necromancer-sc',
      level: 31,
    })
    expect(parseRoute('#/d2r-rotw/builds/poison-nova-necromancer-sc/endgame')).toEqual({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'poison-nova-necromancer-sc',
      level: 'endgame',
    })
    expect(parseRoute('#/d2r/builds/POISON-NOVA-NECROMANCER-SC/75')).toEqual({
      kind: 'build',
      version: 'd2r',
      buildId: 'poison-nova-necromancer-sc',
      level: 75,
    })
    for (const invalid of ['0', '76', 'abc', '2.5', '-1']) {
      expect(parseRoute(`#/d2r/builds/poison-nova-necromancer-sc/${invalid}`)).toEqual({
        kind: 'build',
        version: 'd2r',
        buildId: 'poison-nova-necromancer-sc',
      })
    }
    expect(parseRoute('#/d2r/builds/not-a-build')).toEqual({
      kind: 'builds',
      version: 'd2r',
    })
    expect(parseRoute('#/lod/builds/poison-nova-necromancer-sc')).toEqual({
      kind: 'builds',
      version: 'lod',
    })
  })
})
