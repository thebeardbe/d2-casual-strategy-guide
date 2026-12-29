import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { BuildDetail } from './BuildDetail'
import { findBuildById, resolveBuildEndgame, resolveBuildLevel } from '../data/builds'
import { parseRoute } from '../lib/route'
import type { VersionId } from '../lib/version'

function requireFuryDruid() {
  const build = findBuildById('fury-druid-sc')
  if (!build) throw new Error('Missing fury-druid-sc build')
  return build
}

function renderDetail(
  level: number | 'endgame' | undefined,
  options?: { version?: VersionId; buildId?: string },
) {
  const onNavigate = vi.fn()
  const version = options?.version ?? 'd2r-rotw'
  const buildId = options?.buildId ?? 'fury-druid-sc'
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

function sectionByHeading(name: string) {
  const section = screen.getByRole('heading', { level: 2, name }).closest('section')
  if (!section) throw new Error(`Missing section ${name}`)
  return section
}

function statBox(title: string) {
  const box = screen
    .getByRole('heading', { level: 3, name: title })
    .closest<HTMLElement>('.build-stat-box')
  if (!box) throw new Error(`Missing ${title} stat box`)
  return box
}

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

describe('BuildDetail fury druid pages', () => {
  it('renders level 1 with Softcore identity, first actions, Druid base stats and a collapsed gear guide', () => {
    const build = requireFuryDruid()
    const page = resolveBuildLevel(build, 1)
    renderDetail(undefined)

    expect(screen.getByRole('heading', { level: 1, name: 'Fury Druid' })).toBeInTheDocument()
    expect(screen.getByText('Druid')).toBeInTheDocument()
    expect(screen.getByText('Softcore')).toBeInTheDocument()
    expect(screen.getByText('D2R · Reign of the Warlock')).toBeInTheDocument()
    expect(screen.getByText(build.summary)).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: 'Level 1' })).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('Level 1 of 75')
    expect(screen.getByText('Normal Act 1 with two-handers')).toBeInTheDocument()

    const actions = screen.getByRole('region', { name: 'Do this at level 1' })
    expect(
      within(actions).getByText(
        'Create the Druid on Softcore and Normal, start Act 1 and clear the Den of Evil.',
      ),
    ).toBeInTheDocument()
    expect(within(actions).getAllByRole('listitem').map((item) => item.textContent)).toEqual(
      page.actions,
    )

    const charStats = statBox('Character stats')
    expect(within(charStats).getByText('Strength 15')).toBeInTheDocument()
    expect(within(charStats).getByText('Dexterity 20')).toBeInTheDocument()
    expect(within(charStats).getByText('Vitality 25')).toBeInTheDocument()
    expect(within(charStats).getByText('Energy 20')).toBeInTheDocument()

    const statsSection = sectionByHeading('Stats')
    expect(
      within(statsSection).getByRole('heading', { level: 3, name: 'Why these stats' }),
    ).toBeInTheDocument()
    expect(statsSection).toHaveTextContent('Strength unlocks gear and adds physical damage to Fury.')
    expect(statsSection).toHaveTextContent('Put nothing in Energy. Base 20 is enough')
    expect(screen.getByText('Level 6: Large Axe in a Large Axe')).toBeInTheDocument()
    expect(screen.getByText('Level 13: Steel in a 2-socket axe')).toBeInTheDocument()
    expect(
      screen.getAllByText(/Hardcore Nightmare video for RotW \(aIHhK6Llw1Q\) is unavailable/).length,
    ).toBeGreaterThan(0)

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

  it('renders level 25 with the 10-point Lam Esen allocation and quests before the gear guide', () => {
    const build = requireFuryDruid()
    const page = resolveBuildLevel(build, 25)
    renderDetail(25)

    expect(screen.getByText(`Level 25 of 75 · ${page.phase.title}`)).toBeInTheDocument()
    const actions = screen.getByRole('region', { name: 'Do this at level 25' })
    expect(within(actions).getAllByRole('listitem').map((item) => item.textContent)).toEqual(
      page.actions,
    )
    expect(within(actions).getByText('Put 10 stat points into Vitality.')).toBeInTheDocument()
    expect(
      within(actions).getByText(/^Complete Lam Esen's Tome in Act 3:/),
    ).toBeInTheDocument()
    expect(within(actions).getByText(/^Complete Charsi imbue/)).toBeInTheDocument()

    const spentThisLevel = statBox('Points spent this level')
    expect(within(spentThisLevel).getByText('Vitality +10')).toBeInTheDocument()
    const spentSoFar = statBox('Points spent so far')
    expect(within(spentSoFar).getByText('Strength 45')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Dexterity 5')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Vitality 75')).toBeInTheDocument()
    const charStats = statBox('Character stats')
    expect(within(charStats).getByText('Strength 60')).toBeInTheDocument()
    expect(within(charStats).getByText('Dexterity 25')).toBeInTheDocument()
    expect(within(charStats).getByText('Vitality 100')).toBeInTheDocument()
    expect(within(charStats).getByText('Energy 20')).toBeInTheDocument()

    const questsSection = sectionByHeading('Quests')
    expect(
      within(questsSection).getByRole('heading', { level: 3, name: /^Lam Esen's Tome/ }),
    ).toBeInTheDocument()
    expect(
      within(questsSection).getByRole('heading', { level: 3, name: /^Charsi imbue \(Act 1 Quest 3\)/ }),
    ).toBeInTheDocument()
    expect(screen.queryByRole('heading', { level: 2, name: 'Shop' })).not.toBeInTheDocument()

    const gearGuideHeading = screen.getByRole('heading', {
      level: 2,
      name: page.gearGuide.title,
    })
    const gearGuideFold = gearGuideHeading.closest('details')
    if (!gearGuideFold) throw new Error('Missing level 25 gear guide fold')
    expect(gearGuideFold).not.toHaveAttribute('open')
    for (const sectionName of ['Farm', 'Quests', 'Notes']) {
      const heading = screen.getByRole('heading', { level: 2, name: sectionName })
      expect(
        heading.compareDocumentPosition(gearGuideHeading) & Node.DOCUMENT_POSITION_FOLLOWING,
        `level 25 gear guide comes after ${sectionName}`,
      ).toBeTruthy()
    }
  })

  it('renders the optional level 75 respec with 78 skill points, 375 stat points and 125/45/265/20', () => {
    const build = requireFuryDruid()
    const page = resolveBuildLevel(build, 75)
    const onNavigate = renderDetail(75)

    expect(screen.getByText(`Level 75 of 75 · ${page.phase.title}`)).toBeInTheDocument()
    expect(page.phase.title).toBe('Hell Acts 3 to 5 and the endgame kit')
    expect(screen.getByRole('status')).toHaveTextContent('Level 75 of 75')

    const callout = screen.getByRole('note', { name: 'Respec callout' })
    expect(callout).toHaveTextContent('Respec at level 75')
    expect(callout).toHaveTextContent(
      "Use Akara's free respec: 78 skill points and 375 stat points.",
    )
    expect(callout).toHaveTextContent('No respec is needed on the default path')
    expect(callout).toHaveTextContent('Rabies is the prerequisite for Fury')
    expect(callout).toHaveTextContent('full Summon Grizzly chain costs 5 points')
    expect(callout).toHaveTextContent('optional Hell switch to Oak Sage')

    const actions = screen.getByRole('region', { name: 'Do this at level 75' })
    const actionItems = within(actions).getAllByRole('listitem').map((item) => item.textContent)
    expect(actionItems).toEqual(page.actions)
    expect(
      within(actions).getByText(
        'Use the free Akara respec to reallocate 78 skill points: Werewolf 20, Lycanthropy 20, Fury 20, Feral Rage 15, Rabies 1, Oak Sage 1, Heart of Wolverine 1.',
      ),
    ).toBeInTheDocument()
    expect(
      within(actions).getByText(
        'Use the free respec to reallocate 375 stat points: 240 points into Vitality and 110 into Strength and 25 into Dexterity.',
      ),
    ).toBeInTheDocument()
    expect(within(actions).getByText("Equip The Reaper's Toll in a Thresher.")).toBeInTheDocument()
    expect(within(actions).queryByText(/^Complete Akara respec/)).not.toBeInTheDocument()

    expect(
      screen.getByText('78 skill points at the level 75 respec, 78 spent so far.'),
    ).toBeInTheDocument()
    expect(screen.getByText('Werewolf 20')).toBeInTheDocument()
    expect(screen.getByText('Lycanthropy 20')).toBeInTheDocument()
    expect(screen.getByText('Fury 20')).toBeInTheDocument()
    expect(screen.getByText('Feral Rage 15')).toBeInTheDocument()
    expect(screen.getByText('Rabies 1')).toBeInTheDocument()
    expect(screen.getByText('Oak Sage 1')).toBeInTheDocument()
    expect(screen.getByText('Heart of Wolverine 1')).toBeInTheDocument()

    const statsSection = sectionByHeading('Stats')
    expect(
      screen.getByText(
        'Respec stat plan: 375 points total (Strength 110, Dexterity 25, Vitality 240).',
      ),
    ).toBeInTheDocument()
    expect(
      within(statsSection).queryByRole('heading', { level: 3, name: 'Points spent this level' }),
    ).not.toBeInTheDocument()
    expect(within(statsSection).queryByText(/Vitality \+5/)).not.toBeInTheDocument()
    const spentSoFar = statBox('Points spent so far')
    expect(within(spentSoFar).getByText('Strength 110')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Dexterity 25')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Vitality 240')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Energy 0')).toBeInTheDocument()
    const charStats = statBox('Character stats')
    expect(within(charStats).getByText('Strength 125')).toBeInTheDocument()
    expect(within(charStats).getByText('Dexterity 45')).toBeInTheDocument()
    expect(within(charStats).getByText('Vitality 265')).toBeInTheDocument()
    expect(within(charStats).getByText('Energy 20')).toBeInTheDocument()
    expect(statsSection).toHaveTextContent("370 level-up points plus 5 from Normal Lam Esen's Tome")
    expect(statsSection).toHaveTextContent('110 Strength for 125 total')
    expect(statsSection).toHaveTextContent('240 Vitality for 265 total')
    expect(
      within(statsSection).getByRole('heading', { level: 3, name: 'Why these stats' }),
    ).toBeInTheDocument()

    const gearSection = sectionByHeading('Gear at this level')
    expect(within(gearSection).getByText("The Reaper's Toll")).toBeInTheDocument()
    expect(
      within(gearSection).getByText(
        "Requirement: Thresher base: 152 Str / 118 Dex / level 53; The Reaper's Toll requires level 75",
      ),
    ).toBeInTheDocument()

    const notesSection = sectionByHeading('Notes')
    expect(
      within(notesSection).getByRole('heading', { level: 3, name: 'Feral Rage maintenance' }),
    ).toBeInTheDocument()
    expect(
      within(notesSection).getByRole('heading', { level: 3, name: 'Level 75 and the Endgame page' }),
    ).toBeInTheDocument()

    const gearGuideHeading = screen.getByRole('heading', {
      level: 2,
      name: page.gearGuide.title,
    })
    const gearGuideFold = gearGuideHeading.closest('details')
    if (!gearGuideFold) throw new Error('Missing level 75 gear guide fold')
    expect(gearGuideFold).not.toHaveAttribute('open')
    for (const sectionName of ['Farm', 'Notes']) {
      const heading = screen.getByRole('heading', { level: 2, name: sectionName })
      expect(
        heading.compareDocumentPosition(gearGuideHeading) & Node.DOCUMENT_POSITION_FOLLOWING,
        `level 75 gear guide comes after ${sectionName}`,
      ).toBeTruthy()
    }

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
      buildId: 'fury-druid-sc',
      level: 'endgame',
    })
  })

  it('renders the fury druid endgame page with collapsed gear guide after Notes and boundary navigation', () => {
    const build = requireFuryDruid()
    const page = resolveBuildEndgame(build)
    const onNavigate = renderDetail('endgame')

    expect(screen.getByRole('status')).toHaveTextContent('Endgame · Level 75+')
    expect(screen.getByRole('heading', { level: 1, name: 'Fury Druid' })).toBeInTheDocument()
    expect(screen.getByText('Druid')).toBeInTheDocument()
    expect(screen.getByText('Softcore')).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: 'Endgame' })).toBeInTheDocument()
    expect(screen.getByText(page.endgame.summary)).toBeInTheDocument()

    const skillPlanSection = sectionByHeading('Skill plan')
    expect(skillPlanSection).toHaveTextContent(page.endgame.skillPlan.currentAt75)
    expect(skillPlanSection).toHaveTextContent(page.endgame.skillPlan.finalTarget)
    expect(skillPlanSection).toHaveTextContent(page.endgame.skillPlan.remaining)
    expect(skillPlanSection).toHaveTextContent(page.endgame.skillPlan.differenceNote ?? '')
    expect(skillPlanSection).toHaveTextContent('78 points spent')
    expect(skillPlanSection).toHaveTextContent('86 points total')
    expect(skillPlanSection).toHaveTextContent('8 Nightmare and Hell quest skill points')
    expect(skillPlanSection).toHaveTextContent('Raven 1, Summon Spirit Wolf 1, Summon Dire Wolf 1, Summon Grizzly 1, Werebear 1, Maul 1 and Heart of Wolverine +2')
    expect(skillPlanSection).toHaveTextContent('Nightmare and Hell Lam Esen\'s Tome also adds 10 stat points')

    const statTargetsSection = sectionByHeading('Stat targets')
    for (const stat of ['Strength', 'Dexterity', 'Vitality', 'Energy']) {
      expect(
        within(statTargetsSection).getByRole('heading', { level: 3, name: stat }),
      ).toBeInTheDocument()
    }
    expect(statTargetsSection).toHaveTextContent(
      '125 total at level 75 with 110 allocated plus base 15',
    )
    expect(statTargetsSection).toHaveTextContent(
      '45 total at level 75 with 25 allocated plus base 20',
    )
    expect(statTargetsSection).toHaveTextContent(
      '265 total at level 75 with 240 allocated plus base 25',
    )
    expect(statTargetsSection).toHaveTextContent('Base 20 with 0 allocated points.')
    expect(statTargetsSection).toHaveTextContent('The 10 Nightmare and Hell Lam Esen points take it to 275 total.')

    const gearSection = sectionByHeading('Gear')
    for (const heading of [
      'Weapon',
      'Off-hand (optional)',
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
    expect(
      within(gearSection).getAllByText(
        'Requirement: Archon Staff base: 34 Str / level 66; Eternity requires level 61',
      ).length,
    ).toBeGreaterThan(0)
    expect(
      within(gearSection).getAllByText(
        'Requirement: 2-socket axe base: Large Axe 35 Str / level 0; Steel requires level 13',
      ).length,
    ).toBeGreaterThan(0)
    expect(
      within(gearSection).getAllByText(
        "Requirement: Leather Gloves base: 0 Str / level 0; Death's Hand requires level 6",
      ).length,
    ).toBeGreaterThan(0)

    const mercenarySection = sectionByHeading('Mercenary')
    expect(mercenarySection).toHaveTextContent('Act 2 Desert Mercenary with Might.')
    expect(mercenarySection).toHaveTextContent('Insight solves mana early')
    expect(mercenarySection).toHaveTextContent("The Reaper's Toll")
    expect(mercenarySection).toHaveTextContent('Pride')
    for (const heading of ['Mercenary weapon', 'Mercenary armor', 'Mercenary helmet']) {
      expect(
        within(mercenarySection).getByRole('heading', { level: 3, name: heading }),
      ).toBeInTheDocument()
    }
    expect(
      within(mercenarySection).getAllByText(
        "Requirement: Thresher base: 152 Str / 118 Dex / level 53; The Reaper's Toll requires level 75",
      ).length,
    ).toBeGreaterThan(0)

    const breakpointsSection = sectionByHeading('Breakpoints')
    expect(breakpointsSection).toHaveTextContent(
      '42% FHR for 4 frames; 86% FHR for 3 frames.',
    )
    expect(breakpointsSection).toHaveTextContent('20 seconds at every level.')
    expect(breakpointsSection).toHaveTextContent('Refresh every 3 minutes (180 seconds).')
    expect(breakpointsSection).toHaveTextContent('No printed ladder; use the D2Planner.')
    for (const heading of [
      'Attack speed (Fury and Werewolf)',
      'Faster Hit Recovery (Werewolf)',
      'Faster Hit Recovery (human form)',
      'Block rate',
      'Feral Rage buff',
      'Mark of the Wolf and Mark of the Bear',
    ]) {
      expect(
        within(breakpointsSection).getByRole('heading', { level: 3, name: heading }),
      ).toBeInTheDocument()
    }

    const farmingHeading = screen.getByRole('heading', { level: 2, name: 'Farming spots' })
    const farmingFold = farmingHeading.closest('details')
    if (!farmingFold) throw new Error('Missing farming spots fold')
    expect(within(farmingFold).getAllByText('Starter friendly')).toHaveLength(7)
    expect(within(farmingFold).getByText('The Countess')).toBeInTheDocument()
    expect(within(farmingFold).getByText('Uber Tristram and Mini Ubers')).toBeInTheDocument()

    const notesHeading = screen.getByRole('heading', { level: 2, name: 'Notes' })
    const notesFold = notesHeading.closest('details')
    if (!notesFold) throw new Error('Missing notes fold')
    expect(
      within(notesFold).getByRole('heading', { level: 3, name: 'Unavailable video and chapter note' }),
    ).toBeInTheDocument()
    expect(
      within(notesFold).getByText(/Hardcore Nightmare video for RotW \(aIHhK6Llw1Q\) is unavailable/),
    ).toBeInTheDocument()
    expect(
      within(notesFold).getByRole('heading', { level: 3, name: 'Hidden prerequisites' }),
    ).toBeInTheDocument()
    expect(within(notesFold).getByText(/Fury requires one point in Rabies/)).toBeInTheDocument()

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
      buildId: 'fury-druid-sc',
      level: 75,
    })
  })
})

describe('BuildDetail fury druid navigation and fallbacks', () => {
  it('links the back action, runeword gear and level navigation boundaries', () => {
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
      buildId: 'fury-druid-sc',
      level: 2,
    })
    onNavigate.mockClear()
    fireEvent.keyDown(window, { key: 'ArrowLeft' })
    expect(onNavigate).not.toHaveBeenCalled()
    fireEvent.keyDown(window, { key: 'ArrowRight' })
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'fury-druid-sc',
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
      buildId: 'fury-druid-sc',
      level: 75,
    })

    cleanup()
    renderDetail(17)
    const stealthLink = screen.getByRole('link', { name: 'Stealth' })
    expect(stealthLink).toHaveAttribute('href', '#/d2r-rotw/runewords/stealth')
  })

  it('jumps to chosen fury druid levels and endgame from the picker and works in D2R', () => {
    const onNavigate = renderDetail(1)
    const picker = screen.getByLabelText('Level') as HTMLSelectElement
    expect(picker.value).toBe('1')

    fireEvent.change(picker, { target: { value: '25' } })
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'fury-druid-sc',
      level: 25,
    })
    onNavigate.mockClear()
    fireEvent.change(picker, { target: { value: '75' } })
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'fury-druid-sc',
      level: 75,
    })
    onNavigate.mockClear()
    fireEvent.change(picker, { target: { value: 'endgame' } })
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'fury-druid-sc',
      level: 'endgame',
    })

    cleanup()
    renderDetail(75, { version: 'd2r' })
    expect(screen.getByText('D2R')).toBeInTheDocument()
    expect(screen.getByRole('note', { name: 'Respec callout' })).toHaveTextContent(
      'Respec at level 75',
    )
  })

  it('falls back for invalid levels and handles unavailable or unknown builds', () => {
    renderDetail(999)
    expect(
      screen.getByRole('heading', { level: 2, name: 'Level 1' }),
    ).toBeInTheDocument()
    expect(
      screen.queryByRole('heading', { level: 2, name: 'Level 75' }),
    ).not.toBeInTheDocument()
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
      screen.queryByRole('heading', { level: 1, name: 'Fury Druid' }),
    ).not.toBeInTheDocument()
  })

  it('parses fury druid routes and falls back for invalid levels and unknown ids', () => {
    expect(parseRoute('#/d2r/builds/fury-druid-sc')).toEqual({
      kind: 'build',
      version: 'd2r',
      buildId: 'fury-druid-sc',
    })
    expect(parseRoute('#/d2r-rotw/builds/fury-druid-sc/25')).toEqual({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'fury-druid-sc',
      level: 25,
    })
    expect(parseRoute('#/d2r-rotw/builds/fury-druid-sc/75')).toEqual({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'fury-druid-sc',
      level: 75,
    })
    expect(parseRoute('#/d2r-rotw/builds/fury-druid-sc/endgame')).toEqual({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'fury-druid-sc',
      level: 'endgame',
    })
    expect(parseRoute('#/d2r/builds/FURY-DRUID-SC/75')).toEqual({
      kind: 'build',
      version: 'd2r',
      buildId: 'fury-druid-sc',
      level: 75,
    })
    for (const invalid of ['0', '76', 'abc', '2.5', '-1']) {
      expect(parseRoute(`#/d2r-rotw/builds/fury-druid-sc/${invalid}`)).toEqual({
        kind: 'build',
        version: 'd2r-rotw',
        buildId: 'fury-druid-sc',
      })
    }
    expect(parseRoute('#/d2r/builds/not-a-build')).toEqual({
      kind: 'builds',
      version: 'd2r',
    })
    expect(parseRoute('#/lod/builds/fury-druid-sc')).toEqual({
      kind: 'builds',
      version: 'lod',
    })
  })
})
