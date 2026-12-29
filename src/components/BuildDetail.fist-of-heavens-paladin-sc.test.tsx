import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { BuildDetail } from './BuildDetail'
import { findBuildById, resolveBuildEndgame, resolveBuildLevel } from '../data/builds'
import { parseRoute } from '../lib/route'
import type { VersionId } from '../lib/version'

function requireFohPaladin() {
  const build = findBuildById('fist-of-heavens-paladin-sc')
  if (!build) throw new Error('Missing fist-of-heavens-paladin-sc build')
  return build
}

function renderDetail(
  level: number | 'endgame' | undefined,
  options?: { version?: VersionId; buildId?: string },
) {
  const onNavigate = vi.fn()
  const version = options?.version ?? 'd2r-rotw'
  const buildId = options?.buildId ?? 'fist-of-heavens-paladin-sc'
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

describe('BuildDetail Fist of Heavens Paladin pages', () => {
  it('renders level 1 with Softcore identity, first actions, Paladin base stats and a collapsed gear guide', () => {
    const build = requireFohPaladin()
    const page = resolveBuildLevel(build, 1)
    const onNavigate = renderDetail(undefined)

    expect(
      screen.getByRole('heading', { level: 1, name: 'Fist of Heavens Paladin' }),
    ).toBeInTheDocument()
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
    expect(screen.getByText('Level 6: Magic Scepter with staffmods in a Scepter')).toBeInTheDocument()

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
        name: 'Which scepters and gear to keep',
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

  it('renders the level 50 respec callout with 53 skill points and 250 stat points', () => {
    const page = resolveBuildLevel(requireFohPaladin(), 50)
    const onNavigate = renderDetail(50)

    expect(
      screen.getByText('Level 50 of 75 · Nightmare Act 3 and 4 respec window'),
    ).toBeInTheDocument()
    const callout = screen.getByRole('note', { name: 'Respec callout' })
    expect(callout).toHaveTextContent('Respec at level 50')
    expect(callout).toHaveTextContent("Use Akara's free respec: 53 skill points and 250 stat points.")
    expect(callout).toHaveTextContent('The 53 points placed now are 49 level-up points')
    expect(callout).toHaveTextContent('four Normal quest points')
    expect(callout).toHaveTextContent('twelve prerequisite one-pointers')
    expect(callout).toHaveTextContent(
      'The 2 Nightmare quest points from Den of Evil and Radament are already earned before this respec but are intentionally left unspent (held) for the Endgame page',
    )
    expect(callout).toHaveTextContent('for 8 held points total')
    expect(callout).toHaveTextContent(
      'spend them on the Endgame page as 3 Conviction and 5 Holy Shock',
    )
    expect(callout).toHaveTextContent('Holy Bolt is maxed')
    expect(callout).toHaveTextContent('Fist of the Heavens starts at 19')
    expect(callout).toHaveTextContent('Conviction and Holy Shield start at one point each')

    const actions = screen.getByRole('region', { name: 'Do this at level 50' })
    expect(within(actions).getAllByRole('listitem').map((item) => item.textContent)).toEqual(
      page.actions,
    )
    expect(
      within(actions).getByText(/^Use the free Akara respec to reallocate 53 skill points:/),
    ).toBeInTheDocument()
    for (const phrase of [
      'Sacrifice 1',
      'Zeal 1',
      'Smite 1',
      'Charge 1',
      'Vengeance 1',
      'Conversion 1',
      'Holy Bolt 20',
      'Blessed Hammer 1',
      'Fist of the Heavens 19',
      'Might 1',
      'Holy Fire 1',
      'Thorns 1',
      'Holy Freeze 1',
      'Sanctuary 1',
      'Conviction 1',
      'Holy Shield 1',
    ]) {
      expect(actions.textContent, `respec actions list ${phrase}`).toContain(phrase)
    }
    expect(
      within(actions).getByText(
        'Use the free respec to reallocate 250 stat points: 223 points into Vitality and 22 into Strength and 5 into Dexterity.',
      ),
    ).toBeInTheDocument()
    expect(within(actions).queryByText(/^Complete Akara respec/)).not.toBeInTheDocument()

    expect(
      screen.getByText('53 skill points at the level 50 respec, 53 spent so far.'),
    ).toBeInTheDocument()
    for (const line of [
      'Holy Bolt 20',
      'Fist of the Heavens 19',
      'Conviction 1',
      'Holy Shield 1',
      'Blessed Hammer 1',
    ]) {
      expect(screen.getByText(line), `level 50 skill total ${line}`).toBeInTheDocument()
    }

    expect(
      screen.getByText(
        'Respec stat plan: 250 points total (Strength 22, Dexterity 5, Vitality 223).',
      ),
    ).toBeInTheDocument()
    const statsSection = screen
      .getByRole('heading', { level: 2, name: 'Stats' })
      .closest('section')
    if (!statsSection) throw new Error('Missing stats section at level 50')
    expect(
      within(statsSection).queryByRole('heading', { level: 3, name: 'Points spent this level' }),
    ).not.toBeInTheDocument()
    const spentSoFar = statBox('Points spent so far', statsSection)
    expect(within(spentSoFar).getByText('Strength 22')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Dexterity 5')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Vitality 223')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Energy 0')).toBeInTheDocument()
    const charStats = statBox('Character stats', statsSection)
    expect(within(charStats).getByText('Strength 47')).toBeInTheDocument()
    expect(within(charStats).getByText('Dexterity 25')).toBeInTheDocument()
    expect(within(charStats).getByText('Vitality 248')).toBeInTheDocument()
    expect(within(charStats).getByText('Energy 15')).toBeInTheDocument()
    expect(
      within(statsSection).getByRole('heading', { level: 3, name: 'Why these stats' }),
    ).toBeInTheDocument()

    const gearGuideHeading = screen.getByRole('heading', {
      level: 2,
      name: page.gearGuide.title,
    })
    const gearGuide = gearGuideHeading.closest('details')
    if (!gearGuide) throw new Error('Missing level 50 gear guide fold')
    expect(gearGuide).not.toHaveAttribute('open')
    const farmHeading = screen.getByRole('heading', { level: 2, name: 'Farm' })
    const questsHeading = screen.getByRole('heading', { level: 2, name: 'Quests' })
    const notesHeading = screen.getByRole('heading', { level: 2, name: 'Notes' })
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
      'level 50 gear guide comes after Notes',
    ).toBeTruthy()

    const { bottom } = navigationBars()
    fireEvent.click(within(bottom).getByRole('button', { name: 'Previous: Level 49' }))
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'fist-of-heavens-paladin-sc',
      level: 49,
    })
    onNavigate.mockClear()
    fireEvent.click(within(bottom).getByRole('button', { name: 'Next: Level 51' }))
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'fist-of-heavens-paladin-sc',
      level: 51,
    })
  })

  it('renders level 25 with Lam Esen stat points and the Spirit runeword link', () => {
    const page = resolveBuildLevel(requireFohPaladin(), 25)
    renderDetail(25)

    expect(
      screen.getByText('Level 25 of 75 · Act 4 Normal and Diablo'),
    ).toBeInTheDocument()
    const actions = screen.getByRole('region', { name: 'Do this at level 25' })
    expect(within(actions).getAllByRole('listitem').map((item) => item.textContent)).toEqual(
      page.actions,
    )
    expect(within(actions).getByText('Put 1 skill point into Holy Shield.')).toBeInTheDocument()
    expect(within(actions).getByText('Put 10 stat points into Vitality.')).toBeInTheDocument()
    expect(
      within(actions).getByText(
        "Complete Lam Esen's Tome in Act 3: Turn in Lam Esen's Tome in Act 3 Normal for 5 stat points and put them into Vitality.",
      ),
    ).toBeInTheDocument()

    const charStats = statBox('Character stats')
    expect(within(charStats).getByText('Strength 43')).toBeInTheDocument()
    expect(within(charStats).getByText('Dexterity 20')).toBeInTheDocument()
    expect(within(charStats).getByText('Vitality 127')).toBeInTheDocument()
    expect(within(charStats).getByText('Energy 20')).toBeInTheDocument()

    const spiritLink = screen.getAllByRole('link', { name: 'Spirit' })[0]
    expect(spiritLink).toHaveAttribute('href', '#/d2r-rotw/runewords/spirit')
  })

  it('renders level 75 with 78 skill points, final character stats and Endgame navigation', () => {
    const page = resolveBuildLevel(requireFohPaladin(), 75)
    const onNavigate = renderDetail(75)

    expect(screen.getByText('Level 75 of 75 · Hell Acts 3 to 5 and finish 75')).toBeInTheDocument()
    const actions = screen.getByRole('region', { name: 'Do this at level 75' })
    expect(within(actions).getAllByRole('listitem').map((item) => item.textContent)).toEqual(
      page.actions,
    )
    expect(within(actions).getByText('Put 1 skill point into Fanaticism.')).toBeInTheDocument()
    expect(within(actions).getByText('Put all 5 stat points into Vitality.')).toBeInTheDocument()
    expect(
      within(actions).getByText(
        'Complete Anya in Hell (Act 5 Quest 3) in Act 5: Rescue Anya in the Frozen River in Hell Act 5 for +10 all resistances before Hell Baal.',
      ),
    ).toBeInTheDocument()

    expect(screen.getByText('1 skill point this level, 78 spent so far.')).toBeInTheDocument()
    for (const line of [
      'Holy Bolt 20',
      'Fist of the Heavens 20',
      'Conviction 17',
      'Sacrifice 1',
      'Zeal 1',
      'Smite 1',
      'Charge 1',
      'Vengeance 1',
      'Conversion 1',
      'Blessed Hammer 1',
      'Might 1',
      'Holy Fire 1',
      'Thorns 1',
      'Holy Freeze 1',
      'Sanctuary 1',
      'Holy Shield 1',
      'Salvation 1',
      'Prayer 1',
      'Cleansing 1',
      'Defiance 1',
      'Vigor 1',
      'Blessed Aim 1',
      'Concentration 1',
      'Fanaticism 1',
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
    expect(within(spentSoFar).getByText('Strength 22')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Dexterity 95')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Vitality 258')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Energy 0')).toBeInTheDocument()
    const charStats = statBox('Character stats', statsSection)
    expect(within(charStats).getByText('Strength 47')).toBeInTheDocument()
    expect(within(charStats).getByText('Dexterity 115')).toBeInTheDocument()
    expect(within(charStats).getByText('Vitality 283')).toBeInTheDocument()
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
      buildId: 'fist-of-heavens-paladin-sc',
      level: 'endgame',
    })
  })

  it('renders the endgame page with gear guide after Farming spots and Notes and boundary navigation', () => {
    const build = requireFohPaladin()
    const page = resolveBuildEndgame(build)
    const onNavigate = renderDetail('endgame')

    expect(screen.getByRole('status')).toHaveTextContent('Endgame · Level 75+')
    expect(
      screen.getByRole('heading', { level: 1, name: 'Fist of Heavens Paladin' }),
    ).toBeInTheDocument()
    expect(screen.getByText('Paladin')).toBeInTheDocument()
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
    const differenceNote = page.endgame.skillPlan.differenceNote
    if (!differenceNote) throw new Error('Missing endgame difference note')
    expect(within(skillPlanSection).getByText(differenceNote)).toBeInTheDocument()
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
    expect(statTargetsSection).toHaveTextContent('47 at level 75 (22 allocated)')
    expect(statTargetsSection).toHaveTextContent('115 at level 75 (95 allocated)')
    expect(statTargetsSection).toHaveTextContent('283 at level 75 (258 allocated')
    expect(statTargetsSection).toHaveTextContent('Base 15; 0 points after the level 50 respec.')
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
    expect(
      within(gearSection).getAllByText(/Requirement: Sacred Targe: 86 Str/).length,
    ).toBeGreaterThanOrEqual(2)
    expect(within(gearSection).getByRole('heading', { level: 3, name: 'Weapon' })).toBeInTheDocument()
    expect(
      within(gearSection).getByRole('heading', { level: 3, name: 'Weapon swap' }),
    ).toBeInTheDocument()

    const mercenarySection = screen
      .getByRole('heading', { level: 2, name: 'Mercenary' })
      .closest('section')
    if (!mercenarySection) throw new Error('Missing mercenary section')
    expect(mercenarySection).toHaveTextContent('Act 2 Desert Mercenary with Might aura.')
    expect(mercenarySection).toHaveTextContent('Insight supplies Meditation')
    expect(mercenarySection).toHaveTextContent("Maxroll's Mercenary tab picks Might")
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
    expect(breakpointsSection).toHaveTextContent('48% FHR for 5 frames.')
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
        name: 'Which scepters and gear to keep',
      }),
    ).toBeInTheDocument()
    expect(within(gearGuideFold).getByText(page.gearGuide.keep[0])).toBeInTheDocument()

    const farmingFold = farmingHeading.closest('details')
    if (!farmingFold) throw new Error('Missing farming spots fold')
    expect(farmingFold).not.toHaveAttribute('open')
    expect(within(farmingFold).getByText('Chaos Sanctuary')).toBeInTheDocument()
    expect(within(farmingFold).getAllByText('Starter friendly').length).toBeGreaterThan(0)
    const notesFold = notesHeading.closest('details')
    if (!notesFold) throw new Error('Missing notes fold')
    expect(notesFold).not.toHaveAttribute('open')
    expect(within(notesFold).getByText('Conviction cap')).toBeInTheDocument()

    const { top, bottom } = navigationBars()
    expect(within(top).getByRole('button', { name: 'Next level' })).toBeDisabled()
    expect(within(bottom).getByRole('button', { name: 'Next level' })).toBeDisabled()
    const bottomPrevious = within(bottom).getByRole('button', { name: 'Previous: Level 75' })
    expect(bottomPrevious).toBeEnabled()
    fireEvent.click(bottomPrevious)
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'fist-of-heavens-paladin-sc',
      level: 75,
    })
  })
})

describe('BuildDetail Fist of Heavens Paladin navigation and fallbacks', () => {
  it('navigates between levels with buttons and keyboard, stopping at level 1 and endgame', () => {
    const onNavigate = renderDetail(1)
    const { bottom } = navigationBars()
    fireEvent.click(within(bottom).getByRole('button', { name: 'Next: Level 2' }))
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'fist-of-heavens-paladin-sc',
      level: 2,
    })

    onNavigate.mockClear()
    fireEvent.keyDown(window, { key: 'ArrowLeft' })
    expect(onNavigate).not.toHaveBeenCalled()
    fireEvent.keyDown(window, { key: 'ArrowRight' })
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'fist-of-heavens-paladin-sc',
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
      buildId: 'fist-of-heavens-paladin-sc',
      level: 75,
    })
  })

  it('jumps to the respec level and endgame from the picker', () => {
    const onNavigate = renderDetail(1)
    const picker = screen.getByLabelText('Level') as HTMLSelectElement
    expect(picker.value).toBe('1')

    fireEvent.change(picker, { target: { value: '50' } })
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'fist-of-heavens-paladin-sc',
      level: 50,
    })
    onNavigate.mockClear()
    fireEvent.change(picker, { target: { value: 'endgame' } })
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'fist-of-heavens-paladin-sc',
      level: 'endgame',
    })
  })

  it('falls back to level 1 for invalid levels and shows unavailable or unknown build notices', () => {
    renderDetail(999)
    expect(screen.getByRole('heading', { level: 2, name: 'Level 1' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { level: 2, name: 'Level 75' })).not.toBeInTheDocument()
    cleanup()

    const lodNavigate = renderDetail(50, { version: 'lod' })
    expect(screen.getByText('This build is not available in LoD.')).toBeInTheDocument()
    const back = screen.getByRole('link', { name: 'Back to builds' })
    expect(back).toHaveAttribute('href', '#/lod/builds')
    fireEvent.click(back)
    expect(lodNavigate).toHaveBeenCalledWith({ kind: 'builds', version: 'lod' })

    cleanup()
    renderDetail(undefined, { buildId: 'not-a-build' })
    expect(screen.getByText('That build is not in this guide.')).toBeInTheDocument()
    expect(
      screen.queryByRole('heading', { level: 1, name: 'Fist of Heavens Paladin' }),
    ).not.toBeInTheDocument()
  })

  it('parses Fist of Heavens Paladin routes and falls back for invalid levels and unknown ids', () => {
    expect(parseRoute('#/d2r/builds/fist-of-heavens-paladin-sc')).toEqual({
      kind: 'build',
      version: 'd2r',
      buildId: 'fist-of-heavens-paladin-sc',
    })
    expect(parseRoute('#/d2r-rotw/builds/fist-of-heavens-paladin-sc/50')).toEqual({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'fist-of-heavens-paladin-sc',
      level: 50,
    })
    expect(parseRoute('#/d2r-rotw/builds/fist-of-heavens-paladin-sc/endgame')).toEqual({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'fist-of-heavens-paladin-sc',
      level: 'endgame',
    })
    expect(parseRoute('#/d2r/builds/FIST-OF-HEAVENS-PALADIN-SC/75')).toEqual({
      kind: 'build',
      version: 'd2r',
      buildId: 'fist-of-heavens-paladin-sc',
      level: 75,
    })
    for (const invalid of ['0', '76', 'abc', '2.5', '-1']) {
      expect(parseRoute(`#/d2r/builds/fist-of-heavens-paladin-sc/${invalid}`)).toEqual({
        kind: 'build',
        version: 'd2r',
        buildId: 'fist-of-heavens-paladin-sc',
      })
    }
    expect(parseRoute('#/d2r/builds/not-a-build')).toEqual({
      kind: 'builds',
      version: 'd2r',
    })
    expect(parseRoute('#/lod/builds/fist-of-heavens-paladin-sc')).toEqual({
      kind: 'builds',
      version: 'lod',
    })
  })
})
