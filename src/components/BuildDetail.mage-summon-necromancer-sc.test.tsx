import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { BuildDetail } from './BuildDetail'
import { findBuildById, resolveBuildEndgame, resolveBuildLevel } from '../data/builds'
import { parseRoute } from '../lib/route'
import type { VersionId } from '../lib/version'

function requireMageNecromancer() {
  const build = findBuildById('mage-summon-necromancer-sc')
  if (!build) throw new Error('Missing mage-summon-necromancer-sc build')
  return build
}

function renderDetail(
  level: number | 'endgame' | undefined,
  options?: { version?: VersionId; buildId?: string },
) {
  const onNavigate = vi.fn()
  const version = options?.version ?? 'd2r-rotw'
  const buildId = options?.buildId ?? 'mage-summon-necromancer-sc'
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

describe('BuildDetail mage summon necromancer pages', () => {
  it('renders level 1 with Softcore identity, first actions, Necromancer base stats and a collapsed gear guide', () => {
    const build = requireMageNecromancer()
    const page = resolveBuildLevel(build, 1)
    const onNavigate = renderDetail(undefined)

    expect(
      screen.getByRole('heading', { level: 1, name: 'Mage Summon Necromancer' }),
    ).toBeInTheDocument()
    expect(screen.getByText('Necromancer')).toBeInTheDocument()
    expect(screen.getByText('Softcore')).toBeInTheDocument()
    expect(screen.getByText('D2R · Reign of the Warlock')).toBeInTheDocument()
    expect(screen.getByText(build.summary)).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: 'Level 1' })).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('Level 1 of 75')
    expect(screen.getByText('Act 1 Normal and the Den of Evil')).toBeInTheDocument()
    expect(
      screen.getByText('This stretch: Act 1 Normal and the Den of Evil (levels 1-5)'),
    ).toBeInTheDocument()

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

    expect(screen.getByText('Level 2: +skills wand in a Wand')).toBeInTheDocument()
    expect(
      screen.getByText('Level 3: +skills necromancer head in a Preserved Head'),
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
      within(gearGuideFold).getByRole('heading', {
        level: 3,
        name: page.gearGuide.keepTitle,
      }),
    ).toBeInTheDocument()
    expect(within(gearGuideFold).getByText(page.gearGuide.keep[0])).toBeInTheDocument()
    expect(
      within(gearGuideFold).getByRole('heading', {
        level: 3,
        name: /^\+skills first/,
      }),
    ).toBeInTheDocument()

    const back = screen.getByRole('link', { name: 'Back to builds' })
    expect(back).toHaveAttribute('href', '#/d2r-rotw/builds')

    const { top, bottom } = navigationBars()
    expect(within(top).getByRole('button', { name: 'Previous level' })).toBeDisabled()
    expect(within(top).getByRole('button', { name: 'Next level' })).toBeEnabled()
    expect(within(bottom).getByRole('button', { name: 'Next: Level 2' })).toBeEnabled()
    expect(screen.getAllByRole('option')).toHaveLength(76)
    expect(onNavigate).not.toHaveBeenCalled()
  })

  it('renders level 25 with the Lam Esen stat points, actions and quest reminder', () => {
    const page = resolveBuildLevel(requireMageNecromancer(), 25)
    renderDetail(25)

    expect(screen.getByText(`Level 25 of 75 · ${page.phase.title}`)).toBeInTheDocument()
    const actions = screen.getByRole('region', { name: 'Do this at level 25' })
    expect(within(actions).getAllByRole('listitem').map((item) => item.textContent)).toEqual(
      page.actions,
    )
    expect(within(actions).getByText('Put 1 skill point into Summon Resist.')).toBeInTheDocument()
    expect(within(actions).getByText('Put 10 stat points into Vitality.')).toBeInTheDocument()
    expect(
      within(actions).getByText(
        'Make Spirit in a 4-socket Crystal Sword or Broad Sword when the runes and base are ready.',
      ),
    ).toBeInTheDocument()

    const spentThisLevel = statBox('Points spent this level')
    expect(within(spentThisLevel).getByText('Vitality +10')).toBeInTheDocument()

    const spentSoFar = statBox('Points spent so far')
    expect(within(spentSoFar).getByText('Strength 10')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Dexterity 0')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Vitality 115')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Energy 0')).toBeInTheDocument()

    const charStats = statBox('Character stats')
    expect(within(charStats).getByText('Strength 25')).toBeInTheDocument()
    expect(within(charStats).getByText('Dexterity 25')).toBeInTheDocument()
    expect(within(charStats).getByText('Vitality 130')).toBeInTheDocument()
    expect(within(charStats).getByText('Energy 25')).toBeInTheDocument()

    expect(
      screen.getByRole('heading', { level: 3, name: /^Lam Esen's Tome/ }),
    ).toBeInTheDocument()
    expect(
      screen.getByText('Act 3 · Reward: +5 stat points, put into Vitality.'),
    ).toBeInTheDocument()

    const { bottom } = navigationBars()
    expect(within(bottom).getByRole('button', { name: 'Previous: Level 24' })).toBeEnabled()
    expect(within(bottom).getByRole('button', { name: 'Next: Level 26' })).toBeEnabled()
  })

  it('renders level 75 with the 78-point tree, 375 stats and Endgame navigation', () => {
    const build = requireMageNecromancer()
    const page = resolveBuildLevel(build, 75)
    const onNavigate = renderDetail(75)

    expect(screen.getByText(`Level 75 of 75 · ${page.phase.title}`)).toBeInTheDocument()
    const actions = screen.getByRole('region', { name: 'Do this at level 75' })
    expect(within(actions).getAllByRole('listitem').map((item) => item.textContent)).toEqual(
      page.actions,
    )
    expect(within(actions).getByText(/^Use the free Akara respec to reallocate 78 skill points:/)).toBeInTheDocument()
    expect(
      within(actions).getByText(
        'Use the free respec to reallocate 375 stat points: 342 points into Vitality and 33 into Strength.',
      ),
    ).toBeInTheDocument()
    expect(
      within(actions).getByText(
        "Carry Bone Break, Flame Rift, Hellfire Torch, Annihilus and Gheed's Fortune as you find them.",
      ),
    ).toBeInTheDocument()

    const callout = screen.getByRole('note', { name: 'Respec callout' })
    expect(callout).toHaveTextContent('Respec at level 75')
    expect(callout).toHaveTextContent(
      "Use Akara's free respec: 78 skill points and 375 stat points.",
    )
    expect(callout).toHaveTextContent('No respec is needed on the default path')
    expect(callout).toHaveTextContent(
      'The 78 spendable on-page points are 74 level-up points plus the 4 Normal quest points',
    )
    expect(callout).toHaveTextContent(
      'the free starting Raise Skeleton adds 1 rank for 79 total ranks and 79 allocated including the free start',
    )

    expect(screen.getByText('78 skill points at the level 75 respec, 78 spent so far.')).toBeInTheDocument()
    for (const [skill, points] of Object.entries(page.skillTotals)) {
      expect(screen.getByText(`${skill} ${points}`)).toBeInTheDocument()
    }
    expect(page.skillTotal).toBe(78)

    expect(
      screen.getByText('Respec stat plan: 375 points total (Strength 33, Vitality 342).'),
    ).toBeInTheDocument()
    expect(
      screen.queryByRole('heading', { level: 3, name: 'Points spent this level' }),
    ).not.toBeInTheDocument()
    const spentSoFar = statBox('Points spent so far')
    expect(within(spentSoFar).getByText('Strength 33')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Dexterity 0')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Vitality 342')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Energy 0')).toBeInTheDocument()
    const charStats = statBox('Character stats')
    expect(within(charStats).getByText('Strength 48')).toBeInTheDocument()
    expect(within(charStats).getByText('Dexterity 25')).toBeInTheDocument()
    expect(within(charStats).getByText('Vitality 357')).toBeInTheDocument()
    expect(within(charStats).getByText('Energy 25')).toBeInTheDocument()

    const gearGuide = screen
      .getByRole('heading', { level: 2, name: page.gearGuide.title })
      .closest('details')
    if (!gearGuide) throw new Error('Missing level 75 gear guide fold')
    expect(gearGuide).not.toHaveAttribute('open')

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
      buildId: 'mage-summon-necromancer-sc',
      level: 'endgame',
    })
    expect(screen.getAllByRole('option')).toHaveLength(76)
  })

  it('renders the endgame page with skill plan, gear, mercenary, breakpoints, notes and boundary navigation', () => {
    const build = requireMageNecromancer()
    const page = resolveBuildEndgame(build)
    const onNavigate = renderDetail('endgame')

    expect(screen.getByRole('status')).toHaveTextContent('Endgame · Level 75+')
    expect(
      screen.getByRole('heading', { level: 1, name: 'Mage Summon Necromancer' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: 'Endgame' })).toBeInTheDocument()
    expect(screen.getByText(page.endgame.summary)).toBeInTheDocument()
    expect(screen.getByText(page.endgame.skillPlan.currentAt75)).toBeInTheDocument()
    expect(screen.getByText(page.endgame.skillPlan.finalTarget)).toBeInTheDocument()
    expect(screen.getByText(page.endgame.skillPlan.remaining)).toBeInTheDocument()
    expect(screen.getByText(page.endgame.skillPlan.differenceNote ?? '')).toBeInTheDocument()

    const statTargetsSection = screen
      .getByRole('heading', { level: 2, name: 'Stat targets' })
      .closest('section')
    if (!statTargetsSection) throw new Error('Missing stat targets section')
    for (const target of page.endgame.statTargets) {
      expect(within(statTargetsSection).getByText(target.target)).toBeInTheDocument()
      expect(within(statTargetsSection).getByText(target.note)).toBeInTheDocument()
    }

    const mercenarySection = screen
      .getByRole('heading', { level: 2, name: 'Mercenary' })
      .closest('section')
    if (!mercenarySection) throw new Error('Missing mercenary section')
    expect(mercenarySection).toHaveTextContent(page.endgame.mercenary.choice)
    expect(mercenarySection).toHaveTextContent(page.endgame.mercenary.note)
    expect(
      within(mercenarySection).getByRole('heading', { level: 3, name: 'Mercenary weapon' }),
    ).toBeInTheDocument()
    expect(
      within(mercenarySection).getByRole('heading', { level: 3, name: 'Mercenary armor' }),
    ).toBeInTheDocument()
    expect(
      within(mercenarySection).getByRole('heading', { level: 3, name: 'Mercenary helmet' }),
    ).toBeInTheDocument()

    expect(screen.getByRole('heading', { level: 3, name: 'Weapon' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 3, name: 'Body armor' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 3, name: 'Weapon swap' })).toBeInTheDocument()

    const breakpointsSection = screen
      .getByRole('heading', { level: 2, name: 'Breakpoints' })
      .closest('section')
    if (!breakpointsSection) throw new Error('Missing breakpoints section')
    expect(breakpointsSection).toHaveTextContent('75% for realistic Softcore; 125% for endgame.')
    expect(breakpointsSection).toHaveTextContent('56% first, then 86% for endgame.')
    expect(breakpointsSection).toHaveTextContent('No Softcore target; early breakpoints are optional.')
    expect(breakpointsSection).toHaveTextContent('8 mages at slvl 20, 9 at 21-23, 10 at 24-26')
    expect(breakpointsSection).toHaveTextContent(
      '63% FCR and 86% FHR if you use an Act 3 Lightning mercenary.',
    )
    expect(
      within(breakpointsSection).getByRole('heading', { level: 3, name: 'Faster Cast Rate (FCR)' }),
    ).toBeInTheDocument()
    expect(
      within(breakpointsSection).getByRole('heading', {
        level: 3,
        name: 'Mage count and hidden missile level',
      }),
    ).toBeInTheDocument()
    expect(
      within(breakpointsSection).getByRole('heading', {
        level: 3,
        name: 'Act 3 mercenary FCR and FHR',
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
    expect(within(top).getByRole('button', { name: 'Previous level' })).toBeEnabled()
    expect(within(top).getByRole('button', { name: 'Next level' })).toBeDisabled()
    expect(within(bottom).getByRole('button', { name: 'Next level' })).toBeDisabled()
    const bottomPrevious = within(bottom).getByRole('button', { name: 'Previous: Level 75' })
    expect(bottomPrevious).toBeEnabled()
    fireEvent.click(bottomPrevious)
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'mage-summon-necromancer-sc',
      level: 75,
    })
    expect((screen.getByLabelText('Level') as HTMLSelectElement).value).toBe('endgame')
  })
})

describe('BuildDetail mage summon necromancer navigation and fallbacks', () => {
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
      buildId: 'mage-summon-necromancer-sc',
      level: 2,
    })

    onNavigate.mockClear()
    fireEvent.keyDown(window, { key: 'ArrowLeft' })
    expect(onNavigate).not.toHaveBeenCalled()
    fireEvent.keyDown(window, { key: 'ArrowRight' })
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'mage-summon-necromancer-sc',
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
      buildId: 'mage-summon-necromancer-sc',
      level: 75,
    })
  })

  it('jumps to chosen levels and endgame from the picker', () => {
    const onNavigate = renderDetail(1)
    const picker = screen.getByLabelText('Level') as HTMLSelectElement
    expect(picker.value).toBe('1')
    expect(screen.getAllByRole('option')).toHaveLength(76)

    fireEvent.change(picker, { target: { value: '25' } })
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'mage-summon-necromancer-sc',
      level: 25,
    })
    onNavigate.mockClear()
    fireEvent.change(picker, { target: { value: '75' } })
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'mage-summon-necromancer-sc',
      level: 75,
    })
    onNavigate.mockClear()
    fireEvent.change(picker, { target: { value: 'endgame' } })
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'mage-summon-necromancer-sc',
      level: 'endgame',
    })
  })

  it('renders in D2R as well as RotW', () => {
    renderDetail(75, { version: 'd2r' })
    expect(screen.getByRole('heading', { level: 1, name: 'Mage Summon Necromancer' })).toBeInTheDocument()
    expect(screen.getByText('D2R')).toBeInTheDocument()
    const callout = screen.getByRole('note', { name: 'Respec callout' })
    expect(callout).toHaveTextContent('Respec at level 75')
    expect(callout).toHaveTextContent(
      "Use Akara's free respec: 78 skill points and 375 stat points.",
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
      screen.queryByRole('heading', { level: 1, name: 'Mage Summon Necromancer' }),
    ).not.toBeInTheDocument()
  })

  it('parses mage summon necromancer routes and falls back for invalid levels and unknown ids', () => {
    expect(parseRoute('#/d2r/builds/mage-summon-necromancer-sc')).toEqual({
      kind: 'build',
      version: 'd2r',
      buildId: 'mage-summon-necromancer-sc',
    })
    expect(parseRoute('#/d2r-rotw/builds/mage-summon-necromancer-sc/75')).toEqual({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'mage-summon-necromancer-sc',
      level: 75,
    })
    expect(parseRoute('#/d2r-rotw/builds/mage-summon-necromancer-sc/endgame')).toEqual({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'mage-summon-necromancer-sc',
      level: 'endgame',
    })
    expect(parseRoute('#/d2r/builds/MAGE-SUMMON-NECROMANCER-SC/75')).toEqual({
      kind: 'build',
      version: 'd2r',
      buildId: 'mage-summon-necromancer-sc',
      level: 75,
    })
    for (const invalid of ['0', '76', 'abc', '2.5', '-1']) {
      expect(parseRoute(`#/d2r/builds/mage-summon-necromancer-sc/${invalid}`)).toEqual({
        kind: 'build',
        version: 'd2r',
        buildId: 'mage-summon-necromancer-sc',
      })
    }
    expect(parseRoute('#/d2r/builds/not-a-build')).toEqual({
      kind: 'builds',
      version: 'd2r',
    })
    expect(parseRoute('#/lod/builds/mage-summon-necromancer-sc')).toEqual({
      kind: 'builds',
      version: 'lod',
    })
  })
})
