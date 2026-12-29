import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { BuildDetail } from './BuildDetail'
import { findBuildById, resolveBuildEndgame, resolveBuildLevel } from '../data/builds'
import { parseRoute } from '../lib/route'
import type { VersionId } from '../lib/version'

function requireSmiter() {
  const build = findBuildById('smiter-paladin-sc')
  if (!build) throw new Error('Missing smiter-paladin-sc build')
  return build
}

function renderDetail(
  level: number | 'endgame' | undefined,
  options?: { version?: VersionId; buildId?: string },
) {
  const onNavigate = vi.fn()
  const version = options?.version ?? 'd2r-rotw'
  const buildId = options?.buildId ?? 'smiter-paladin-sc'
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

function sectionByHeading(name: string): HTMLElement {
  const section = screen.getByRole('heading', { level: 2, name }).closest('section')
  if (!section) throw new Error(`Missing section ${name}`)
  return section
}

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

describe('BuildDetail Smiter Paladin pages', () => {
  it('renders level 1 with Softcore identity, first actions, Paladin base stats and a collapsed gear guide', () => {
    const build = requireSmiter()
    const page = resolveBuildLevel(build, 1)
    const onNavigate = renderDetail(undefined)

    expect(screen.getByRole('heading', { level: 1, name: 'Smiter Paladin' })).toBeInTheDocument()
    expect(screen.getByText('Paladin')).toBeInTheDocument()
    expect(screen.getByText('Softcore')).toBeInTheDocument()
    expect(screen.getByText('D2R · Reign of the Warlock')).toBeInTheDocument()
    expect(screen.getByText(build.summary)).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: 'Level 1' })).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('Level 1 of 75')
    expect(screen.getByText('Smite starts in Act 1')).toBeInTheDocument()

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
    const statsSection = sectionByHeading('Stats')
    expect(
      within(statsSection).getByRole('heading', { level: 3, name: 'Why these stats' }),
    ).toBeInTheDocument()
    expect(
      within(statsSection).getByText(/Strength adds 1% Smite damage per point/),
    ).toBeInTheDocument()
    expect(
      within(statsSection).getByText(/Smite costs 2 mana and Spirit adds 89-112 mana/),
    ).toBeInTheDocument()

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
    expect(screen.getByText('Level 5: The Gnasher in a Hand Axe')).toBeInTheDocument()
    expect(screen.getByText('Level 6: Spiked Shield in a Spiked Shield')).toBeInTheDocument()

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
        name: new RegExp(page.gearGuide.priorities[0].name),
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

  it('renders the level 40 respec callout with 43 skill points and 200 stat points', () => {
    const page = resolveBuildLevel(requireSmiter(), 40)
    const onNavigate = renderDetail(40)

    expect(
      screen.getByText('Level 40 of 75 · Nightmare and the level 40 respec'),
    ).toBeInTheDocument()
    const callout = screen.getByRole('note', { name: 'Respec callout' })
    expect(callout).toHaveTextContent('Respec at level 40')
    expect(callout).toHaveTextContent("Use Akara's free respec: 43 skill points and 200 stat points.")
    expect(callout).toHaveTextContent('45 skill points earned')
    expect(callout).toHaveTextContent(
      '39 level-up points, 4 Normal quest points and 2 Nightmare quest points from Den of Evil and Radament',
    )
    expect(callout).toHaveTextContent('Place 43 now on Smite 20, Holy Shield 16, Fanaticism 1')
    expect(callout).toHaveTextContent(
      'Might, Charge, Holy Bolt, Blessed Hammer, Blessed Aim and Concentration prerequisites',
    )
    expect(callout).toHaveTextContent('intentionally hold the 2 Nightmare points for the Endgame page')
    expect(callout).toHaveTextContent(
      'The Endgame page spends 8 total: those 2 held points plus 2 Nightmare Izual points and 4 Hell points, all into Resist Lightning from 11 to 19 for the 86-point tree.',
    )

    const actions = screen.getByRole('region', { name: 'Do this at level 40' })
    expect(within(actions).getAllByRole('listitem').map((item) => item.textContent)).toEqual(
      page.actions,
    )
    expect(
      within(actions).getByText(
        'Use the free Akara respec to reallocate 43 skill points: Smite 20, Holy Shield 16, Fanaticism 1, Might 1, Charge 1, Holy Bolt 1, Blessed Hammer 1, Blessed Aim 1, Concentration 1.',
      ),
    ).toBeInTheDocument()
    expect(
      within(actions).getByText(
        'Use the free respec to reallocate 200 stat points: 93 points into Vitality and 56 into Dexterity and 51 into Strength.',
      ),
    ).toBeInTheDocument()
    expect(within(actions).queryByText(/^Complete Akara respec/)).not.toBeInTheDocument()

    const skillsSection = sectionByHeading('Skills')
    expect(
      within(skillsSection).getByText('43 skill points at the level 40 respec, 43 spent so far.'),
    ).toBeInTheDocument()
    expect(within(skillsSection).getByText('Put 20 points into Smite.')).toBeInTheDocument()
    expect(within(skillsSection).getByText('Put 16 points into Holy Shield.')).toBeInTheDocument()
    expect(within(skillsSection).getByText('Put 1 point into Fanaticism.')).toBeInTheDocument()
    for (const line of [
      'Smite 20',
      'Holy Shield 16',
      'Fanaticism 1',
      'Might 1',
      'Charge 1',
      'Holy Bolt 1',
      'Blessed Hammer 1',
      'Blessed Aim 1',
      'Concentration 1',
    ]) {
      expect(within(skillsSection).getByText(line), `level 40 skill total ${line}`).toBeInTheDocument()
    }

    expect(
      screen.getByText('Respec stat plan: 200 points total (Strength 51, Dexterity 56, Vitality 93).'),
    ).toBeInTheDocument()
    const statsSection = sectionByHeading('Stats')
    expect(
      within(statsSection).queryByRole('heading', { level: 3, name: 'Points spent this level' }),
    ).not.toBeInTheDocument()
    const spentSoFar = statBox('Points spent so far', statsSection)
    expect(within(spentSoFar).getByText('Strength 51')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Dexterity 56')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Vitality 93')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Energy 0')).toBeInTheDocument()
    const charStats = statBox('Character stats', statsSection)
    expect(within(charStats).getByText('Strength 76')).toBeInTheDocument()
    expect(within(charStats).getByText('Dexterity 76')).toBeInTheDocument()
    expect(within(charStats).getByText('Vitality 118')).toBeInTheDocument()
    expect(within(charStats).getByText('Energy 15')).toBeInTheDocument()
    expect(
      within(statsSection).getByRole('heading', { level: 3, name: 'Why these stats' }),
    ).toBeInTheDocument()

    const gearGuideHeading = screen.getByRole('heading', {
      level: 2,
      name: page.gearGuide.title,
    })
    const gearGuide = gearGuideHeading.closest('details')
    if (!gearGuide) throw new Error('Missing level 40 gear guide fold')
    expect(gearGuide).not.toHaveAttribute('open')
    for (const sectionName of ['Shop', 'Farm', 'Quests', 'Notes']) {
      const sectionHeading = screen.getByRole('heading', { level: 2, name: sectionName })
      expect(
        sectionHeading.compareDocumentPosition(gearGuideHeading) &
          Node.DOCUMENT_POSITION_FOLLOWING,
        `level 40 gear guide comes after ${sectionName}`,
      ).toBeTruthy()
    }
    expect(screen.getByRole('heading', { level: 2, name: 'Notes' })).toBeInTheDocument()
    expect(screen.getByText('Block is a character-screen check')).toBeInTheDocument()

    const { bottom } = navigationBars()
    fireEvent.click(within(bottom).getByRole('button', { name: 'Previous: Level 39' }))
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'smiter-paladin-sc',
      level: 39,
    })
    onNavigate.mockClear()
    fireEvent.click(within(bottom).getByRole('button', { name: 'Next: Level 41' }))
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'smiter-paladin-sc',
      level: 41,
    })
  })

  it('renders level 75 with 78 skill points, 375 stat points, final character stats and Endgame navigation', () => {
    const page = resolveBuildLevel(requireSmiter(), 75)
    const onNavigate = renderDetail(75)

    expect(screen.getByText('Level 75 of 75 · Hell Acts 3 to 5 and Ubers prep')).toBeInTheDocument()
    const actions = screen.getByRole('region', { name: 'Do this at level 75' })
    expect(within(actions).getAllByRole('listitem').map((item) => item.textContent)).toEqual(
      page.actions,
    )
    expect(
      within(actions).getByText('Put 1 skill point into Resist Lightning.'),
    ).toBeInTheDocument()
    expect(within(actions).getByText('Put all 5 stat points into Vitality.')).toBeInTheDocument()
    expect(
      within(actions).getByText('Equip Hellfire Torch (Paladin) in a Charm.'),
    ).toBeInTheDocument()

    const skillsSection = sectionByHeading('Skills')
    expect(
      within(skillsSection).getByText('1 skill point this level, 78 spent so far.'),
    ).toBeInTheDocument()
    for (const line of [
      'Smite 20',
      'Holy Shield 20',
      'Fanaticism 20',
      'Might 1',
      'Charge 1',
      'Holy Bolt 1',
      'Blessed Hammer 1',
      'Blessed Aim 1',
      'Concentration 1',
      'Salvation 1',
      'Resist Lightning 11',
    ]) {
      expect(within(skillsSection).getByText(line), `level 75 skill total ${line}`).toBeInTheDocument()
    }

    const statsSection = sectionByHeading('Stats')
    const spentThisLevel = statBox('Points spent this level', statsSection)
    expect(within(spentThisLevel).getByText('Vitality +5')).toBeInTheDocument()
    const spentSoFar = statBox('Points spent so far', statsSection)
    expect(within(spentSoFar).getByText('Strength 90')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Dexterity 116')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Vitality 169')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Energy 0')).toBeInTheDocument()
    const charStats = statBox('Character stats', statsSection)
    expect(within(charStats).getByText('Strength 115')).toBeInTheDocument()
    expect(within(charStats).getByText('Dexterity 136')).toBeInTheDocument()
    expect(within(charStats).getByText('Vitality 194')).toBeInTheDocument()
    expect(within(charStats).getByText('Energy 15')).toBeInTheDocument()

    const gearSection = sectionByHeading('Gear at this level')
    expect(
      within(gearSection).getByText(
        'Requirement: Charm: no Str or Dex requirement; Hellfire Torch requires level 75',
      ),
    ).toBeInTheDocument()

    const notesSection = sectionByHeading('Notes')
    expect(
      within(notesSection).getByRole('heading', {
        level: 3,
        name: 'Uber Mephisto lightning resistance',
      }),
    ).toBeInTheDocument()
    expect(
      within(notesSection).getByText(/300% lightning resistance/),
    ).toBeInTheDocument()
    expect(
      within(notesSection).getByRole('heading', {
        level: 3,
        name: 'Softcore vs Hardcore differences',
      }),
    ).toBeInTheDocument()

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
      buildId: 'smiter-paladin-sc',
      level: 'endgame',
    })
  })

  it('renders the endgame page with Ubers notes and gear guide after Farming spots and Notes', () => {
    const build = requireSmiter()
    const page = resolveBuildEndgame(build)
    const onNavigate = renderDetail('endgame')

    expect(screen.getByRole('status')).toHaveTextContent('Endgame · Level 75+')
    expect(screen.getByRole('heading', { level: 1, name: 'Smiter Paladin' })).toBeInTheDocument()
    expect(screen.getByText('Paladin')).toBeInTheDocument()
    expect(screen.getByText('Softcore')).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: 'Endgame' })).toBeInTheDocument()
    expect(screen.getByText(page.endgame.summary)).toBeInTheDocument()

    const skillPlanSection = sectionByHeading('Skill plan')
    expect(within(skillPlanSection).getByText(page.endgame.skillPlan.currentAt75)).toBeInTheDocument()
    expect(within(skillPlanSection).getByText(page.endgame.skillPlan.finalTarget)).toBeInTheDocument()
    expect(within(skillPlanSection).getByText(page.endgame.skillPlan.remaining)).toBeInTheDocument()
    expect(skillPlanSection).toHaveTextContent('78 points placed')
    expect(skillPlanSection).toHaveTextContent(
      'with the 2 Nightmare Den of Evil and Radament points held for this page',
    )
    expect(skillPlanSection).toHaveTextContent('8 Nightmare and Hell quest skill points')
    expect(skillPlanSection).toHaveTextContent(
      'plus 2 Nightmare Izual points and 4 Hell points for 8 total',
    )
    expect(skillPlanSection).toHaveTextContent(
      'All 8 go into Resist Lightning to take it from 11 to 19 for the 86-point tree',
    )
    expect(skillPlanSection).toHaveTextContent('10 Nightmare and Hell Lam Esen stat points')

    const statTargetsSection = sectionByHeading('Stat targets')
    for (const stat of ['Strength', 'Dexterity', 'Vitality', 'Energy']) {
      expect(
        within(statTargetsSection).getByRole('heading', { level: 3, name: stat }),
      ).toBeInTheDocument()
    }
    expect(statTargetsSection).toHaveTextContent("115 for Guillaume's Face")
    expect(statTargetsSection).toHaveTextContent('136 for a Grief Phase Blade')
    expect(statTargetsSection).toHaveTextContent(
      '194 at level 75 including the 5 Normal Lam Esen points',
    )
    expect(statTargetsSection).toHaveTextContent('Base 15 with 0 points spent.')
    expect(screen.queryByRole('heading', { level: 3, name: 'Why these stats' })).not.toBeInTheDocument()

    const gearSection = sectionByHeading('Gear')
    expect(
      within(gearSection).getByText(
        'Requirement: Phase Blade: 25 Str / 136 Dex / level 54; Grief requires level 59',
      ),
    ).toBeInTheDocument()
    expect(
      within(gearSection).getByText(
        "Requirement: Winged Helm: 115 Str / level 25; Guillaume's Face requires level 34",
      ),
    ).toBeInTheDocument()
    expect(within(gearSection).getByRole('heading', { level: 3, name: 'Weapon' })).toBeInTheDocument()
    expect(
      within(gearSection).getByRole('heading', { level: 3, name: 'Weapon swap' }),
    ).toBeInTheDocument()

    const mercenarySection = sectionByHeading('Mercenary')
    expect(mercenarySection).toHaveTextContent(
      'Act 2 Desert Mercenary with Might for offense or Holy Freeze for defense.',
    )
    expect(mercenarySection).toHaveTextContent('Hire from Greiz in Nightmare')
    expect(mercenarySection).toHaveTextContent('MrLlamaSC prefers Nightmare mercenaries')
    expect(mercenarySection).toHaveTextContent('Requirement: 4-socket polearm: Colossus Voulge 210')

    const breakpointsSection = sectionByHeading('Breakpoints')
    for (const name of [
      'Faster Hit Recovery (FHR)',
      'Faster Block Rate (FBR)',
      'Chance to Block',
      'Increased Attack Speed (IAS)',
      'Faster Cast Rate (FCR)',
    ]) {
      expect(
        within(breakpointsSection).getByRole('heading', { level: 3, name }),
      ).toBeInTheDocument()
    }
    expect(breakpointsSection).toHaveTextContent('At least 48% FHR for 5 frames.')
    expect(breakpointsSection).toHaveTextContent('No extra FBR needed with Holy Shield active.')
    expect(breakpointsSection).toHaveTextContent(
      '75% Chance to Block with Holy Shield active and your shield equipped.',
    )
    expect(breakpointsSection).toHaveTextContent('Paladin frames are 9 at 0%')
    expect(breakpointsSection).toHaveTextContent('2 frames through a hidden mechanic')
    expect(breakpointsSection).toHaveTextContent('112 Dexterity reaches 75% with Herald of Zakarum')
    expect(breakpointsSection).toHaveTextContent('Not a Smite stat')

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
    for (const noteTitle of [
      'Ubers preparation',
      'Ubers boss routine',
      'Uber Mephisto',
      'Uber Diablo and Baal',
    ]) {
      expect(
        screen.getByRole('heading', { level: 3, name: noteTitle }),
        `endgame note ${noteTitle}`,
      ).toBeInTheDocument()
    }
    expect(screen.getByText(/300% lightning resistance/)).toBeInTheDocument()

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
      buildId: 'smiter-paladin-sc',
      level: 75,
    })
  })
})

describe('BuildDetail Smiter Paladin navigation and fallbacks', () => {
  it('navigates between levels with buttons and keyboard, stopping at level 1 and endgame', () => {
    const onNavigate = renderDetail(1)
    const { bottom } = navigationBars()
    fireEvent.click(within(bottom).getByRole('button', { name: 'Next: Level 2' }))
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'smiter-paladin-sc',
      level: 2,
    })

    onNavigate.mockClear()
    fireEvent.keyDown(window, { key: 'ArrowLeft' })
    expect(onNavigate).not.toHaveBeenCalled()
    fireEvent.keyDown(window, { key: 'ArrowRight' })
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'smiter-paladin-sc',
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
      buildId: 'smiter-paladin-sc',
      level: 75,
    })
  })

  it('jumps to the respec level and endgame from the picker', () => {
    const onNavigate = renderDetail(1)
    const picker = screen.getByLabelText('Level') as HTMLSelectElement
    expect(picker.value).toBe('1')

    fireEvent.change(picker, { target: { value: '40' } })
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'smiter-paladin-sc',
      level: 40,
    })
    onNavigate.mockClear()
    fireEvent.change(picker, { target: { value: '75' } })
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'smiter-paladin-sc',
      level: 75,
    })
    onNavigate.mockClear()
    fireEvent.change(picker, { target: { value: 'endgame' } })
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'smiter-paladin-sc',
      level: 'endgame',
    })
  })

  it('falls back to level 1 for invalid levels and shows unavailable or unknown build notices', () => {
    renderDetail(999)
    expect(screen.getByRole('heading', { level: 2, name: 'Level 1' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { level: 2, name: 'Level 75' })).not.toBeInTheDocument()
    cleanup()

    const lodNavigate = renderDetail(40, { version: 'lod' })
    expect(screen.getByText('This build is not available in LoD.')).toBeInTheDocument()
    const back = screen.getByRole('link', { name: 'Back to builds' })
    expect(back).toHaveAttribute('href', '#/lod/builds')
    fireEvent.click(back)
    expect(lodNavigate).toHaveBeenCalledWith({ kind: 'builds', version: 'lod' })

    cleanup()
    renderDetail(undefined, { buildId: 'not-a-build' })
    expect(screen.getByText('That build is not in this guide.')).toBeInTheDocument()
    expect(
      screen.queryByRole('heading', { level: 1, name: 'Smiter Paladin' }),
    ).not.toBeInTheDocument()
  })

  it('parses smiter routes and falls back for invalid levels and unknown ids', () => {
    expect(parseRoute('#/d2r/builds/smiter-paladin-sc')).toEqual({
      kind: 'build',
      version: 'd2r',
      buildId: 'smiter-paladin-sc',
    })
    expect(parseRoute('#/d2r-rotw/builds/smiter-paladin-sc/40')).toEqual({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'smiter-paladin-sc',
      level: 40,
    })
    expect(parseRoute('#/d2r-rotw/builds/smiter-paladin-sc/75')).toEqual({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'smiter-paladin-sc',
      level: 75,
    })
    expect(parseRoute('#/d2r-rotw/builds/smiter-paladin-sc/endgame')).toEqual({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'smiter-paladin-sc',
      level: 'endgame',
    })
    expect(parseRoute('#/d2r/builds/SMITER-PALADIN-SC/75')).toEqual({
      kind: 'build',
      version: 'd2r',
      buildId: 'smiter-paladin-sc',
      level: 75,
    })
    for (const invalid of ['0', '76', 'abc', '2.5', '-1']) {
      expect(parseRoute(`#/d2r/builds/smiter-paladin-sc/${invalid}`)).toEqual({
        kind: 'build',
        version: 'd2r',
        buildId: 'smiter-paladin-sc',
      })
    }
    expect(parseRoute('#/d2r/builds/not-a-build')).toEqual({
      kind: 'builds',
      version: 'd2r',
    })
    expect(parseRoute('#/lod/builds/smiter-paladin-sc')).toEqual({
      kind: 'builds',
      version: 'lod',
    })
  })
})
