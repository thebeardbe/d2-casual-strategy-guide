import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { BuildDetail } from './BuildDetail'
import { findBuildById, resolveBuildEndgame, resolveBuildLevel } from '../data/builds'
import { parseRoute } from '../lib/route'
import type { VersionId } from '../lib/version'

function requireSummonNecromancer() {
  const build = findBuildById('summon-necromancer-sc')
  if (!build) throw new Error('Missing summon-necromancer-sc build')
  return build
}

function renderDetail(
  level: number | 'endgame' | undefined,
  options?: { version?: VersionId; buildId?: string },
) {
  const onNavigate = vi.fn()
  const version = options?.version ?? 'd2r-rotw'
  const buildId = options?.buildId ?? 'summon-necromancer-sc'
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

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

describe('BuildDetail summon necromancer pages', () => {
  it('renders level 1 with Softcore identity, first actions, Necromancer base stats and a collapsed gear guide', () => {
    const build = requireSummonNecromancer()
    const page = resolveBuildLevel(build, 1)
    renderDetail(undefined)

    expect(screen.getByRole('heading', { level: 1, name: 'Summon Necromancer' })).toBeInTheDocument()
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

    expect(screen.getByText('Level 2: +Raise Skeleton wand in a Wand')).toBeInTheDocument()
    expect(screen.getByText('Level 3: +Raise Skeleton head in a Preserved Head')).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 3, name: 'Why these stats' })).toBeInTheDocument()
    expect(
      screen.getByText(/Strength only unlocks gear and never raises skeleton, mercenary or Corpse Explosion damage/),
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

    const { top, bottom } = navigationBars()
    expect(within(top).getByRole('button', { name: 'Previous level' })).toBeDisabled()
    expect(within(top).getByRole('button', { name: 'Next level' })).toBeEnabled()
    expect(within(bottom).getByRole('button', { name: 'Next: Level 2' })).toBeEnabled()
    expect(screen.getAllByRole('option')).toHaveLength(76)
  })

  it('renders level 25 with the Lam Esen stat points, Spirit milestone and gear guide after Notes', () => {
    const page = resolveBuildLevel(requireSummonNecromancer(), 25)
    renderDetail(25)

    expect(screen.getByText('Level 25 of 75 · Act 3 and Act 4 Normal')).toBeInTheDocument()
    const actions = screen.getByRole('region', { name: 'Do this at level 25' })
    expect(within(actions).getAllByRole('listitem').map((item) => item.textContent)).toEqual(
      page.actions,
    )
    expect(within(actions).getByText('Put 10 stat points into Vitality.')).toBeInTheDocument()
    expect(
      within(actions).getByText(
        'Make Spirit in a 4-socket Crystal Sword, Broad Sword or Long Sword when the runes and base are ready.',
      ),
    ).toBeInTheDocument()
    expect(
      within(actions).getByText(/^Complete Lam Esen's Tome in Act 3:/),
    ).toBeInTheDocument()

    expect(screen.getByText('1 skill point this level, 26 spent so far.')).toBeInTheDocument()
    expect(screen.getByText('Skeleton Mastery 3')).toBeInTheDocument()
    expect(screen.getByText('Raise Skeleton 19')).toBeInTheDocument()

    const thisLevel = statBox('Points spent this level')
    expect(within(thisLevel).getByText('Vitality +10')).toBeInTheDocument()
    const spentSoFar = statBox('Points spent so far')
    expect(within(spentSoFar).getByText('Strength 10')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Vitality 115')).toBeInTheDocument()
    const charStats = statBox('Character stats')
    expect(within(charStats).getByText('Strength 25')).toBeInTheDocument()
    expect(within(charStats).getByText('Dexterity 25')).toBeInTheDocument()
    expect(within(charStats).getByText('Vitality 130')).toBeInTheDocument()
    expect(within(charStats).getByText('Energy 25')).toBeInTheDocument()

    expect(
      screen.getByText(
        'Requirement: Crystal Sword 43 Str, Broad Sword 48 Str or Long Sword 55 Str / 39 Dex; 4 sockets; Spirit requires level 25',
      ),
    ).toBeInTheDocument()
    expect(
      screen.getByText(
        'At level 25 your planned stats are 25 Strength and 25 Dexterity, short of 43 Strength. Move 18 points from Vitality into Strength.',
      ),
    ).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: 'Quests' })).toBeInTheDocument()
    expect(screen.getByText("Lam Esen's Tome")).toBeInTheDocument()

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
        `level 25 gear guide comes after ${sectionName}`,
      ).toBeTruthy()
    }
  })

  it('renders the level 75 respec callout with 78 skill points and 375 stat points', () => {
    const page = resolveBuildLevel(requireSummonNecromancer(), 75)
    renderDetail(75)

    expect(screen.getByText(`Level 75 of 75 · ${page.phase.title}`)).toBeInTheDocument()
    expect(screen.getByText('Hell Acts 2 and 3 and the final tree')).toBeInTheDocument()

    const callout = screen.getByRole('note', { name: 'Respec callout' })
    expect(callout).toHaveTextContent('Respec at level 75')
    expect(callout).toHaveTextContent(
      "Use Akara's free respec: 78 skill points and 375 stat points.",
    )
    expect(callout).toHaveTextContent('74 level-up points')
    expect(callout).toHaveTextContent('4 Normal quest points')
    expect(callout).toHaveTextContent('Bone Wall 1 and Bone Prison 7')
    expect(callout).toHaveTextContent('8 Nightmare and Hell quest skill points')

    const actions = screen.getByRole('region', { name: 'Do this at level 75' })
    expect(within(actions).getAllByRole('listitem').map((item) => item.textContent)).toEqual(
      page.actions,
    )
    expect(
      within(actions).getByText(/^Use the free Akara respec to reallocate 78 skill points:/),
    ).toBeInTheDocument()
    expect(
      within(actions).getByText(
        'Use the free respec to reallocate 375 stat points: 234 points into Vitality and 141 into Strength.',
      ),
    ).toBeInTheDocument()
    expect(
      within(actions).getByText(
        "Carry Bone Break, Flame Rift, Hellfire Torch, Annihilus and Gheed's Fortune as you find them.",
      ),
    ).toBeInTheDocument()

    expect(
      screen.getByText('78 skill points at the level 75 respec, 78 spent so far.'),
    ).toBeInTheDocument()
    expect(screen.getByText('Raise Skeleton 20')).toBeInTheDocument()
    expect(screen.getByText('Skeleton Mastery 20')).toBeInTheDocument()
    expect(screen.getByText('Corpse Explosion 20')).toBeInTheDocument()
    expect(screen.getByText('Teeth 1')).toBeInTheDocument()
    expect(screen.getByText('Amplify Damage 1')).toBeInTheDocument()
    expect(screen.getByText('Life Tap 1')).toBeInTheDocument()
    expect(screen.getByText('Lower Resist 1')).toBeInTheDocument()
    expect(screen.getByText('Bone Armor 1')).toBeInTheDocument()
    expect(screen.getByText('Bone Spear 1')).toBeInTheDocument()

    expect(
      screen.getByText('Respec stat plan: 375 points total (Strength 141, Vitality 234).'),
    ).toBeInTheDocument()
    const statsSection = screen
      .getByRole('heading', { level: 2, name: 'Stats' })
      .closest('section')
    if (!statsSection) throw new Error('Missing stats section at level 75')
    expect(
      within(statsSection).queryByRole('heading', { level: 3, name: 'Points spent this level' }),
    ).not.toBeInTheDocument()
    const spentSoFar = within(statsSection)
      .getByRole('heading', { level: 3, name: 'Points spent so far' })
      .closest<HTMLElement>('.build-stat-box')
    if (!spentSoFar) throw new Error('Missing Points spent so far box at level 75')
    expect(within(spentSoFar).getByText('Strength 141')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Dexterity 0')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Vitality 234')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Energy 0')).toBeInTheDocument()
    const charStats = within(statsSection)
      .getByRole('heading', { level: 3, name: 'Character stats' })
      .closest<HTMLElement>('.build-stat-box')
    if (!charStats) throw new Error('Missing Character stats box at level 75')
    expect(within(charStats).getByText('Strength 156')).toBeInTheDocument()
    expect(within(charStats).getByText('Dexterity 25')).toBeInTheDocument()
    expect(within(charStats).getByText('Vitality 249')).toBeInTheDocument()
    expect(within(charStats).getByText('Energy 25')).toBeInTheDocument()
    expect(within(statsSection).getByText(/The level 75 respec gives 375 stat points/)).toBeInTheDocument()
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
        `level 75 gear guide comes after ${sectionName}`,
      ).toBeTruthy()
    }

    const { top, bottom } = navigationBars()
    expect(within(top).getByRole('button', { name: 'Previous level' })).toBeEnabled()
    expect(within(top).getByRole('button', { name: 'Next level' })).toBeEnabled()
    expect(within(bottom).getByRole('button', { name: 'Previous: Level 74' })).toBeEnabled()
    expect(within(bottom).getByRole('button', { name: 'Next: Endgame' })).toBeEnabled()
  })

  it('renders the summon necromancer endgame page with gear guide after Notes and boundary navigation', () => {
    const build = requireSummonNecromancer()
    const page = resolveBuildEndgame(build)
    const onNavigate = renderDetail('endgame')

    expect(screen.getByRole('status')).toHaveTextContent('Endgame · Level 75+')
    expect(screen.getByRole('heading', { level: 1, name: 'Summon Necromancer' })).toBeInTheDocument()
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
    expect(skillPlanSection).toHaveTextContent('4 per difficulty')
    expect(skillPlanSection).toHaveTextContent('10 more stat points')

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
    const spirit = page.endgame.gear
      .find((slot) => slot.slot === 'weapon')
      ?.options.find((option) => option.item === 'Spirit')
    if (!spirit) throw new Error('Missing endgame Spirit weapon option')
    expect(spirit.requirement).toBe(
      'Crystal Sword 43 Str, Broad Sword 48 Str or Long Sword 55 Str / 39 Dex; 4 sockets; Spirit requires level 25',
    )
    expect(
      within(gearSection).getAllByText(`Requirement: ${spirit.requirement}`).length,
    ).toBeGreaterThan(0)
    expect(
      within(gearSection).getAllByText(
        'Requirement: Monarch 156 Str / level 54; 4 sockets; Spirit requires level 25',
      ).length,
    ).toBe(2)
    expect(
      within(gearSection).getByRole('heading', { level: 3, name: 'Weapon' }),
    ).toBeInTheDocument()
    expect(
      within(gearSection).getByRole('heading', { level: 3, name: 'Shield or necromancer head' }),
    ).toBeInTheDocument()
    expect(
      within(gearSection).getByRole('heading', { level: 3, name: 'Weapon swap' }),
    ).toBeInTheDocument()
    expect(
      within(gearSection).getAllByText(
        "Requirement: Gnarled Staff 0 Str / level 0 or Long Staff 0 Str / level 0; Teleport charges require level 24",
      ).length,
    ).toBeGreaterThan(0)

    const mercenarySection = screen
      .getByRole('heading', { level: 2, name: 'Mercenary' })
      .closest('section')
    if (!mercenarySection) throw new Error('Missing mercenary section')
    expect(mercenarySection).toHaveTextContent(
      'Act 2 Nightmare Offensive mercenary with Might, hired from Greiz.',
    )
    expect(mercenarySection).toHaveTextContent('Might boosts the physical damage')
    expect(mercenarySection).toHaveTextContent('Hustle is the cheap current pick')
    expect(
      within(mercenarySection).getAllByText(
        'Requirement: Thresher 152 Str / 118 Dex / level 53; 4 sockets; Infinity requires level 63',
      ).length,
    ).toBeGreaterThan(0)
    expect(
      within(mercenarySection).getAllByText(
        'Requirement: Any 3-socket weapon or body armor; Shael + Ko + Eld; Hustle requires level 39',
      ).length,
    ).toBeGreaterThan(0)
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
    expect(breakpointsSection).toHaveTextContent('75% for Starter; 125% for Standard endgame.')
    expect(breakpointsSection).toHaveTextContent('0, 9, 18, 30, 48, 75 and 125 FCR')
    expect(breakpointsSection).toHaveTextContent('At least 86% FHR.')
    expect(breakpointsSection).toHaveTextContent('No Softcore target; early breakpoints optional.')
    expect(breakpointsSection).toHaveTextContent('About one skeleton per 3 skill levels')
    expect(
      within(breakpointsSection).getByRole('heading', { level: 3, name: 'Faster Cast Rate (FCR)' }),
    ).toBeInTheDocument()
    expect(
      within(breakpointsSection).getByRole('heading', {
        level: 3,
        name: 'Skeleton count and revive caps',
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
      buildId: 'summon-necromancer-sc',
      level: 75,
    })
  })
})

describe('BuildDetail summon necromancer navigation and fallbacks', () => {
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
      buildId: 'summon-necromancer-sc',
      level: 2,
    })

    onNavigate.mockClear()
    fireEvent.keyDown(window, { key: 'ArrowLeft' })
    expect(onNavigate).not.toHaveBeenCalled()
    fireEvent.keyDown(window, { key: 'ArrowRight' })
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'summon-necromancer-sc',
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
      buildId: 'summon-necromancer-sc',
      level: 75,
    })
  })

  it('jumps to chosen necromancer levels and endgame from the picker', () => {
    const onNavigate = renderDetail(1)
    const picker = screen.getByLabelText('Level') as HTMLSelectElement
    expect(picker.value).toBe('1')

    fireEvent.change(picker, { target: { value: '25' } })
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'summon-necromancer-sc',
      level: 25,
    })
    onNavigate.mockClear()
    fireEvent.change(picker, { target: { value: '75' } })
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'summon-necromancer-sc',
      level: 75,
    })
    onNavigate.mockClear()
    fireEvent.change(picker, { target: { value: 'endgame' } })
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'summon-necromancer-sc',
      level: 'endgame',
    })
  })

  it('renders in D2R as well as RotW', () => {
    renderDetail(75, { version: 'd2r' })
    expect(screen.getByText('D2R')).toBeInTheDocument()
    expect(screen.getByRole('note', { name: 'Respec callout' })).toHaveTextContent(
      'Respec at level 75',
    )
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
      screen.queryByRole('heading', { level: 1, name: 'Summon Necromancer' }),
    ).not.toBeInTheDocument()
  })

  it('parses summon necromancer routes and falls back for invalid levels and unknown ids', () => {
    expect(parseRoute('#/d2r/builds/summon-necromancer-sc')).toEqual({
      kind: 'build',
      version: 'd2r',
      buildId: 'summon-necromancer-sc',
    })
    expect(parseRoute('#/d2r-rotw/builds/summon-necromancer-sc/75')).toEqual({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'summon-necromancer-sc',
      level: 75,
    })
    expect(parseRoute('#/d2r-rotw/builds/summon-necromancer-sc/endgame')).toEqual({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'summon-necromancer-sc',
      level: 'endgame',
    })
    expect(parseRoute('#/d2r/builds/SUMMON-NECROMANCER-SC/75')).toEqual({
      kind: 'build',
      version: 'd2r',
      buildId: 'summon-necromancer-sc',
      level: 75,
    })
    for (const invalid of ['0', '76', 'abc', '2.5', '-1']) {
      expect(parseRoute(`#/d2r/builds/summon-necromancer-sc/${invalid}`)).toEqual({
        kind: 'build',
        version: 'd2r',
        buildId: 'summon-necromancer-sc',
      })
    }
    expect(parseRoute('#/d2r/builds/not-a-build')).toEqual({
      kind: 'builds',
      version: 'd2r',
    })
    expect(parseRoute('#/lod/builds/summon-necromancer-sc')).toEqual({
      kind: 'builds',
      version: 'lod',
    })
  })
})
