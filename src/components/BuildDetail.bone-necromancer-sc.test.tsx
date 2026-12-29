import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { BuildDetail } from './BuildDetail'
import { findBuildById, resolveBuildEndgame, resolveBuildLevel } from '../data/builds'
import { parseRoute } from '../lib/route'
import type { VersionId } from '../lib/version'

function requireBoneNecromancer() {
  const build = findBuildById('bone-necromancer-sc')
  if (!build) throw new Error('Missing bone-necromancer-sc build')
  return build
}

function renderDetail(
  level: number | 'endgame' | undefined,
  options?: { version?: VersionId; buildId?: string },
) {
  const onNavigate = vi.fn()
  const version = options?.version ?? 'd2r-rotw'
  const buildId = options?.buildId ?? 'bone-necromancer-sc'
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
  const heading = screen.getByRole('heading', { level: 3, name: title })
  const box = heading.closest<HTMLElement>('.build-stat-box')
  if (!box) throw new Error(`Missing ${title} stat box`)
  return box
}

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

describe('BuildDetail bone necromancer pages', () => {
  it('renders level 1 with Softcore identity, first actions, Necromancer base stats and a collapsed gear guide', () => {
    const build = requireBoneNecromancer()
    const page = resolveBuildLevel(build, 1)
    renderDetail(undefined)

    expect(screen.getByRole('heading', { level: 1, name: 'Bone Necromancer' })).toBeInTheDocument()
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

    expect(screen.getByText('No skill points at level 1 yet.')).toBeInTheDocument()
    expect(screen.getByText('No skills learned yet.')).toBeInTheDocument()

    const charStats = statBox('Character stats')
    expect(within(charStats).getByText('Strength 15')).toBeInTheDocument()
    expect(within(charStats).getByText('Dexterity 25')).toBeInTheDocument()
    expect(within(charStats).getByText('Vitality 15')).toBeInTheDocument()
    expect(within(charStats).getByText('Energy 25')).toBeInTheDocument()

    const spentThisLevel = statBox('Points spent this level')
    expect(within(spentThisLevel).getByText('No points to spend at level 1.')).toBeInTheDocument()

    const statsSection = screen
      .getByRole('heading', { level: 2, name: 'Stats' })
      .closest('section')
    if (!statsSection) throw new Error('Missing stats section at level 1')
    expect(
      within(statsSection).getByRole('heading', { level: 3, name: 'Why these stats' }),
    ).toBeInTheDocument()
    for (const item of build.statPlan.statRationale) {
      expect(statsSection).toHaveTextContent(item.why)
    }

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
        name: 'Which wands, heads and gear to keep',
      }),
    ).toBeInTheDocument()
    expect(within(gearGuideFold).getByText(page.gearGuide.keep[0])).toBeInTheDocument()

    const { top, bottom } = navigationBars()
    expect(within(top).getByRole('button', { name: 'Previous level' })).toBeDisabled()
    expect(within(top).getByRole('button', { name: 'Next level' })).toBeEnabled()
    expect(within(bottom).getByRole('button', { name: 'Next: Level 2' })).toBeEnabled()
    expect(screen.getAllByRole('option')).toHaveLength(76)
  })

  it('renders the level 27 respec with 30 skill points and 135 stat points', () => {
    const build = requireBoneNecromancer()
    const page = resolveBuildLevel(build, 27)
    renderDetail(27)

    expect(screen.getByText(`Level 27 of 75 · ${page.phase.title}`)).toBeInTheDocument()
    const callout = screen.getByRole('note', { name: 'Respec callout' })
    expect(callout).toHaveTextContent('Respec at level 27')
    expect(callout).toHaveTextContent("Use Akara's free respec: 30 skill points and 135 stat points.")
    expect(callout).toHaveTextContent('26 level-up points')
    expect(callout).toHaveTextContent('4 Normal quest points')
    expect(callout).toHaveTextContent(
      'Teeth 1, Bone Armor 1, Bone Wall 1, Corpse Explosion 10, Bone Spear 13, Bone Prison 3 and Clay Golem 1',
    )

    const actions = screen.getByRole('region', { name: 'Do this at level 27' })
    expect(within(actions).getAllByRole('listitem').map((item) => item.textContent)).toEqual(
      page.actions,
    )
    expect(
      within(actions).getByText(/^Use the free Akara respec to reallocate 30 skill points:/),
    ).toBeInTheDocument()
    expect(
      within(actions).getByText(
        'Use the free respec to reallocate 135 stat points: 93 points into Vitality and 32 into Strength and 10 into Energy.',
      ),
    ).toBeInTheDocument()
    expect(within(actions).queryByText(/^Complete Akara respec/)).not.toBeInTheDocument()

    expect(
      screen.getByText('30 skill points at the level 27 respec, 30 spent so far.'),
    ).toBeInTheDocument()
    expect(
      screen.getByText('Respec stat plan: 135 points total (Strength 32, Vitality 93, Energy 10).'),
    ).toBeInTheDocument()

    const statsSection = screen
      .getByRole('heading', { level: 2, name: 'Stats' })
      .closest('section')
    if (!statsSection) throw new Error('Missing stats section at level 27')
    expect(
      within(statsSection).queryByRole('heading', { level: 3, name: 'Points spent this level' }),
    ).not.toBeInTheDocument()
    expect(within(statsSection).queryByText(/Vitality \+/)).not.toBeInTheDocument()
    const spentSoFar = within(statsSection)
      .getByRole('heading', { level: 3, name: 'Points spent so far' })
      .closest<HTMLElement>('.build-stat-box')
    if (!spentSoFar) throw new Error('Missing Points spent so far box at level 27')
    expect(within(spentSoFar).getByText('Strength 32')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Dexterity 0')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Vitality 93')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Energy 10')).toBeInTheDocument()
    const charStats = within(statsSection)
      .getByRole('heading', { level: 3, name: 'Character stats' })
      .closest<HTMLElement>('.build-stat-box')
    if (!charStats) throw new Error('Missing Character stats box at level 27')
    expect(within(charStats).getByText('Strength 47')).toBeInTheDocument()
    expect(within(charStats).getByText('Dexterity 25')).toBeInTheDocument()
    expect(within(charStats).getByText('Vitality 108')).toBeInTheDocument()
    expect(within(charStats).getByText('Energy 35')).toBeInTheDocument()

    const gearGuide = screen
      .getByRole('heading', { level: 2, name: page.gearGuide.title })
      .closest('details')
    expect(gearGuide).not.toBeNull()
    expect(gearGuide).not.toHaveAttribute('open')

    expect(screen.getByRole('heading', { level: 3, name: /^Akara respec/ })).toBeInTheDocument()
  })

  it('renders the level 25 Normal Lam Esen stat points with the level allocation', () => {
    const page = resolveBuildLevel(requireBoneNecromancer(), 25)
    renderDetail(25)

    const actions = screen.getByRole('region', { name: 'Do this at level 25' })
    expect(within(actions).getAllByRole('listitem').map((item) => item.textContent)).toEqual(
      page.actions,
    )
    expect(within(actions).getByText('Put 10 stat points into Vitality.')).toBeInTheDocument()
    expect(
      within(actions).getByText(/^Complete Lam Esen's Tome in Act 3:/),
    ).toBeInTheDocument()

    const allocationBox = statBox('Points spent this level')
    expect(within(allocationBox).getByText('Vitality +10')).toBeInTheDocument()
    const charStats = statBox('Character stats')
    expect(within(charStats).getByText('Strength 47')).toBeInTheDocument()
    expect(within(charStats).getByText('Dexterity 25')).toBeInTheDocument()
    expect(within(charStats).getByText('Vitality 98')).toBeInTheDocument()
    expect(within(charStats).getByText('Energy 35')).toBeInTheDocument()
  })

  it('renders the collapsed gear guide after Notes, Farm and Quests on the level page', () => {
    const build = requireBoneNecromancer()
    const page = resolveBuildLevel(build, 30)
    renderDetail(30)

    const farmHeading = screen.getByRole('heading', { level: 2, name: 'Farm' })
    const questsHeading = screen.getByRole('heading', { level: 2, name: 'Quests' })
    const notesHeading = screen.getByRole('heading', { level: 2, name: 'Notes' })
    const gearGuideHeading = screen.getByRole('heading', {
      level: 2,
      name: page.gearGuide.title,
    })

    expect(
      farmHeading.compareDocumentPosition(questsHeading) & Node.DOCUMENT_POSITION_FOLLOWING,
      'Quests comes after Farm',
    ).toBeTruthy()
    expect(
      questsHeading.compareDocumentPosition(notesHeading) & Node.DOCUMENT_POSITION_FOLLOWING,
      'Notes comes after Quests',
    ).toBeTruthy()
    expect(
      notesHeading.compareDocumentPosition(gearGuideHeading) & Node.DOCUMENT_POSITION_FOLLOWING,
      'gear guide comes after Notes',
    ).toBeTruthy()
    expect(
      farmHeading.compareDocumentPosition(gearGuideHeading) & Node.DOCUMENT_POSITION_FOLLOWING,
      'gear guide comes after Farm',
    ).toBeTruthy()

    const gearGuideFold = gearGuideHeading.closest('details')
    if (!gearGuideFold) throw new Error('Missing level 30 gear guide fold')
    expect(gearGuideFold).not.toHaveAttribute('open')
    expect((gearGuideFold as HTMLDetailsElement).open).toBe(false)

    expect(screen.getByRole('heading', { level: 3, name: /^Anya/ })).toBeInTheDocument()
    expect(screen.getByText('Act 5 · Reward: +10 all resistances and portal access.')).toBeInTheDocument()
  })

  it('renders level 75 with final skill totals, character stats and Endgame navigation', () => {
    const page = resolveBuildLevel(requireBoneNecromancer(), 75)
    const onNavigate = renderDetail(75)

    expect(screen.getByText(`Level 75 of 75 · ${page.phase.title}`)).toBeInTheDocument()
    const actions = screen.getByRole('region', { name: 'Do this at level 75' })
    expect(within(actions).getAllByRole('listitem').map((item) => item.textContent)).toEqual(
      page.actions,
    )
    expect(within(actions).getByText('Put 1 skill point into Teeth.')).toBeInTheDocument()
    expect(within(actions).getByText('Put all 5 stat points into Vitality.')).toBeInTheDocument()
    expect(
      within(actions).getByText(
        "Carry Gheed's Fortune, Hellfire Torch, Annihilus and Bone Break as you find them.",
      ),
    ).toBeInTheDocument()

    expect(screen.getByText('1 skill point this level, 78 spent so far.')).toBeInTheDocument()
    expect(screen.getByText('Teeth 6')).toBeInTheDocument()
    expect(screen.getByText('Bone Armor 1')).toBeInTheDocument()
    expect(screen.getByText('Bone Wall 20')).toBeInTheDocument()
    expect(screen.getByText('Corpse Explosion 10')).toBeInTheDocument()
    expect(screen.getByText('Bone Spear 20')).toBeInTheDocument()
    expect(screen.getByText('Bone Prison 20')).toBeInTheDocument()
    expect(screen.getByText('Clay Golem 1')).toBeInTheDocument()

    const spentSoFar = statBox('Points spent so far')
    expect(within(spentSoFar).getByText('Strength 32')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Dexterity 0')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Vitality 333')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Energy 10')).toBeInTheDocument()
    const charStats = statBox('Character stats')
    expect(within(charStats).getByText('Strength 47')).toBeInTheDocument()
    expect(within(charStats).getByText('Dexterity 25')).toBeInTheDocument()
    expect(within(charStats).getByText('Vitality 348')).toBeInTheDocument()
    expect(within(charStats).getByText('Energy 35')).toBeInTheDocument()

    const gearGuide = screen
      .getByRole('heading', { level: 2, name: page.gearGuide.title })
      .closest('details')
    expect(gearGuide).not.toBeNull()
    expect(gearGuide).not.toHaveAttribute('open')

    const { top, bottom } = navigationBars()
    expect(within(top).getByRole('button', { name: 'Next level' })).toBeEnabled()
    const bottomNext = within(bottom).getByRole('button', { name: 'Next: Endgame' })
    expect(bottomNext).toBeEnabled()
    fireEvent.click(bottomNext)
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'bone-necromancer-sc',
      level: 'endgame',
    })
  })

  it('renders the bone necromancer endgame page with collapsed gear guide and boundary navigation', () => {
    const build = requireBoneNecromancer()
    const page = resolveBuildEndgame(build)
    const onNavigate = renderDetail('endgame')

    expect(screen.getByRole('status')).toHaveTextContent('Endgame · Level 75+')
    expect(screen.getByRole('heading', { level: 1, name: 'Bone Necromancer' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: 'Endgame' })).toBeInTheDocument()
    expect(screen.getByText(page.endgame.summary)).toBeInTheDocument()
    expect(screen.getByText(page.endgame.skillPlan.currentAt75)).toBeInTheDocument()
    expect(screen.getByText(page.endgame.skillPlan.finalTarget)).toBeInTheDocument()
    expect(screen.getByText(page.endgame.skillPlan.remaining)).toBeInTheDocument()

    const mercenaryHeading = screen.getByRole('heading', { level: 2, name: 'Mercenary' })
    const mercenarySection = mercenaryHeading.closest('section')
    if (!mercenarySection) throw new Error('Missing mercenary section')
    expect(mercenarySection).toHaveTextContent(
      'Act 2 Nightmare Desert Mercenary with Holy Freeze, hired from Greiz.',
    )

    const breakpointsSection = screen
      .getByRole('heading', { level: 2, name: 'Breakpoints' })
      .closest('section')
    if (!breakpointsSection) throw new Error('Missing breakpoints section')
    expect(breakpointsSection).toHaveTextContent(
      'At least 75% for the Starter kit; 125% for the Standard kit.',
    )
    expect(breakpointsSection).toHaveTextContent('At least 86% FHR.')
    expect(breakpointsSection).toHaveTextContent(
      'No Softcore target; optional breakpoints only.',
    )

    expect(screen.getByRole('heading', { level: 3, name: 'Weapon' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 3, name: 'Body armor' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 3, name: 'Weapon swap' })).toBeInTheDocument()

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
        name: 'Which wands, heads and gear to keep',
      }),
    ).toBeInTheDocument()
    expect(within(gearGuideFold).getByText(page.gearGuide.keep[0])).toBeInTheDocument()

    const farmingHeading = screen.getByRole('heading', { level: 2, name: 'Farming spots' })
    const notesHeading = screen.getByRole('heading', { level: 2, name: 'Notes' })
    expect(
      farmingHeading.compareDocumentPosition(notesHeading) & Node.DOCUMENT_POSITION_FOLLOWING,
      'endgame Notes comes after Farming spots',
    ).toBeTruthy()
    expect(
      notesHeading.compareDocumentPosition(gearGuideHeading) & Node.DOCUMENT_POSITION_FOLLOWING,
      'endgame gear guide comes after Notes',
    ).toBeTruthy()

    const { top, bottom } = navigationBars()
    expect(within(top).getByRole('button', { name: 'Next level' })).toBeDisabled()
    expect(within(bottom).getByRole('button', { name: 'Next level' })).toBeDisabled()
    const bottomPrevious = within(bottom).getByRole('button', { name: 'Previous: Level 75' })
    expect(bottomPrevious).toBeEnabled()
    fireEvent.click(bottomPrevious)
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'bone-necromancer-sc',
      level: 75,
    })
  })
})

describe('BuildDetail bone necromancer navigation and fallbacks', () => {
  it('navigates between levels with buttons and keyboard, stopping at level 1 and endgame', () => {
    const onNavigate = renderDetail(1)
    const { bottom } = navigationBars()
    fireEvent.click(within(bottom).getByRole('button', { name: 'Next: Level 2' }))
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'bone-necromancer-sc',
      level: 2,
    })

    onNavigate.mockClear()
    fireEvent.keyDown(window, { key: 'ArrowLeft' })
    expect(onNavigate).not.toHaveBeenCalled()
    fireEvent.keyDown(window, { key: 'ArrowRight' })
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'bone-necromancer-sc',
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
      buildId: 'bone-necromancer-sc',
      level: 75,
    })
  })

  it('jumps to chosen bone necromancer levels and endgame from the picker', () => {
    const onNavigate = renderDetail(1)
    const picker = screen.getByLabelText('Level') as HTMLSelectElement
    expect(picker.value).toBe('1')

    fireEvent.change(picker, { target: { value: '27' } })
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'bone-necromancer-sc',
      level: 27,
    })
    onNavigate.mockClear()
    fireEvent.change(picker, { target: { value: 'endgame' } })
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'bone-necromancer-sc',
      level: 'endgame',
    })
  })

  it('falls back to level 1 for invalid levels and shows unavailable or unknown build notices', () => {
    renderDetail(999)
    expect(screen.getByRole('heading', { level: 2, name: 'Level 1' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { level: 2, name: 'Level 75' })).not.toBeInTheDocument()
    cleanup()

    const lodNavigate = renderDetail(27, { version: 'lod' })
    expect(screen.getByText('This build is not available in LoD.')).toBeInTheDocument()
    const back = screen.getByRole('link', { name: 'Back to builds' })
    expect(back).toHaveAttribute('href', '#/lod/builds')
    fireEvent.click(back)
    expect(lodNavigate).toHaveBeenCalledWith({ kind: 'builds', version: 'lod' })

    cleanup()
    renderDetail(undefined, { buildId: 'not-a-build' })
    expect(screen.getByText('That build is not in this guide.')).toBeInTheDocument()
    expect(
      screen.queryByRole('heading', { level: 1, name: 'Bone Necromancer' }),
    ).not.toBeInTheDocument()
  })

  it('parses bone necromancer routes and falls back for invalid levels and unknown ids', () => {
    expect(parseRoute('#/d2r/builds/bone-necromancer-sc')).toEqual({
      kind: 'build',
      version: 'd2r',
      buildId: 'bone-necromancer-sc',
    })
    expect(parseRoute('#/d2r-rotw/builds/bone-necromancer-sc/27')).toEqual({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'bone-necromancer-sc',
      level: 27,
    })
    expect(parseRoute('#/d2r-rotw/builds/bone-necromancer-sc/endgame')).toEqual({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'bone-necromancer-sc',
      level: 'endgame',
    })
    expect(parseRoute('#/d2r/builds/BONE-NECROMANCER-SC/27')).toEqual({
      kind: 'build',
      version: 'd2r',
      buildId: 'bone-necromancer-sc',
      level: 27,
    })
    for (const invalid of ['0', '76', 'abc', '2.5', '-1']) {
      expect(parseRoute(`#/d2r/builds/bone-necromancer-sc/${invalid}`)).toEqual({
        kind: 'build',
        version: 'd2r',
        buildId: 'bone-necromancer-sc',
      })
    }
    expect(parseRoute('#/d2r/builds/not-a-build')).toEqual({
      kind: 'builds',
      version: 'd2r',
    })
    expect(parseRoute('#/lod/builds/bone-necromancer-sc')).toEqual({
      kind: 'builds',
      version: 'lod',
    })
  })
})
