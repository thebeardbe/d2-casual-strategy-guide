import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { BuildDetail } from './BuildDetail'
import { findBuildById, resolveBuildEndgame, resolveBuildLevel } from '../data/builds'
import { parseRoute } from '../lib/route'
import type { VersionId } from '../lib/version'

function requireWhirlwind() {
  const build = findBuildById('whirlwind-barbarian-sc')
  if (!build) throw new Error('Missing whirlwind-barbarian-sc build')
  return build
}

function renderDetail(
  level: number | 'endgame' | undefined,
  options?: { version?: VersionId; buildId?: string },
) {
  const onNavigate = vi.fn()
  const version = options?.version ?? 'd2r-rotw'
  const buildId = options?.buildId ?? 'whirlwind-barbarian-sc'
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

describe('BuildDetail Whirlwind Barbarian pages', () => {
  it('renders level 1 with Softcore identity, creation action, Barbarian base stats and a collapsed gear guide', () => {
    const build = requireWhirlwind()
    const page = resolveBuildLevel(build, 1)
    renderDetail(undefined)

    expect(
      screen.getByRole('heading', { level: 1, name: 'Whirlwind Barbarian' }),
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

    const notesHeading = screen.getByRole('heading', { level: 2, name: 'Notes' })
    expect(
      notesHeading.compareDocumentPosition(gearGuideHeading) & Node.DOCUMENT_POSITION_FOLLOWING,
      'level 1 gear guide comes after Notes',
    ).toBeTruthy()

    const { top, bottom } = navigationBars()
    expect(within(top).getByRole('button', { name: 'Previous level' })).toBeDisabled()
    expect(within(top).getByRole('button', { name: 'Next level' })).toBeEnabled()
    expect(within(bottom).getByRole('button', { name: 'Next: Level 2' })).toBeEnabled()
    expect(screen.getAllByRole('option')).toHaveLength(76)
  })

  it('renders the level 31 respec with 34 skill points and 155 stat points', () => {
    const page = resolveBuildLevel(requireWhirlwind(), 31)
    renderDetail(31)

    expect(screen.getByText(`Level 31 of 75 · ${page.phase.title}`)).toBeInTheDocument()
    expect(page.phase.title).toBe('Whirlwind comes online')

    const callout = screen.getByRole('note', { name: 'Respec callout' })
    expect(callout).toHaveTextContent('Respec at level 31')
    expect(callout).toHaveTextContent("Use Akara's free respec: 34 skill points and 155 stat points.")
    expect(callout).toHaveTextContent('34 points')
    expect(callout).toHaveTextContent('30 level-up points from levels 2 to 31')
    expect(callout).toHaveTextContent('4 Normal quest points')
    expect(callout).toHaveTextContent(
      '(Bash, Stun, Concentrate, Leap, Double Throw, Howl, Taunt, Shout and Increased Stamina)',
    )

    const actions = screen.getByRole('region', { name: 'Do this at level 31' })
    expect(within(actions).getAllByRole('listitem').map((item) => item.textContent)).toEqual(
      page.actions,
    )
    expect(
      within(actions).getByText(/^Use the free Akara respec to reallocate 34 skill points:/),
    ).toBeInTheDocument()
    expect(
      within(actions).getByText(
        'Use the free respec to reallocate 155 stat points: 129 points into Vitality and 15 into Dexterity and 11 into Strength.',
      ),
    ).toBeInTheDocument()
    expect(within(actions).queryByText(/^Complete Akara respec/)).not.toBeInTheDocument()

    expect(
      screen.getByText('34 skill points at the level 31 respec, 34 spent so far.'),
    ).toBeInTheDocument()
    expect(
      screen.getByText(
        'Respec stat plan: 155 points total (Strength 11, Dexterity 15, Vitality 129).',
      ),
    ).toBeInTheDocument()

    const statsSection = section('Stats')
    expect(
      within(statsSection).queryByRole('heading', { level: 3, name: 'Points spent this level' }),
    ).not.toBeInTheDocument()
    expect(within(statsSection).queryByText(/Vitality \+5/)).not.toBeInTheDocument()
    const spentSoFar = statBox('Points spent so far')
    expect(within(spentSoFar).getByText('Strength 11')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Dexterity 15')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Vitality 129')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Energy 0')).toBeInTheDocument()
    const charStats = statBox('Character stats')
    expect(within(charStats).getByText('Strength 41')).toBeInTheDocument()
    expect(within(charStats).getByText('Dexterity 35')).toBeInTheDocument()
    expect(within(charStats).getByText('Vitality 154')).toBeInTheDocument()
    expect(within(charStats).getByText('Energy 10')).toBeInTheDocument()
    expect(screen.getByText(page.statRuleNote ?? '')).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 3, name: 'Why these stats' })).toBeInTheDocument()

    expect(screen.getByText('Whirlwind 2')).toBeInTheDocument()
    expect(screen.getByText('Blade Mastery 10')).toBeInTheDocument()
    expect(screen.getByText('Double Swing 5')).toBeInTheDocument()
    expect(screen.getByText('Frenzy 2')).toBeInTheDocument()
    expect(screen.getByText('Battle Orders 2')).toBeInTheDocument()

    const gearSection = section('Gear at this level')
    expect(
      within(gearSection).getByText(
        'Requirement: Sallet 43 Str / level 25; Rockstopper requires level 31',
      ),
    ).toBeInTheDocument()
    expect(
      within(gearSection).getByText(
        'Requirement: Studded Leather 27 Str; Twitchthroe requires level 16',
      ),
    ).toBeInTheDocument()
    expect(
      within(gearSection).getByText('Level 35: Black in a 3-socket Flail'),
    ).toBeInTheDocument()

    const gearGuideHeading = screen.getByRole('heading', {
      level: 2,
      name: page.gearGuide.title,
    })
    const gearGuideFold = gearGuideHeading.closest('details')
    if (!gearGuideFold) throw new Error('Missing level 31 gear guide fold')
    expect(gearGuideFold).not.toHaveAttribute('open')
    expect((gearGuideFold as HTMLDetailsElement).open).toBe(false)

    const notesHeading = screen.getByRole('heading', { level: 2, name: 'Notes' })
    const farmHeading = screen.getByRole('heading', { level: 2, name: 'Farm' })
    const questsHeading = screen.getByRole('heading', { level: 2, name: 'Quests' })
    for (const heading of [notesHeading, farmHeading, questsHeading]) {
      expect(
        heading.compareDocumentPosition(gearGuideHeading) & Node.DOCUMENT_POSITION_FOLLOWING,
        `level 31 gear guide comes after ${heading.textContent}`,
      ).toBeTruthy()
    }

    const { top, bottom } = navigationBars()
    expect(within(top).getByRole('button', { name: 'Previous level' })).toBeEnabled()
    expect(within(top).getByRole('button', { name: 'Next level' })).toBeEnabled()
    expect(within(bottom).getByRole('button', { name: 'Previous: Level 30' })).toBeEnabled()
    expect(within(bottom).getByRole('button', { name: 'Next: Level 32' })).toBeEnabled()
  })

  it('renders level 75 with 78 skill points, 375 stat points, final character stats and Endgame navigation', () => {
    const page = resolveBuildLevel(requireWhirlwind(), 75)
    const onNavigate = renderDetail(75)

    expect(screen.getByText(`Level 75 of 75 · ${page.phase.title}`)).toBeInTheDocument()
    expect(page.phase.title).toBe('Hell Acts 3 to 5 and Baal')
    const actions = screen.getByRole('region', { name: 'Do this at level 75' })
    expect(within(actions).getAllByRole('listitem').map((item) => item.textContent)).toEqual(
      page.actions,
    )
    expect(within(actions).getByText('Put 1 skill point into Berserk.')).toBeInTheDocument()
    expect(within(actions).getByText('Put all 5 stat points into Vitality.')).toBeInTheDocument()
    expect(
      within(actions).getByText(
        'Optional: Carry Bone Break when you want to damage physical immunes yourself.',
      ),
    ).toBeInTheDocument()
    expect(
      within(actions).getByText(
        "Give The Reaper's Toll to your Act 2 Might mercenary when it drops.",
      ),
    ).toBeInTheDocument()

    expect(screen.getByText('1 skill point this level, 78 spent so far.')).toBeInTheDocument()
    expect(screen.getByText('Whirlwind 19')).toBeInTheDocument()
    expect(screen.getByText('Blade Mastery 20')).toBeInTheDocument()
    expect(screen.getByText('Battle Orders 15')).toBeInTheDocument()
    expect(screen.getByText('Double Swing 5')).toBeInTheDocument()
    expect(screen.getByText('Frenzy 2')).toBeInTheDocument()
    expect(screen.getByText('Find Potion 1')).toBeInTheDocument()
    expect(screen.getByText('Find Item 1')).toBeInTheDocument()
    expect(screen.getByText('Grim Ward 1')).toBeInTheDocument()
    expect(screen.getByText('Berserk 1')).toBeInTheDocument()

    const levelBox = statBox('Points spent this level')
    expect(within(levelBox).getByText('Vitality +5')).toBeInTheDocument()
    const spentSoFar = statBox('Points spent so far')
    expect(within(spentSoFar).getByText('Strength 11')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Dexterity 25')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Vitality 339')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Energy 0')).toBeInTheDocument()
    const charStats = statBox('Character stats')
    expect(within(charStats).getByText('Strength 41')).toBeInTheDocument()
    expect(within(charStats).getByText('Dexterity 45')).toBeInTheDocument()
    expect(within(charStats).getByText('Vitality 364')).toBeInTheDocument()
    expect(within(charStats).getByText('Energy 10')).toBeInTheDocument()

    const gearGuideHeading = screen.getByRole('heading', {
      level: 2,
      name: page.gearGuide.title,
    })
    const gearGuideFold = gearGuideHeading.closest('details')
    if (!gearGuideFold) throw new Error('Missing level 75 gear guide fold')
    expect(gearGuideFold).not.toHaveAttribute('open')
    expect((gearGuideFold as HTMLDetailsElement).open).toBe(false)

    const notesHeading = screen.getByRole('heading', { level: 2, name: 'Notes' })
    const farmHeading = screen.getByRole('heading', { level: 2, name: 'Farm' })
    expect(
      notesHeading.compareDocumentPosition(gearGuideHeading) & Node.DOCUMENT_POSITION_FOLLOWING,
      'level 75 gear guide comes after Notes',
    ).toBeTruthy()
    expect(
      farmHeading.compareDocumentPosition(gearGuideHeading) & Node.DOCUMENT_POSITION_FOLLOWING,
      'level 75 gear guide comes after Farm',
    ).toBeTruthy()

    const { top, bottom } = navigationBars()
    expect(within(top).getByRole('button', { name: 'Next level' })).toBeEnabled()
    const bottomNext = within(bottom).getByRole('button', { name: 'Next: Endgame' })
    expect(bottomNext).toBeEnabled()
    fireEvent.click(bottomNext)
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'whirlwind-barbarian-sc',
      level: 'endgame',
    })
  })

  it('renders the Whirlwind Barbarian endgame page with collapsed gear guide and boundary navigation', () => {
    const build = requireWhirlwind()
    const page = resolveBuildEndgame(build)
    const onNavigate = renderDetail('endgame')

    expect(screen.getByRole('status')).toHaveTextContent('Endgame · Level 75+')
    expect(
      screen.getByRole('heading', { level: 1, name: 'Whirlwind Barbarian' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: 'Endgame' })).toBeInTheDocument()
    expect(screen.getByText(page.endgame.summary)).toBeInTheDocument()
    expect(screen.getByText(page.endgame.skillPlan.currentAt75)).toBeInTheDocument()
    expect(screen.getByText(page.endgame.skillPlan.remaining)).toBeInTheDocument()
    expect(screen.getByText(page.endgame.skillPlan.remaining)).toHaveTextContent(
      '8 Nightmare and Hell quest skill points (4 per difficulty from Den of Evil, Radament and Izual)',
    )
    expect(screen.getByText(page.endgame.skillPlan.remaining)).toHaveTextContent(
      '10 Nightmare and Hell Lam Esen stat points (5 per difficulty)',
    )

    const statTargets = section('Stat targets')
    for (const stat of ['Strength', 'Dexterity', 'Vitality', 'Energy']) {
      expect(within(statTargets).getByRole('heading', { level: 3, name: stat })).toBeInTheDocument()
    }
    expect(statTargets).toHaveTextContent(page.endgame.statTargets[2].target)

    const gearSection = section('Gear')
    expect(
      within(gearSection).getAllByText(
        /Requirement: Phase Blade 25 Str \/ 136 Dex \/ level 54; Grief requires level 59/,
      ).length,
    ).toBeGreaterThan(0)
    expect(
      within(gearSection).getAllByText(
        /Requirement: Thresher 152 Str \/ 118 Dex \/ level 53; Obedience requires level 41/,
      ).length,
    ).toBeGreaterThan(0)
    expect(
      within(gearSection).getAllByText(
        /Requirement: Slayer Guard 118 Str; Arreat's Face requires level 42/,
      ).length,
    ).toBeGreaterThan(0)

    const mercenary = section('Mercenary')
    expect(mercenary).toHaveTextContent(page.endgame.mercenary.choice)
    expect(mercenary).toHaveTextContent(page.endgame.mercenary.note)
    expect(
      within(mercenary).getAllByText(
        /Requirement: Thresher 152 Str \/ 118 Dex \/ level 53; The Reaper's Toll requires level 75/,
      ).length,
    ).toBeGreaterThan(0)

    const breakpointsSection = section('Breakpoints')
    expect(breakpointsSection).toHaveTextContent(
      '4 frames is the fastest one-handed tick; hits land on frame 4 and frame 8.',
    )
    expect(breakpointsSection).toHaveTextContent(
      'Phase Blade 13% IAS for 4 frames; a -10 base 8% IAS and a 0 base 20% IAS for 5 frames.',
    )
    expect(breakpointsSection).toHaveTextContent('At least 27% FHR.')
    expect(breakpointsSection).toHaveTextContent('At least 63% FCR for buffs and Teleport.')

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
        name: 'Which swords, polearms and gear to keep',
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
      buildId: 'whirlwind-barbarian-sc',
      level: 75,
    })
  })
})

describe('BuildDetail Whirlwind Barbarian navigation and fallbacks', () => {
  it('navigates between levels with buttons and keyboard, stopping at level 1 and endgame', () => {
    const onNavigate = renderDetail(1)
    const { bottom } = navigationBars()
    fireEvent.click(within(bottom).getByRole('button', { name: 'Next: Level 2' }))
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'whirlwind-barbarian-sc',
      level: 2,
    })

    onNavigate.mockClear()
    fireEvent.keyDown(window, { key: 'ArrowLeft' })
    expect(onNavigate).not.toHaveBeenCalled()
    fireEvent.keyDown(window, { key: 'ArrowRight' })
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'whirlwind-barbarian-sc',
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
      buildId: 'whirlwind-barbarian-sc',
      level: 75,
    })
  })

  it('jumps to chosen Whirlwind Barbarian levels and endgame from the picker', () => {
    const onNavigate = renderDetail(1)
    const picker = screen.getByLabelText('Level') as HTMLSelectElement
    expect(picker.value).toBe('1')

    fireEvent.change(picker, { target: { value: '31' } })
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'whirlwind-barbarian-sc',
      level: 31,
    })
    onNavigate.mockClear()
    fireEvent.change(picker, { target: { value: 'endgame' } })
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'whirlwind-barbarian-sc',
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
      screen.getByRole('heading', { level: 1, name: 'Whirlwind Barbarian' }),
    ).toBeInTheDocument()
    expect(screen.getByText('D2R')).toBeInTheDocument()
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
      screen.queryByRole('heading', { level: 1, name: 'Whirlwind Barbarian' }),
    ).not.toBeInTheDocument()
  })

  it('parses Whirlwind Barbarian routes and falls back for invalid levels and unknown ids', () => {
    expect(parseRoute('#/d2r/builds/whirlwind-barbarian-sc')).toEqual({
      kind: 'build',
      version: 'd2r',
      buildId: 'whirlwind-barbarian-sc',
    })
    expect(parseRoute('#/d2r-rotw/builds/whirlwind-barbarian-sc/31')).toEqual({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'whirlwind-barbarian-sc',
      level: 31,
    })
    expect(parseRoute('#/d2r-rotw/builds/whirlwind-barbarian-sc/endgame')).toEqual({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'whirlwind-barbarian-sc',
      level: 'endgame',
    })
    expect(parseRoute('#/d2r/builds/WHIRLWIND-BARBARIAN-SC/75')).toEqual({
      kind: 'build',
      version: 'd2r',
      buildId: 'whirlwind-barbarian-sc',
      level: 75,
    })
    for (const invalid of ['0', '76', 'abc', '2.5', '-1']) {
      expect(parseRoute(`#/d2r/builds/whirlwind-barbarian-sc/${invalid}`)).toEqual({
        kind: 'build',
        version: 'd2r',
        buildId: 'whirlwind-barbarian-sc',
      })
    }
    expect(parseRoute('#/d2r/builds/not-a-build')).toEqual({
      kind: 'builds',
      version: 'd2r',
    })
    expect(parseRoute('#/lod/builds/whirlwind-barbarian-sc')).toEqual({
      kind: 'builds',
      version: 'lod',
    })
  })
})
