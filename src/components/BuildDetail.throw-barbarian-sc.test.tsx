import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { BuildDetail } from './BuildDetail'
import { findBuildById, resolveBuildEndgame, resolveBuildLevel } from '../data/builds'
import { parseRoute } from '../lib/route'
import type { VersionId } from '../lib/version'

function requireThrowBarbarian() {
  const build = findBuildById('throw-barbarian-sc')
  if (!build) throw new Error('Missing throw-barbarian-sc build')
  return build
}

function renderDetail(
  level: number | 'endgame' | undefined,
  options?: { version?: VersionId; buildId?: string },
) {
  const onNavigate = vi.fn()
  const version = options?.version ?? 'd2r-rotw'
  const buildId = options?.buildId ?? 'throw-barbarian-sc'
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

describe('BuildDetail Throw Barbarian pages', () => {
  it('renders level 1 with Softcore identity, creation action, Barbarian base stats, Why these stats and a collapsed gear guide', () => {
    const build = requireThrowBarbarian()
    const page = resolveBuildLevel(build, 1)
    renderDetail(undefined)

    expect(screen.getByRole('heading', { level: 1, name: 'Throw Barbarian' })).toBeInTheDocument()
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
    expect(whyStats).toHaveTextContent(build.statPlan.statRationale[1].why)
    expect(whyStats).toHaveTextContent('75% Strength and 75% Dexterity damage scaling')

    const gearSection = section('Gear at this level')
    expect(within(gearSection).getByText('Level 2: Javelin in a Javelin')).toBeInTheDocument()
    expect(
      within(gearSection).getByText('Level 9: Bloodfist in a Heavy Gloves'),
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
    expect(page.gearGuide.keepTitle).toBe('Which throwing weapons and gear to keep')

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

  it('renders the level 30 respec with 33 skill points, 150 stat points and the Anya quest action', () => {
    const page = resolveBuildLevel(requireThrowBarbarian(), 30)
    renderDetail(30)

    expect(page.phase.title).toBe('Acts 4 and 5 Normal')
    expect(screen.getByText(`Level 30 of 75 · ${page.phase.title}`)).toBeInTheDocument()
    const callout = screen.getByRole('note', { name: 'Respec callout' })
    expect(callout).toHaveTextContent('Respec at level 30')
    expect(callout).toHaveTextContent("Use Akara's free respec: 33 skill points and 150 stat points.")
    expect(callout).toHaveTextContent('29 level-up points from levels 2 to 30')
    expect(callout).toHaveTextContent('four Normal quest points')
    expect(callout).toHaveTextContent('12 Throwing Mastery, 8 Double Throw, 3 Battle Orders')
    expect(callout).toHaveTextContent('two respecs stay banked for Nightmare and Hell')

    const actions = screen.getByRole('region', { name: 'Do this at level 30' })
    expect(within(actions).getAllByRole('listitem').map((item) => item.textContent)).toEqual(
      page.actions,
    )
    expect(
      within(actions).getByText(/^Use the free Akara respec to reallocate 33 skill points:/),
    ).toBeInTheDocument()
    expect(
      within(actions).getByText(
        'Use the free respec to reallocate 150 stat points: 80 points into Vitality and 50 into Dexterity and 20 into Strength.',
      ),
    ).toBeInTheDocument()
    expect(
      within(actions).getByText(/^Complete Anya rescue in Act 5:/),
    ).toBeInTheDocument()
    expect(within(actions).queryByText(/^Complete Akara respec/)).not.toBeInTheDocument()

    expect(
      screen.getByText('33 skill points at the level 30 respec, 33 spent so far.'),
    ).toBeInTheDocument()
    expect(
      screen.getByText('Respec stat plan: 150 points total (Strength 20, Dexterity 50, Vitality 80).'),
    ).toBeInTheDocument()
    expect(page.statPoints.total).toBe(5)
    expect(page.statPoints.respecTotal).toBe(150)

    expect(screen.getByText('Bash 1')).toBeInTheDocument()
    expect(screen.getByText('Double Throw 8')).toBeInTheDocument()
    expect(screen.getByText('Throwing Mastery 12')).toBeInTheDocument()
    expect(screen.getByText('Battle Orders 3')).toBeInTheDocument()
    expect(screen.getByText('Battle Command 1')).toBeInTheDocument()
    expect(screen.getByText('Natural Resistance 1')).toBeInTheDocument()

    const statsSection = section('Stats')
    expect(
      within(statsSection).queryByRole('heading', { level: 3, name: 'Points spent this level' }),
    ).not.toBeInTheDocument()
    const spentSoFar = statBox('Points spent so far')
    expect(within(spentSoFar).getByText('Strength 20')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Dexterity 50')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Vitality 80')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Energy 0')).toBeInTheDocument()
    const charStats = statBox('Character stats')
    expect(within(charStats).getByText('Strength 50')).toBeInTheDocument()
    expect(within(charStats).getByText('Dexterity 70')).toBeInTheDocument()
    expect(within(charStats).getByText('Vitality 105')).toBeInTheDocument()
    expect(within(charStats).getByText('Energy 10')).toBeInTheDocument()
    expect(statsSection).toHaveTextContent('The level 30 respec reallocates 150 stat points')
    expect(
      within(statsSection).getByRole('heading', { level: 3, name: 'Why these stats' }),
    ).toBeInTheDocument()

    const gearSection = section('Gear at this level')
    expect(within(gearSection).getByText('Wearing now')).toBeInTheDocument()
    expect(gearSection).toHaveTextContent('Throwing Spear')
    expect(gearSection).toHaveTextContent('Lore')
    expect(gearSection).toHaveTextContent('Peace')
    expect(gearSection).toHaveTextContent('Blood gloves (crafted)')

    const gearGuideHeading = screen.getByRole('heading', {
      level: 2,
      name: page.gearGuide.title,
    })
    const gearGuideFold = gearGuideHeading.closest('details')
    if (!gearGuideFold) throw new Error('Missing level 30 gear guide fold')
    expect(gearGuideFold).not.toHaveAttribute('open')
    expect((gearGuideFold as HTMLDetailsElement).open).toBe(false)
    const farmHeading = screen.getByRole('heading', { level: 2, name: 'Farm' })
    const questsHeading = screen.getByRole('heading', { level: 2, name: 'Quests' })
    for (const heading of [farmHeading, questsHeading]) {
      expect(
        heading.compareDocumentPosition(gearGuideHeading) & Node.DOCUMENT_POSITION_FOLLOWING,
        `level 30 gear guide comes after ${heading.textContent}`,
      ).toBeTruthy()
    }

    const { top, bottom } = navigationBars()
    expect(within(top).getByRole('button', { name: 'Previous level' })).toBeEnabled()
    expect(within(top).getByRole('button', { name: 'Next level' })).toBeEnabled()
    expect(within(bottom).getByRole('button', { name: 'Previous: Level 29' })).toBeEnabled()
    expect(within(bottom).getByRole('button', { name: 'Next: Level 31' })).toBeEnabled()
  })

  it('renders level 75 with 78 skill points, 375 stat points, final character stats and Endgame navigation', () => {
    const page = resolveBuildLevel(requireThrowBarbarian(), 75)
    const onNavigate = renderDetail(75)

    expect(page.phase.title).toBe('Hell farming and keys')
    expect(screen.getByText(`Level 75 of 75 · ${page.phase.title}`)).toBeInTheDocument()
    const actions = screen.getByRole('region', { name: 'Do this at level 75' })
    expect(within(actions).getAllByRole('listitem').map((item) => item.textContent)).toEqual(
      page.actions,
    )
    expect(within(actions).getByText('Put 1 skill point into Battle Orders.')).toBeInTheDocument()
    expect(
      within(actions).getByText('Put 3 points into Dexterity and 2 into Vitality.'),
    ).toBeInTheDocument()
    expect(within(actions).getByText('Equip Warshrike in a Winged Knife.')).toBeInTheDocument()
    expect(within(actions).getByText('Equip Bone Break.')).toBeInTheDocument()

    expect(screen.getByText('1 skill point this level, 78 spent so far.')).toBeInTheDocument()
    for (const [skill, points] of Object.entries(page.skillTotals)) {
      expect(screen.getByText(`${skill} ${points}`), `level 75 total ${skill}`).toBeInTheDocument()
    }
    expect(screen.getByText('Throwing Mastery 20')).toBeInTheDocument()
    expect(screen.getByText('Double Throw 20')).toBeInTheDocument()
    expect(screen.getByText('Double Swing 19')).toBeInTheDocument()
    expect(screen.getByText('Battle Orders 10')).toBeInTheDocument()

    const levelBox = statBox('Points spent this level')
    expect(within(levelBox).getByText('Dexterity +3')).toBeInTheDocument()
    expect(within(levelBox).getByText('Vitality +2')).toBeInTheDocument()
    const spentSoFar = statBox('Points spent so far')
    expect(within(spentSoFar).getByText('Strength 95')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Dexterity 180')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Vitality 100')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Energy 0')).toBeInTheDocument()
    const charStats = statBox('Character stats')
    expect(within(charStats).getByText('Strength 125')).toBeInTheDocument()
    expect(within(charStats).getByText('Dexterity 200')).toBeInTheDocument()
    expect(within(charStats).getByText('Vitality 125')).toBeInTheDocument()
    expect(within(charStats).getByText('Energy 10')).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { level: 3, name: 'Why these stats' }),
    ).toBeInTheDocument()

    const gearSection = section('Gear at this level')
    expect(
      within(gearSection).getByText('Requirement: Winged Knife 45 Str / 142 Dex / level 75'),
    ).toBeInTheDocument()
    expect(
      within(gearSection).getByText('Requirement: level 75'),
    ).toBeInTheDocument()

    const gearGuideHeading = screen.getByRole('heading', {
      level: 2,
      name: page.gearGuide.title,
    })
    const gearGuideFold = gearGuideHeading.closest('details')
    if (!gearGuideFold) throw new Error('Missing level 75 gear guide fold')
    expect(gearGuideFold).not.toHaveAttribute('open')
    expect((gearGuideFold as HTMLDetailsElement).open).toBe(false)
    for (const heading of [
      screen.getByRole('heading', { level: 2, name: 'Notes' }),
      screen.getByRole('heading', { level: 2, name: 'Farm' }),
      screen.getByRole('heading', { level: 2, name: 'Shop' }),
    ]) {
      expect(
        heading.compareDocumentPosition(gearGuideHeading) & Node.DOCUMENT_POSITION_FOLLOWING,
        `level 75 gear guide comes after ${heading.textContent}`,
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
      buildId: 'throw-barbarian-sc',
      level: 'endgame',
    })
  })

  it('renders the Throw Barbarian endgame page with collapsed gear guide, breakpoints and boundary navigation', () => {
    const build = requireThrowBarbarian()
    const page = resolveBuildEndgame(build)
    const onNavigate = renderDetail('endgame')

    expect(screen.getByRole('status')).toHaveTextContent('Endgame · Level 75+')
    expect(screen.getByRole('heading', { level: 1, name: 'Throw Barbarian' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: 'Endgame' })).toBeInTheDocument()
    expect(screen.getByText(page.endgame.summary)).toBeInTheDocument()
    expect(screen.getByText(page.endgame.skillPlan.currentAt75)).toBeInTheDocument()
    expect(screen.getByText(page.endgame.skillPlan.remaining)).toBeInTheDocument()
    expect(page.endgame.skillPlan.remaining).toContain(
      '8 Nightmare and Hell quest skill points',
    )
    expect(page.endgame.skillPlan.remaining).toContain(
      '10 Nightmare and Hell Lam Esen stat points (5 per difficulty)',
    )

    const statTargets = section('Stat targets')
    for (const stat of ['Strength', 'Dexterity', 'Vitality', 'Energy']) {
      expect(within(statTargets).getByRole('heading', { level: 3, name: stat })).toBeInTheDocument()
    }
    expect(statTargets).toHaveTextContent(page.endgame.statTargets[1].target)
    expect(statTargets).toHaveTextContent('Throwing bases scale 75% with Dexterity')

    const gearSection = section('Gear')
    expect(
      within(gearSection).getAllByText(
        /Requirement: Winged Axe 96 Str \/ 122 Dex \/ level 68/,
      ).length,
    ).toBeGreaterThan(0)
    expect(
      within(gearSection).getAllByText(
        /Requirement: Winged Knife 45 Str \/ 142 Dex \/ level 75/,
      ).length,
    ).toBeGreaterThan(0)
    expect(
      within(gearSection).getAllByText(/Requirement: .*Fortitude requires level 59/).length,
    ).toBeGreaterThan(0)

    const mercenary = section('Mercenary')
    expect(mercenary).toHaveTextContent(page.endgame.mercenary.choice)
    expect(mercenary).toHaveTextContent(page.endgame.mercenary.note)
    expect(mercenary).toHaveTextContent(page.endgame.mercenary.differenceNote ?? '')
    expect(mercenary).toHaveTextContent(
      'Requirement: Ward Bow 72 Str / 146 Dex / level 60; Faith requires level 65',
    )

    const breakpointsSection = section('Breakpoints')
    expect(breakpointsSection).toHaveTextContent(
      'About 7.14 frames per attack with dual Lacerator and 30% IAS on the primary, dropping to about 4.48 frames with a full 50% Frenzy stack.',
    )
    expect(breakpointsSection).toHaveTextContent(
      '105% on weapon swap for 8-frame Teleport; barbarian FCR is 63% and 86% for 9 frames, 105% for 8 frames and 200% for 7 frames.',
    )
    expect(breakpointsSection).toHaveTextContent(
      '27% FHR on the Standard setup; barbarian FHR is 7% for 8 frames, 15% for 7, 27% for 6, 48% for 5, 86% for 4 and 200% for 3.',
    )
    expect(breakpointsSection).toHaveTextContent(
      '42% FBR only if you add a hardcore-style Stormshield swap; barbarian FBR is 9% for 6 frames, 20% for 5, 42% for 4 and 86% for 3.',
    )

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
        name: 'Which throwing weapons and gear to keep',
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
      buildId: 'throw-barbarian-sc',
      level: 75,
    })
  })
})

describe('BuildDetail Throw Barbarian navigation and fallbacks', () => {
  it('navigates between levels with buttons and keyboard, stopping at level 1 and endgame', () => {
    const onNavigate = renderDetail(1)
    const { bottom } = navigationBars()
    fireEvent.click(within(bottom).getByRole('button', { name: 'Next: Level 2' }))
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'throw-barbarian-sc',
      level: 2,
    })

    onNavigate.mockClear()
    fireEvent.keyDown(window, { key: 'ArrowLeft' })
    expect(onNavigate).not.toHaveBeenCalled()
    fireEvent.keyDown(window, { key: 'ArrowRight' })
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'throw-barbarian-sc',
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
      buildId: 'throw-barbarian-sc',
      level: 75,
    })
  })

  it('jumps to chosen Throw Barbarian levels and endgame from the picker', () => {
    const onNavigate = renderDetail(1)
    const picker = screen.getByLabelText('Level') as HTMLSelectElement
    expect(picker.value).toBe('1')

    fireEvent.change(picker, { target: { value: '30' } })
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'throw-barbarian-sc',
      level: 30,
    })
    onNavigate.mockClear()
    fireEvent.change(picker, { target: { value: 'endgame' } })
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'throw-barbarian-sc',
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
      screen.getByRole('heading', { level: 1, name: 'Throw Barbarian' }),
    ).toBeInTheDocument()
    expect(screen.getByText('D2R')).toBeInTheDocument()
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
      screen.queryByRole('heading', { level: 1, name: 'Throw Barbarian' }),
    ).not.toBeInTheDocument()
  })

  it('parses Throw Barbarian routes and falls back for invalid levels and unknown ids', () => {
    expect(parseRoute('#/d2r/builds/throw-barbarian-sc')).toEqual({
      kind: 'build',
      version: 'd2r',
      buildId: 'throw-barbarian-sc',
    })
    expect(parseRoute('#/d2r-rotw/builds/throw-barbarian-sc/30')).toEqual({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'throw-barbarian-sc',
      level: 30,
    })
    expect(parseRoute('#/d2r-rotw/builds/throw-barbarian-sc/endgame')).toEqual({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'throw-barbarian-sc',
      level: 'endgame',
    })
    expect(parseRoute('#/d2r/builds/THROW-BARBARIAN-SC/75')).toEqual({
      kind: 'build',
      version: 'd2r',
      buildId: 'throw-barbarian-sc',
      level: 75,
    })
    for (const invalid of ['0', '76', 'abc', '2.5', '-1']) {
      expect(parseRoute(`#/d2r/builds/throw-barbarian-sc/${invalid}`)).toEqual({
        kind: 'build',
        version: 'd2r',
        buildId: 'throw-barbarian-sc',
      })
    }
    expect(parseRoute('#/d2r/builds/not-a-build')).toEqual({
      kind: 'builds',
      version: 'd2r',
    })
    expect(parseRoute('#/lod/builds/throw-barbarian-sc')).toEqual({
      kind: 'builds',
      version: 'lod',
    })
  })
})
