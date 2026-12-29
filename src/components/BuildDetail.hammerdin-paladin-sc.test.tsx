import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { BuildDetail } from './BuildDetail'
import { findBuildById, resolveBuildEndgame, resolveBuildLevel } from '../data/builds'
import { parseRoute } from '../lib/route'
import type { VersionId } from '../lib/version'

function requireHammerdin() {
  const build = findBuildById('hammerdin-paladin-sc')
  if (!build) throw new Error('Missing hammerdin-paladin-sc build')
  return build
}

function renderDetail(
  level: number | 'endgame' | undefined,
  options?: { version?: VersionId; buildId?: string },
) {
  const onNavigate = vi.fn()
  const version = options?.version ?? 'd2r-rotw'
  const buildId = options?.buildId ?? 'hammerdin-paladin-sc'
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

function statBox(title: string, root: HTMLElement = document.body): HTMLElement {
  const box = within(root)
    .getByRole('heading', { level: 3, name: title })
    .closest<HTMLElement>('.build-stat-box')
  if (!box) throw new Error(`Missing ${title} box`)
  return box
}

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

describe('BuildDetail hammerdin paladin pages', () => {
  it('renders level 1 with Softcore identity, first actions, Paladin base stats and a collapsed gear guide', () => {
    const build = requireHammerdin()
    const page = resolveBuildLevel(build, 1)
    const onNavigate = renderDetail(undefined)

    expect(screen.getByRole('heading', { level: 1, name: 'Hammerdin Paladin' })).toBeInTheDocument()
    expect(screen.getByText('Paladin')).toBeInTheDocument()
    expect(screen.getByText('Softcore')).toBeInTheDocument()
    expect(screen.getByText('D2R · Reign of the Warlock')).toBeInTheDocument()
    expect(screen.getByText(build.summary)).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: 'Level 1' })).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('Level 1 of 75')
    expect(screen.getByText('Start in Act 1')).toBeInTheDocument()

    const actions = screen.getByRole('region', { name: 'Do this at level 1' })
    expect(
      within(actions).getByText(
        'Create the Paladin on Softcore and Normal, start Act 1 and clear the Den of Evil.',
      ),
    ).toBeInTheDocument()
    expect(within(actions).getAllByRole('listitem').map((item) => item.textContent)).toEqual(
      page.actions,
    )

    expect(screen.getByText('No skill points at level 1 yet.')).toBeInTheDocument()
    expect(screen.getByText('No skills learned yet.')).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 3, name: 'Why these stats' })).toBeInTheDocument()
    expect(screen.getByText(/Strength only unlocks gear base requirements/)).toBeInTheDocument()
    expect(screen.getByText(/Vitality is your life pool at 3 life per point/)).toBeInTheDocument()

    const charStats = statBox('Character stats')
    expect(within(charStats).getByText('Strength 25')).toBeInTheDocument()
    expect(within(charStats).getByText('Dexterity 20')).toBeInTheDocument()
    expect(within(charStats).getByText('Vitality 25')).toBeInTheDocument()
    expect(within(charStats).getByText('Energy 15')).toBeInTheDocument()

    const spentThisLevel = statBox('Points spent this level')
    expect(within(spentThisLevel).getByText('No points to spend at level 1.')).toBeInTheDocument()
    const spentSoFar = statBox('Points spent so far')
    expect(within(spentSoFar).getByText('Strength 0')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Vitality 0')).toBeInTheDocument()

    expect(screen.getByRole('heading', { level: 3, name: 'Coming up' })).toBeInTheDocument()
    expect(screen.getByText('Level 3: Scepter in a Scepter')).toBeInTheDocument()
    expect(screen.getByText('Level 7: Blood Crescent (Scimitar) in a Scimitar')).toBeInTheDocument()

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
        name: 'Which shields, scepters and gear to keep',
      }),
    ).toBeInTheDocument()
    expect(within(gearGuideFold).getByText(page.gearGuide.keep[0])).toBeInTheDocument()
    expect(
      within(gearGuideFold).getByRole('heading', {
        level: 3,
        name: page.gearGuide.priorities[0].name,
      }),
    ).toBeInTheDocument()

    const back = screen.getByRole('link', { name: 'Back to builds' })
    expect(back).toHaveAttribute('href', '#/d2r-rotw/builds')
    fireEvent.click(back)
    expect(onNavigate).toHaveBeenCalledWith({ kind: 'builds', version: 'd2r-rotw' })

    const { top, bottom } = navigationBars()
    expect(within(top).getByRole('button', { name: 'Previous level' })).toBeDisabled()
    expect(within(top).getByRole('button', { name: 'Next level' })).toBeEnabled()
    expect(within(bottom).getByRole('button', { name: 'Next: Level 2' })).toBeEnabled()
    expect(screen.getAllByRole('option')).toHaveLength(76)
  })

  it('renders the level 19 respec callout with 20 skill points and 95 stat points', () => {
    const page = resolveBuildLevel(requireHammerdin(), 19)
    const onNavigate = renderDetail(19)

    expect(
      screen.getByText('Level 19 of 75 · Respec to hammers before Mephisto'),
    ).toBeInTheDocument()
    const callout = screen.getByRole('note', { name: 'Respec callout' })
    expect(callout).toHaveTextContent('Respec at level 19')
    expect(callout).toHaveTextContent("Use Akara's free respec: 20 skill points and 95 stat points.")
    expect(callout).toHaveTextContent('20 points are 18 level-up points')
    expect(callout).toHaveTextContent('Normal Den of Evil and Radament points')
    expect(callout).toHaveTextContent('Holy Bolt, Might, Prayer, Defiance, Cleansing and Smite')
    expect(callout).toHaveTextContent('Normal Izual adds two more points at level 25')

    const actions = screen.getByRole('region', { name: 'Do this at level 19' })
    expect(within(actions).getAllByRole('listitem').map((item) => item.textContent)).toEqual(
      page.actions,
    )
    expect(
      within(actions).getByText(/^Use the free Akara respec to reallocate 20 skill points:/),
    ).toBeInTheDocument()
    for (const phrase of [
      'Might 1',
      'Blessed Aim 8',
      'Holy Bolt 1',
      'Blessed Hammer 2',
      'Smite 1',
      'Charge 1',
      'Concentration 1',
      'Prayer 1',
      'Defiance 1',
      'Cleansing 1',
      'Vigor 2',
    ]) {
      expect(actions.textContent, `respec actions list ${phrase}`).toContain(phrase)
    }
    expect(
      within(actions).getByText(
        'Use the free respec to reallocate 95 stat points: 77 points into Vitality and 18 into Strength.',
      ),
    ).toBeInTheDocument()
    expect(within(actions).queryByText(/^Complete Akara respec/)).not.toBeInTheDocument()

    expect(
      screen.getByText('20 skill points at the level 19 respec, 20 spent so far.'),
    ).toBeInTheDocument()
    expect(screen.getByText('Might 1')).toBeInTheDocument()
    expect(screen.getByText('Blessed Aim 8')).toBeInTheDocument()
    expect(screen.getByText('Blessed Hammer 2')).toBeInTheDocument()
    expect(screen.getByText('Vigor 2')).toBeInTheDocument()

    expect(
      screen.getByText('Respec stat plan: 95 points total (Strength 18, Vitality 77).'),
    ).toBeInTheDocument()
    const statsSection = screen
      .getByRole('heading', { level: 2, name: 'Stats' })
      .closest('section')
    if (!statsSection) throw new Error('Missing stats section at level 19')
    expect(
      within(statsSection).queryByRole('heading', { level: 3, name: 'Points spent this level' }),
    ).not.toBeInTheDocument()
    const spentSoFar = statBox('Points spent so far', statsSection)
    expect(within(spentSoFar).getByText('Strength 18')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Dexterity 0')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Vitality 77')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Energy 0')).toBeInTheDocument()
    const charStats = statBox('Character stats', statsSection)
    expect(within(charStats).getByText('Strength 43')).toBeInTheDocument()
    expect(within(charStats).getByText('Dexterity 20')).toBeInTheDocument()
    expect(within(charStats).getByText('Vitality 102')).toBeInTheDocument()
    expect(within(charStats).getByText('Energy 15')).toBeInTheDocument()
    expect(
      within(statsSection).getByRole('heading', { level: 3, name: 'Why these stats' }),
    ).toBeInTheDocument()

    const gearGuideHeading = screen.getByRole('heading', {
      level: 2,
      name: page.gearGuide.title,
    })
    const gearGuide = gearGuideHeading.closest('details')
    if (!gearGuide) throw new Error('Missing level 19 gear guide fold')
    expect(gearGuide).not.toHaveAttribute('open')
    for (const sectionName of ['Quests', 'Notes']) {
      const sectionHeading = screen.getByRole('heading', { level: 2, name: sectionName })
      expect(
        sectionHeading.compareDocumentPosition(gearGuideHeading) &
          Node.DOCUMENT_POSITION_FOLLOWING,
        `level 19 gear guide comes after ${sectionName}`,
      ).toBeTruthy()
    }

    const { bottom } = navigationBars()
    fireEvent.click(within(bottom).getByRole('button', { name: 'Previous: Level 18' }))
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'hammerdin-paladin-sc',
      level: 18,
    })
  })

  it('renders level 25 with Lam Esen already credited at the level 19 respec and 28 available skill points', () => {
    const page = resolveBuildLevel(requireHammerdin(), 25)
    renderDetail(25)

    expect(
      screen.getByText('Level 25 of 75 · Act 4, Act 5 and Cows'),
    ).toBeInTheDocument()
    const actions = screen.getByRole('region', { name: 'Do this at level 25' })
    expect(within(actions).getAllByRole('listitem').map((item) => item.textContent)).toEqual(
      page.actions,
    )
    expect(
      screen.getByText(
        '3 skill points this level: 1 level-up point and 2 from Izual. 28 spent so far.',
      ),
    ).toBeInTheDocument()
    expect(
      within(actions).getByText('Put the Izual quest point into Vigor.'),
    ).toBeInTheDocument()
    expect(
      within(actions).getByText('Put the Izual quest point into Blessed Aim.'),
    ).toBeInTheDocument()
    expect(within(actions).getByText('Put all 5 stat points into Vitality.')).toBeInTheDocument()
    expect(within(actions).queryByText('Put 10 stat points into Vitality.')).not.toBeInTheDocument()
    expect(within(actions).queryByText('Put 5 stat points into Vitality.')).not.toBeInTheDocument()

    const charStats = statBox('Character stats')
    expect(within(charStats).getByText('Strength 43')).toBeInTheDocument()
    expect(within(charStats).getByText('Dexterity 20')).toBeInTheDocument()
    expect(within(charStats).getByText('Vitality 132')).toBeInTheDocument()
    expect(within(charStats).getByText('Energy 15')).toBeInTheDocument()

    const spiritLink = screen.getAllByRole('link', { name: 'Spirit' })[0]
    expect(spiritLink).toHaveAttribute('href', '#/d2r-rotw/runewords/spirit')
  })

  it('renders level 75 with 78 skill points, final character stats and Endgame navigation', () => {
    const page = resolveBuildLevel(requireHammerdin(), 75)
    const onNavigate = renderDetail(75)

    expect(screen.getByText('Level 75 of 75 · Hell Acts 3 to 5')).toBeInTheDocument()
    const actions = screen.getByRole('region', { name: 'Do this at level 75' })
    expect(within(actions).getAllByRole('listitem').map((item) => item.textContent)).toEqual(
      page.actions,
    )
    expect(within(actions).getByText('Put 1 skill point into Blessed Aim.')).toBeInTheDocument()
    expect(within(actions).getByText('Put all 5 stat points into Vitality.')).toBeInTheDocument()

    expect(screen.getByText('1 skill point this level, 78 spent so far.')).toBeInTheDocument()
    for (const line of [
      'Blessed Hammer 20',
      'Vigor 20',
      'Concentration 20',
      'Blessed Aim 11',
      'Might 1',
      'Holy Bolt 1',
      'Smite 1',
      'Charge 1',
      'Prayer 1',
      'Defiance 1',
      'Cleansing 1',
    ]) {
      expect(screen.getByText(line), `level 75 skill total ${line}`).toBeInTheDocument()
    }

    const statsSection = screen
      .getByRole('heading', { level: 2, name: 'Stats' })
      .closest('section')
    if (!statsSection) throw new Error('Missing stats section at level 75')
    const spentThisLevel = statBox('Points spent this level', statsSection)
    expect(within(spentThisLevel).getByText('Vitality +5')).toBeInTheDocument()
    const spentSoFar = statBox('Points spent so far', statsSection)
    expect(within(spentSoFar).getByText('Strength 18')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Dexterity 0')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Vitality 357')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Energy 0')).toBeInTheDocument()
    const charStats = statBox('Character stats', statsSection)
    expect(within(charStats).getByText('Strength 43')).toBeInTheDocument()
    expect(within(charStats).getByText('Dexterity 20')).toBeInTheDocument()
    expect(within(charStats).getByText('Vitality 382')).toBeInTheDocument()
    expect(within(charStats).getByText('Energy 15')).toBeInTheDocument()

    expect(screen.getByText('Level 75: move to the Endgame page')).toBeInTheDocument()

    const gearGuide = screen
      .getByRole('heading', { level: 2, name: page.gearGuide.title })
      .closest('details')
    if (!gearGuide) throw new Error('Missing level 75 gear guide fold')
    expect(gearGuide).not.toHaveAttribute('open')

    const { top, bottom } = navigationBars()
    expect(within(top).getByRole('button', { name: 'Next level' })).toBeEnabled()
    expect(within(bottom).getByRole('button', { name: 'Previous: Level 74' })).toBeEnabled()
    const bottomNext = within(bottom).getByRole('button', { name: 'Next: Endgame' })
    expect(bottomNext).toBeEnabled()
    fireEvent.click(bottomNext)
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'hammerdin-paladin-sc',
      level: 'endgame',
    })
  })

  it('renders the endgame page with gear guide after Farming spots and Notes and boundary navigation', () => {
    const build = requireHammerdin()
    const page = resolveBuildEndgame(build)
    const onNavigate = renderDetail('endgame')

    expect(screen.getByRole('status')).toHaveTextContent('Endgame · Level 75+')
    expect(screen.getByRole('heading', { level: 1, name: 'Hammerdin Paladin' })).toBeInTheDocument()
    expect(screen.getByText('Paladin')).toBeInTheDocument()
    expect(screen.getByText('Softcore')).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: 'Endgame' })).toBeInTheDocument()
    expect(screen.getByText(page.endgame.summary)).toBeInTheDocument()

    const skillPlanSection = screen
      .getByRole('heading', { level: 2, name: 'Skill plan' })
      .closest('section')
    if (!skillPlanSection) throw new Error('Missing skill plan section')
    expect(within(skillPlanSection).getByText(page.endgame.skillPlan.currentAt75)).toBeInTheDocument()
    expect(within(skillPlanSection).getByText(page.endgame.skillPlan.finalTarget)).toBeInTheDocument()
    expect(within(skillPlanSection).getByText(page.endgame.skillPlan.remaining)).toBeInTheDocument()
    expect(skillPlanSection).toHaveTextContent('78 points spent')
    expect(skillPlanSection).toHaveTextContent('8 Nightmare and Hell quest skill points')
    expect(skillPlanSection).toHaveTextContent('4 in Nightmare and 4 in Hell')
    expect(skillPlanSection).toHaveTextContent('10 Nightmare and Hell Lam Esen stat points')

    const statTargetsSection = screen
      .getByRole('heading', { level: 2, name: 'Stat targets' })
      .closest('section')
    if (!statTargetsSection) throw new Error('Missing stat targets section')
    for (const stat of ['Strength', 'Dexterity', 'Vitality', 'Energy']) {
      expect(
        within(statTargetsSection).getByRole('heading', { level: 3, name: stat }),
      ).toBeInTheDocument()
    }
    expect(statTargetsSection).toHaveTextContent('86 for Spirit Sacred Targe')
    expect(statTargetsSection).toHaveTextContent('357 allocated points for 382 Vitality')
    expect(screen.queryByRole('heading', { level: 3, name: 'Why these stats' })).not.toBeInTheDocument()

    const gearSection = screen
      .getByRole('heading', { level: 2, name: 'Gear' })
      .closest('section')
    if (!gearSection) throw new Error('Missing gear section')
    const weaponSpirit = page.endgame.gear
      .find((slot) => slot.slot === 'weapon')
      ?.options.find((option) => option.item === 'Spirit')
    if (!weaponSpirit) throw new Error('Missing endgame Spirit weapon option')
    expect(weaponSpirit.requirement).toBe(
      'Crystal Sword: 43 Str / Broad Sword: 48 Str / Long Sword: 55 Str and 39 Dex; Spirit requires level 25',
    )
    expect(
      within(gearSection).getAllByText(`Requirement: ${weaponSpirit.requirement}`).length,
    ).toBeGreaterThan(0)
    expect(within(gearSection).getAllByText(/Requirement: Sacred Targe: 86 Str/).length).toBeGreaterThanOrEqual(
      2,
    )
    expect(within(gearSection).getByRole('heading', { level: 3, name: 'Weapon' })).toBeInTheDocument()
    expect(
      within(gearSection).getByRole('heading', { level: 3, name: 'Weapon swap' }),
    ).toBeInTheDocument()

    const mercenarySection = screen
      .getByRole('heading', { level: 2, name: 'Mercenary' })
      .closest('section')
    if (!mercenarySection) throw new Error('Missing mercenary section')
    expect(mercenarySection).toHaveTextContent('Act 2 Desert Mercenary with Holy Freeze aura.')
    expect(mercenarySection).toHaveTextContent('Insight supplies Meditation')
    expect(mercenarySection).toHaveTextContent('MrLlamaSC says Holy Freeze is preferred')
    expect(mercenarySection).toHaveTextContent(
      'Requirement: 4-socket polearm: Colossus Voulge 210',
    )

    const breakpointsSection = screen
      .getByRole('heading', { level: 2, name: 'Breakpoints' })
      .closest('section')
    if (!breakpointsSection) throw new Error('Missing breakpoints section')
    expect(
      within(breakpointsSection).getByRole('heading', { level: 3, name: 'Faster Cast Rate (FCR)' }),
    ).toBeInTheDocument()
    expect(breakpointsSection).toHaveTextContent('75% FCR for 10 frames; 125% FCR for 9 frames.')
    expect(breakpointsSection).toHaveTextContent('Two Spirits plus 30% FCR jewellery reach 80% minimum')
    expect(breakpointsSection).toHaveTextContent('86% FHR for 4 frames')
    expect(breakpointsSection).toHaveTextContent('reduces the block animation to 2 frames')
    expect(breakpointsSection).toHaveTextContent('75% Chance to Block with Holy Shield active')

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
        name: 'Which shields, scepters and gear to keep',
      }),
    ).toBeInTheDocument()
    expect(within(gearGuideFold).getByText(page.gearGuide.keep[0])).toBeInTheDocument()

    const { top, bottom } = navigationBars()
    expect(within(top).getByRole('button', { name: 'Next level' })).toBeDisabled()
    expect(within(bottom).getByRole('button', { name: 'Next level' })).toBeDisabled()
    const bottomPrevious = within(bottom).getByRole('button', { name: 'Previous: Level 75' })
    expect(bottomPrevious).toBeEnabled()
    fireEvent.click(bottomPrevious)
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'hammerdin-paladin-sc',
      level: 75,
    })
  })
})

describe('BuildDetail hammerdin paladin navigation and fallbacks', () => {
  it('navigates between levels with buttons and keyboard, stopping at level 1 and endgame', () => {
    const onNavigate = renderDetail(1)
    const { bottom } = navigationBars()
    fireEvent.click(within(bottom).getByRole('button', { name: 'Next: Level 2' }))
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'hammerdin-paladin-sc',
      level: 2,
    })

    onNavigate.mockClear()
    fireEvent.keyDown(window, { key: 'ArrowLeft' })
    expect(onNavigate).not.toHaveBeenCalled()
    fireEvent.keyDown(window, { key: 'ArrowRight' })
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'hammerdin-paladin-sc',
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
      buildId: 'hammerdin-paladin-sc',
      level: 75,
    })
  })

  it('jumps to the respec level and endgame from the picker', () => {
    const onNavigate = renderDetail(1)
    const picker = screen.getByLabelText('Level') as HTMLSelectElement
    expect(picker.value).toBe('1')

    fireEvent.change(picker, { target: { value: '19' } })
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'hammerdin-paladin-sc',
      level: 19,
    })
    onNavigate.mockClear()
    fireEvent.change(picker, { target: { value: 'endgame' } })
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'hammerdin-paladin-sc',
      level: 'endgame',
    })
  })

  it('falls back to level 1 for invalid levels and shows unavailable or unknown build notices', () => {
    renderDetail(999)
    expect(screen.getByRole('heading', { level: 2, name: 'Level 1' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { level: 2, name: 'Level 75' })).not.toBeInTheDocument()
    cleanup()

    const lodNavigate = renderDetail(19, { version: 'lod' })
    expect(screen.getByText('This build is not available in LoD.')).toBeInTheDocument()
    const back = screen.getByRole('link', { name: 'Back to builds' })
    expect(back).toHaveAttribute('href', '#/lod/builds')
    fireEvent.click(back)
    expect(lodNavigate).toHaveBeenCalledWith({ kind: 'builds', version: 'lod' })

    cleanup()
    renderDetail(undefined, { buildId: 'not-a-build' })
    expect(screen.getByText('That build is not in this guide.')).toBeInTheDocument()
    expect(
      screen.queryByRole('heading', { level: 1, name: 'Hammerdin Paladin' }),
    ).not.toBeInTheDocument()
  })

  it('parses hammerdin routes and falls back for invalid levels and unknown ids', () => {
    expect(parseRoute('#/d2r/builds/hammerdin-paladin-sc')).toEqual({
      kind: 'build',
      version: 'd2r',
      buildId: 'hammerdin-paladin-sc',
    })
    expect(parseRoute('#/d2r-rotw/builds/hammerdin-paladin-sc/19')).toEqual({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'hammerdin-paladin-sc',
      level: 19,
    })
    expect(parseRoute('#/d2r-rotw/builds/hammerdin-paladin-sc/endgame')).toEqual({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'hammerdin-paladin-sc',
      level: 'endgame',
    })
    expect(parseRoute('#/d2r/builds/HAMMERDIN-PALADIN-SC/75')).toEqual({
      kind: 'build',
      version: 'd2r',
      buildId: 'hammerdin-paladin-sc',
      level: 75,
    })
    for (const invalid of ['0', '76', 'abc', '2.5', '-1']) {
      expect(parseRoute(`#/d2r/builds/hammerdin-paladin-sc/${invalid}`)).toEqual({
        kind: 'build',
        version: 'd2r',
        buildId: 'hammerdin-paladin-sc',
      })
    }
    expect(parseRoute('#/d2r/builds/not-a-build')).toEqual({
      kind: 'builds',
      version: 'd2r',
    })
    expect(parseRoute('#/lod/builds/hammerdin-paladin-sc')).toEqual({
      kind: 'builds',
      version: 'lod',
    })
  })
})
