import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { BuildDetail } from './BuildDetail'
import { findBuildById, resolveBuildEndgame, resolveBuildLevel } from '../data/builds'
import { parseRoute } from '../lib/route'
import type { VersionId } from '../lib/version'

function requireFrenzy() {
  const build = findBuildById('frenzy-barbarian-sc')
  if (!build) throw new Error('Missing frenzy-barbarian-sc build')
  return build
}

function renderDetail(
  level: number | 'endgame' | undefined,
  options?: { version?: VersionId; buildId?: string },
) {
  const onNavigate = vi.fn()
  const version = options?.version ?? 'd2r-rotw'
  const buildId = options?.buildId ?? 'frenzy-barbarian-sc'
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
  const heading = screen.getByRole('heading', { level: 3, name: title })
  const box = heading.closest<HTMLElement>('.build-stat-box')
  if (!box) throw new Error(`Missing ${title} stat box`)
  return box
}

function section(name: string) {
  const heading = screen.getByRole('heading', { level: 2, name })
  const container = heading.closest('section')
  if (!container) throw new Error(`Missing ${name} section`)
  return container
}

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

describe('BuildDetail Frenzy Barbarian pages', () => {
  it('renders level 1 with Softcore identity, creation action, Barbarian base stats and a collapsed gear guide', () => {
    const build = requireFrenzy()
    const page = resolveBuildLevel(build, 1)
    renderDetail(undefined)

    expect(
      screen.getByRole('heading', { level: 1, name: 'Frenzy Barbarian' }),
    ).toBeInTheDocument()
    expect(screen.getByText('Barbarian')).toBeInTheDocument()
    expect(screen.getByText('Softcore')).toBeInTheDocument()
    expect(screen.getByText('D2R · Reign of the Warlock')).toBeInTheDocument()
    expect(screen.getByText(build.summary)).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: 'Level 1' })).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('Level 1 of 75')
    expect(screen.getByText('Start in Act 1')).toBeInTheDocument()

    const actions = screen.getByRole('region', { name: 'Do this at level 1' })
    expect(
      within(actions).getByText(
        'Create the Barbarian on Softcore and Normal, start Act 1 and clear the Den of Evil.',
      ),
    ).toBeInTheDocument()
    expect(within(actions).getAllByRole('listitem').map((item) => item.textContent)).toEqual(
      page.actions,
    )
    expect(within(actions).queryByText(/^Use the free/)).not.toBeInTheDocument()

    expect(screen.getByText('No skill points at level 1 yet.')).toBeInTheDocument()
    expect(screen.getByText('No skills learned yet.')).toBeInTheDocument()
    const levelBox = statBox('Points spent this level')
    expect(within(levelBox).getByText('No points to spend at level 1.')).toBeInTheDocument()
    const charStats = statBox('Character stats')
    expect(within(charStats).getByText('Strength 30')).toBeInTheDocument()
    expect(within(charStats).getByText('Dexterity 20')).toBeInTheDocument()
    expect(within(charStats).getByText('Vitality 25')).toBeInTheDocument()
    expect(within(charStats).getByText('Energy 10')).toBeInTheDocument()

    const whyStats = screen
      .getByRole('heading', { level: 3, name: 'Why these stats' })
      .closest<HTMLElement>('.build-stat-rationale')
    if (!whyStats) throw new Error('Missing Why these stats block')
    expect(whyStats).toHaveTextContent('Strength:')
    expect(whyStats).toHaveTextContent('Dexterity:')
    expect(whyStats).toHaveTextContent(build.statPlan.statRationale[0].why)
    expect(whyStats).toHaveTextContent(build.statPlan.statRationale[2].why)

    const gearSection = section('Gear at this level')
    expect(within(gearSection).getByText('Level 2: Scepter in a Scepter')).toBeInTheDocument()
    expect(
      within(gearSection).getByText('Level 6: Second Scepter in a Scepter'),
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
    expect(page.gearGuide.keepTitle).toBe('Which maces, swords, axes and gear to keep')

    const shopHeading = screen.getByRole('heading', { level: 2, name: 'Shop' })
    expect(
      shopHeading.compareDocumentPosition(gearGuideHeading) & Node.DOCUMENT_POSITION_FOLLOWING,
      'level 1 gear guide comes after Shop',
    ).toBeTruthy()

    const { top, bottom } = navigationBars()
    expect(within(top).getByRole('button', { name: 'Previous level' })).toBeDisabled()
    expect(within(top).getByRole('button', { name: 'Next level' })).toBeEnabled()
    expect(within(bottom).getByRole('button', { name: 'Next: Level 2' })).toBeEnabled()
    expect(screen.getAllByRole('option')).toHaveLength(76)
  })

  it('renders the level 24 respec with 27 skill points, 115 stat points and legal prerequisites', () => {
    const page = resolveBuildLevel(requireFrenzy(), 24)
    renderDetail(24)

    expect(screen.getByText(`Level 24 of 75 · ${page.phase.title}`)).toBeInTheDocument()
    expect(page.phase.title).toBe('Frenzy unlocks')
    const callout = screen.getByRole('note', { name: 'Respec callout' })
    expect(callout).toHaveTextContent('Respec at level 24')
    expect(callout).toHaveTextContent("Use Akara's free respec: 27 skill points and 115 stat points.")
    expect(callout).toHaveTextContent('27 points')
    expect(callout).toHaveTextContent('23 level-up points from levels 2 to 24')
    expect(callout).toHaveTextContent('4 Normal quest points')
    expect(callout).toHaveTextContent('10 in Mace Mastery')
    expect(callout).toHaveTextContent('8 in Double Swing')
    expect(callout).toHaveTextContent('1 in Frenzy')
    expect(callout).toHaveTextContent(
      'Bash, Double Throw, Iron Skin, Howl, Shout, Taunt, Increased Stamina and Increased Speed',
    )
    expect(callout).toHaveTextContent(
      'The 8 Nightmare and Hell quest points are saved for the Endgame page',
    )

    const actions = screen.getByRole('region', { name: 'Do this at level 24' })
    expect(within(actions).getAllByRole('listitem').map((item) => item.textContent)).toEqual(
      page.actions,
    )
    expect(
      within(actions).getByText(
        'Use the free Akara respec to reallocate 27 skill points: Mace Mastery 10, Double Swing 8, Frenzy 1, Bash 1, Double Throw 1, Iron Skin 1, Howl 1, Shout 1, Taunt 1, Increased Stamina 1, Increased Speed 1.',
      ),
    ).toBeInTheDocument()
    expect(
      within(actions).getByText(
        'Use the free respec to reallocate 115 stat points: 89 points into Vitality and 15 into Dexterity and 11 into Strength.',
      ),
    ).toBeInTheDocument()
    expect(
      within(actions).getByText(
        'Equip the teleport-charge staff you shopped from Malah on weapon swap.',
      ),
    ).toBeInTheDocument()
    expect(within(actions).queryByText(/^Complete Akara respec/)).not.toBeInTheDocument()

    expect(
      screen.getByText('27 skill points at the level 24 respec, 27 spent so far.'),
    ).toBeInTheDocument()
    expect(
      screen.getByText(
        'Respec stat plan: 115 points total (Strength 11, Dexterity 15, Vitality 89).',
      ),
    ).toBeInTheDocument()
    expect(page.statPoints.total).toBe(5)
    expect(page.statPoints.respecTotal).toBe(115)

    const statsSection = section('Stats')
    expect(
      within(statsSection).queryByRole('heading', { level: 3, name: 'Points spent this level' }),
    ).not.toBeInTheDocument()
    const spentSoFar = statBox('Points spent so far')
    expect(within(spentSoFar).getByText('Strength 11')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Dexterity 15')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Vitality 89')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Energy 0')).toBeInTheDocument()
    const charStats = statBox('Character stats')
    expect(within(charStats).getByText('Strength 41')).toBeInTheDocument()
    expect(within(charStats).getByText('Dexterity 35')).toBeInTheDocument()
    expect(within(charStats).getByText('Vitality 114')).toBeInTheDocument()
    expect(within(charStats).getByText('Energy 10')).toBeInTheDocument()
    expect(screen.getByText(page.statRuleNote ?? '')).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 3, name: 'Why these stats' })).toBeInTheDocument()

    expect(screen.getByText('Mace Mastery 10')).toBeInTheDocument()
    expect(screen.getByText('Double Swing 8')).toBeInTheDocument()
    expect(screen.getByText('Frenzy 1')).toBeInTheDocument()
    expect(screen.getByText('Bash 1')).toBeInTheDocument()
    expect(screen.getByText('Double Throw 1')).toBeInTheDocument()
    expect(screen.getByText('Howl 1')).toBeInTheDocument()
    expect(screen.getByText('Shout 1')).toBeInTheDocument()
    expect(screen.getByText('Taunt 1')).toBeInTheDocument()
    expect(screen.getByText('Increased Stamina 1')).toBeInTheDocument()
    expect(screen.getByText('Increased Speed 1')).toBeInTheDocument()

    const gearSection = section('Gear at this level')
    expect(
      within(gearSection).getByText(
        'Requirement: Battle Staff 0 Str / no Dex; Teleport charges require level 24',
      ),
    ).toBeInTheDocument()
    expect(
      within(gearSection).getByText('Level 25: Strength in a 2-socket Flail'),
    ).toBeInTheDocument()
    expect(within(gearSection).getByText('Level 27: Lore in a 2-socket Cap')).toBeInTheDocument()

    const gearGuideHeading = screen.getByRole('heading', {
      level: 2,
      name: page.gearGuide.title,
    })
    const gearGuideFold = gearGuideHeading.closest('details')
    if (!gearGuideFold) throw new Error('Missing level 24 gear guide fold')
    expect(gearGuideFold).not.toHaveAttribute('open')
    expect((gearGuideFold as HTMLDetailsElement).open).toBe(false)

    for (const name of ['Notes', 'Shop', 'Quests']) {
      const heading = screen.getByRole('heading', { level: 2, name })
      expect(
        heading.compareDocumentPosition(gearGuideHeading) & Node.DOCUMENT_POSITION_FOLLOWING,
        `level 24 gear guide comes after ${name}`,
      ).toBeTruthy()
    }

    const { top, bottom } = navigationBars()
    expect(within(top).getByRole('button', { name: 'Previous level' })).toBeEnabled()
    expect(within(top).getByRole('button', { name: 'Next level' })).toBeEnabled()
    expect(within(bottom).getByRole('button', { name: 'Previous: Level 23' })).toBeEnabled()
    expect(within(bottom).getByRole('button', { name: 'Next: Level 25' })).toBeEnabled()
  })

  it('renders level 75 with 78 skill points, 375 stat points, final character stats and Endgame navigation', () => {
    const page = resolveBuildLevel(requireFrenzy(), 75)
    const onNavigate = renderDetail(75)

    expect(screen.getByText(`Level 75 of 75 · ${page.phase.title}`)).toBeInTheDocument()
    expect(page.phase.title).toBe('Hell Acts 3 to 5 and farming')
    const actions = screen.getByRole('region', { name: 'Do this at level 75' })
    expect(within(actions).getAllByRole('listitem').map((item) => item.textContent)).toEqual(
      page.actions,
    )
    expect(
      within(actions).getByText('Put 1 skill point into Double Swing.'),
    ).toBeInTheDocument()
    expect(within(actions).getByText('Put all 5 stat points into Vitality.')).toBeInTheDocument()
    expect(
      within(actions).getByText(
        'Optional: Carry a Barbarian Hellfire Torch when it is affordable.',
      ),
    ).toBeInTheDocument()
    expect(
      within(actions).getByText(
        'Optional: Carry Bone Break when you want to damage physical immunes yourself.',
      ),
    ).toBeInTheDocument()

    expect(screen.getByText('1 skill point this level, 78 spent so far.')).toBeInTheDocument()
    for (const [skill, points] of Object.entries(page.skillTotals)) {
      expect(screen.getByText(`${skill} ${points}`), `level 75 total ${skill}`).toBeInTheDocument()
    }
    expect(screen.getByText('Frenzy 19')).toBeInTheDocument()
    expect(screen.getByText('Mace Mastery 19')).toBeInTheDocument()
    expect(screen.getByText('Battle Orders 14')).toBeInTheDocument()
    expect(screen.getByText('Double Swing 15')).toBeInTheDocument()

    const levelBox = statBox('Points spent this level')
    expect(within(levelBox).getByText('Vitality +5')).toBeInTheDocument()
    const spentSoFar = statBox('Points spent so far')
    expect(within(spentSoFar).getByText('Strength 60')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Dexterity 53')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Vitality 262')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Energy 0')).toBeInTheDocument()
    const charStats = statBox('Character stats')
    expect(within(charStats).getByText('Strength 90')).toBeInTheDocument()
    expect(within(charStats).getByText('Dexterity 73')).toBeInTheDocument()
    expect(within(charStats).getByText('Vitality 287')).toBeInTheDocument()
    expect(within(charStats).getByText('Energy 10')).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 3, name: 'Why these stats' })).toBeInTheDocument()

    const gearSection = section('Gear at this level')
    expect(
      within(gearSection).getByText(
        'Requirement: Charms have no Strength or Dexterity requirement; Hellfire Torch requires level 75',
      ),
    ).toBeInTheDocument()
    expect(
      within(gearSection).getByText(
        'Requirement: Charms have no Strength or Dexterity requirement; Bone Break requires level 75',
      ),
    ).toBeInTheDocument()

    const gearGuideHeading = screen.getByRole('heading', {
      level: 2,
      name: page.gearGuide.title,
    })
    const gearGuideFold = gearGuideHeading.closest('details')
    if (!gearGuideFold) throw new Error('Missing level 75 gear guide fold')
    expect(gearGuideFold).not.toHaveAttribute('open')
    expect((gearGuideFold as HTMLDetailsElement).open).toBe(false)
    for (const name of ['Notes', 'Farm', 'Shop']) {
      const heading = screen.getByRole('heading', { level: 2, name })
      expect(
        heading.compareDocumentPosition(gearGuideHeading) & Node.DOCUMENT_POSITION_FOLLOWING,
        `level 75 gear guide comes after ${name}`,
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
      buildId: 'frenzy-barbarian-sc',
      level: 'endgame',
    })
  })

  it('renders the Frenzy Barbarian endgame page with collapsed gear guide and boundary navigation', () => {
    const build = requireFrenzy()
    const page = resolveBuildEndgame(build)
    const onNavigate = renderDetail('endgame')

    expect(screen.getByRole('status')).toHaveTextContent('Endgame · Level 75+')
    expect(
      screen.getByRole('heading', { level: 1, name: 'Frenzy Barbarian' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: 'Endgame' })).toBeInTheDocument()
    expect(screen.getByText(page.endgame.summary)).toBeInTheDocument()
    expect(screen.getByText(page.endgame.skillPlan.currentAt75)).toBeInTheDocument()
    expect(screen.getByText(page.endgame.skillPlan.remaining)).toBeInTheDocument()
    expect(screen.getByText(page.endgame.skillPlan.remaining)).toHaveTextContent(
      '8 Nightmare and Hell quest skill points',
    )
    expect(screen.getByText(page.endgame.skillPlan.remaining)).toHaveTextContent(
      'finish Frenzy 19 to 20 (+1), Mace Mastery 19 to 20 (+1) and Battle Orders 14 to 20 (+6)',
    )
    expect(screen.getByText(page.endgame.skillPlan.remaining)).toHaveTextContent(
      'finish Double Swing 15 to 20 (+5), then take Stun 1, Concentrate 1 and Berserk to 17 (+19: 1 + 1 + 17)',
    )
    expect(screen.getByText(page.endgame.skillPlan.remaining)).toHaveTextContent(
      '10 Nightmare and Hell Lam Esen stat points (5 per difficulty)',
    )

    const statTargets = section('Stat targets')
    for (const stat of ['Strength', 'Dexterity', 'Vitality', 'Energy']) {
      expect(within(statTargets).getByRole('heading', { level: 3, name: stat })).toBeInTheDocument()
    }
    expect(statTargets).toHaveTextContent(page.endgame.statTargets[2].target)
    expect(statTargets).toHaveTextContent('287 at 75 with 375 allocated points')

    const gearSection = section('Gear')
    expect(
      within(gearSection).getAllByText(
        /Requirement: Phase Blade 25 Str \/ 136 Dex \/ level 54; Grief requires level 59/,
      ).length,
    ).toBeGreaterThan(0)
    expect(
      within(gearSection).getAllByText(
        /Requirement: Archon Plate 103 Str \/ level 63; Fortitude requires level 59/,
      ).length,
    ).toBeGreaterThan(0)
    expect(
      within(gearSection).getAllByText(
        /Requirement: Mage Plate 55 Str \/ level 25; Enigma requires level 65/,
      ).length,
    ).toBeGreaterThan(0)
    expect(
      within(gearSection).getAllByText(
        /Requirement: Slayer Guard 118 Str \/ level 40; Arreat's Face requires level 42/,
      ).length,
    ).toBeGreaterThan(0)

    const mercenary = section('Mercenary')
    expect(mercenary).toHaveTextContent(page.endgame.mercenary.choice)
    expect(mercenary).toHaveTextContent(page.endgame.mercenary.note)
    expect(mercenary).toHaveTextContent(page.endgame.mercenary.differenceNote ?? '')
    expect(
      within(mercenary).getAllByText(
        /Requirement: Thresher 152 Str \/ 118 Dex \/ level 53; The Reaper's Toll requires level 75/,
      ).length,
    ).toBeGreaterThan(0)

    const breakpointsSection = section('Breakpoints')
    expect(breakpointsSection).toHaveTextContent('Aim for at least 27% FHR.')
    expect(breakpointsSection).toHaveTextContent('Aim for at least 63% FCR on weapon swap.')
    expect(breakpointsSection).toHaveTextContent(
      'Frenzy V inc = 70 + SIAS + EIAS - WSM per weapon',
    )
    expect(breakpointsSection).toHaveTextContent('Phase Blade -30')

    const farmingHeading = screen.getByRole('heading', { level: 2, name: 'Farming spots' })
    const notesHeading = screen.getByRole('heading', { level: 2, name: 'Notes' })
    const gearGuideHeading = screen.getByRole('heading', {
      level: 2,
      name: page.gearGuide.title,
    })
    expect(
      farmingHeading.compareDocumentPosition(notesHeading) & Node.DOCUMENT_POSITION_FOLLOWING,
      'endgame Notes comes after Farming spots',
    ).toBeTruthy()
    expect(
      notesHeading.compareDocumentPosition(gearGuideHeading) & Node.DOCUMENT_POSITION_FOLLOWING,
      'endgame gear guide comes after Notes',
    ).toBeTruthy()

    const gearGuideFold = gearGuideHeading.closest('details')
    if (!gearGuideFold) throw new Error('Missing endgame gear guide fold')
    expect(gearGuideFold).not.toHaveAttribute('open')
    expect((gearGuideFold as HTMLDetailsElement).open).toBe(false)
    expect(within(gearGuideFold).getByText(page.gearGuide.hint)).toBeInTheDocument()
    expect(within(gearGuideFold).getByText(page.gearGuide.intro)).toBeInTheDocument()
    expect(
      within(gearGuideFold).getByRole('heading', {
        level: 3,
        name: 'Which maces, swords, axes and gear to keep',
      }),
    ).toBeInTheDocument()
    expect(within(gearGuideFold).getByText(page.gearGuide.keep[0])).toBeInTheDocument()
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
      buildId: 'frenzy-barbarian-sc',
      level: 75,
    })
  })
})

describe('BuildDetail Frenzy Barbarian navigation and fallbacks', () => {
  it('navigates between levels with buttons and keyboard, stopping at level 1 and endgame', () => {
    const onNavigate = renderDetail(1)
    const { bottom } = navigationBars()
    fireEvent.click(within(bottom).getByRole('button', { name: 'Next: Level 2' }))
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'frenzy-barbarian-sc',
      level: 2,
    })

    onNavigate.mockClear()
    fireEvent.keyDown(window, { key: 'ArrowLeft' })
    expect(onNavigate).not.toHaveBeenCalled()
    fireEvent.keyDown(window, { key: 'ArrowRight' })
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'frenzy-barbarian-sc',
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
      buildId: 'frenzy-barbarian-sc',
      level: 75,
    })
  })

  it('jumps to chosen Frenzy Barbarian levels and endgame from the picker', () => {
    const onNavigate = renderDetail(1)
    const picker = screen.getByLabelText('Level') as HTMLSelectElement
    expect(picker.value).toBe('1')

    fireEvent.change(picker, { target: { value: '24' } })
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'frenzy-barbarian-sc',
      level: 24,
    })
    onNavigate.mockClear()
    fireEvent.change(picker, { target: { value: '75' } })
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'frenzy-barbarian-sc',
      level: 75,
    })
    onNavigate.mockClear()
    fireEvent.change(picker, { target: { value: 'endgame' } })
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'frenzy-barbarian-sc',
      level: 'endgame',
    })
  })

  it('falls back to level 1 for invalid levels and shows unavailable or unknown build notices', () => {
    renderDetail(999)
    expect(screen.getByRole('heading', { level: 2, name: 'Level 1' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { level: 2, name: 'Level 75' })).not.toBeInTheDocument()
    cleanup()

    renderDetail(1, { version: 'd2r' })
    expect(
      screen.getByRole('heading', { level: 1, name: 'Frenzy Barbarian' }),
    ).toBeInTheDocument()
    expect(screen.getByText('D2R')).toBeInTheDocument()
    cleanup()

    const lodNavigate = renderDetail(24, { version: 'lod' })
    expect(screen.getByText('This build is not available in LoD.')).toBeInTheDocument()
    const back = screen.getByRole('link', { name: 'Back to builds' })
    expect(back).toHaveAttribute('href', '#/lod/builds')
    fireEvent.click(back)
    expect(lodNavigate).toHaveBeenCalledWith({ kind: 'builds', version: 'lod' })
    cleanup()

    renderDetail(undefined, { buildId: 'not-a-build' })
    expect(screen.getByText('That build is not in this guide.')).toBeInTheDocument()
    expect(
      screen.queryByRole('heading', { level: 1, name: 'Frenzy Barbarian' }),
    ).not.toBeInTheDocument()
  })

  it('parses Frenzy Barbarian routes and falls back for invalid levels and unknown ids', () => {
    expect(parseRoute('#/d2r/builds/frenzy-barbarian-sc')).toEqual({
      kind: 'build',
      version: 'd2r',
      buildId: 'frenzy-barbarian-sc',
    })
    expect(parseRoute('#/d2r-rotw/builds/frenzy-barbarian-sc/24')).toEqual({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'frenzy-barbarian-sc',
      level: 24,
    })
    expect(parseRoute('#/d2r-rotw/builds/frenzy-barbarian-sc/endgame')).toEqual({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'frenzy-barbarian-sc',
      level: 'endgame',
    })
    expect(parseRoute('#/d2r/builds/FRENZY-BARBARIAN-SC/75')).toEqual({
      kind: 'build',
      version: 'd2r',
      buildId: 'frenzy-barbarian-sc',
      level: 75,
    })
    for (const invalid of ['0', '76', 'abc', '2.5', '-1']) {
      expect(parseRoute(`#/d2r/builds/frenzy-barbarian-sc/${invalid}`)).toEqual({
        kind: 'build',
        version: 'd2r',
        buildId: 'frenzy-barbarian-sc',
      })
    }
    expect(parseRoute('#/d2r/builds/not-a-build')).toEqual({
      kind: 'builds',
      version: 'd2r',
    })
    expect(parseRoute('#/lod/builds/frenzy-barbarian-sc')).toEqual({
      kind: 'builds',
      version: 'lod',
    })
  })
})
