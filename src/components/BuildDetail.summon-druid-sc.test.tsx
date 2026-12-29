import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { BuildDetail } from './BuildDetail'
import { findBuildById, resolveBuildEndgame, resolveBuildLevel } from '../data/builds'
import { parseRoute } from '../lib/route'
import type { VersionId } from '../lib/version'

function requireSummonDruid() {
  const build = findBuildById('summon-druid-sc')
  if (!build) throw new Error('Missing summon-druid-sc build')
  return build
}

function renderDetail(
  level: number | 'endgame' | undefined,
  options?: { version?: VersionId; buildId?: string },
) {
  const onNavigate = vi.fn()
  const version = options?.version ?? 'd2r-rotw'
  const buildId = options?.buildId ?? 'summon-druid-sc'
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

describe('BuildDetail summon druid pages', () => {
  it('renders level 1 with Softcore identity, first actions, Druid base stats and a collapsed gear guide', () => {
    const build = requireSummonDruid()
    const page = resolveBuildLevel(build, 1)
    renderDetail(undefined)

    expect(screen.getByRole('heading', { level: 1, name: 'Summon Druid' })).toBeInTheDocument()
    expect(screen.getByText('Druid')).toBeInTheDocument()
    expect(screen.getByText('Softcore')).toBeInTheDocument()
    expect(screen.getByText('D2R · Reign of the Warlock')).toBeInTheDocument()
    expect(screen.getByText(build.summary)).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: 'Level 1' })).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('Level 1 of 75')
    expect(screen.getByText('Poison Creeper in the Blood Moor')).toBeInTheDocument()

    const actions = screen.getByRole('region', { name: 'Do this at level 1' })
    expect(
      within(actions).getByText(
        'Create the Druid on Softcore and Normal, start Act 1 and clear the Den of Evil.',
      ),
    ).toBeInTheDocument()
    expect(within(actions).getAllByRole('listitem').map((item) => item.textContent)).toEqual(
      page.actions,
    )
    expect(within(actions).queryByRole('note', { name: 'Respec callout' })).not.toBeInTheDocument()

    expect(screen.getByText('No skill points at level 1 yet.')).toBeInTheDocument()
    expect(screen.getByText('No skills learned yet.')).toBeInTheDocument()
    expect(screen.getByText('No points to spend at level 1.')).toBeInTheDocument()

    const charStats = statBox('Character stats')
    expect(within(charStats).getByText('Strength 15')).toBeInTheDocument()
    expect(within(charStats).getByText('Dexterity 20')).toBeInTheDocument()
    expect(within(charStats).getByText('Vitality 25')).toBeInTheDocument()
    expect(within(charStats).getByText('Energy 20')).toBeInTheDocument()

    const statsSection = sectionByHeading('Stats')
    expect(
      within(statsSection).getByRole('heading', { level: 3, name: 'Why these stats' }),
    ).toBeInTheDocument()
    expect(statsSection).toHaveTextContent('Gear only; Strength never raises pet damage.')
    expect(statsSection).toHaveTextContent('Base 20 is enough; put no points in Energy.')

    expect(screen.getByText('Level 5: Druid pelt with +skills in a Wolf Head')).toBeInTheDocument()
    expect(
      screen.getByText('Level 5: 2-socket gray body armor in a 2-socket body armor'),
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

  it('renders the level 26 respec callout with 27 skill points and 130 stat points', () => {
    const page = resolveBuildLevel(requireSummonDruid(), 26)
    const onNavigate = renderDetail(26)

    expect(screen.getByRole('heading', { level: 2, name: 'Level 26' })).toBeInTheDocument()
    expect(screen.getByText('Level 26 of 75 · Act 3, the respec and Mephisto')).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('Level 26 of 75')

    const callout = screen.getByRole('note', { name: 'Respec callout' })
    expect(callout).toHaveTextContent('Respec at level 26')
    expect(callout).toHaveTextContent("Use Akara's free respec: 27 skill points and 130 stat points.")
    expect(callout).toHaveTextContent(
      '27 points are 25 level-up points plus Den of Evil and Radament',
    )
    expect(callout).toHaveTextContent(
      'Raven 5, Oak Sage 1, Summon Spirit Wolf 1 and Summon Dire Wolf 20',
    )
    expect(callout).toHaveTextContent('omits Maul, Poison Creeper and Werewolf prerequisites')
    expect(callout).toHaveTextContent('adds Maul at 31 and Poison Creeper at 33')
    expect(callout).toHaveTextContent('Endgame page adds Werewolf 1 before Lycanthropy')

    const actions = screen.getByRole('region', { name: 'Do this at level 26' })
    expect(within(actions).getAllByRole('listitem').map((item) => item.textContent)).toEqual(
      page.actions,
    )
    expect(
      within(actions).getByText(
        'Use the free Akara respec to reallocate 27 skill points: Raven 5, Oak Sage 1, Summon Spirit Wolf 1, Summon Dire Wolf 20.',
      ),
    ).toBeInTheDocument()
    expect(
      within(actions).getByText(
        'Use the free respec to reallocate 130 stat points: 97 points into Vitality and 33 into Strength.',
      ),
    ).toBeInTheDocument()
    expect(
      within(actions).getByText(
        "Make Ancient's Pledge in a 3-socket Kite Shield (Ral + Ort + Tal) and equip it.",
      ),
    ).toBeInTheDocument()
    expect(within(actions).queryByText(/^Complete Akara respec/)).not.toBeInTheDocument()

    expect(
      screen.getByText('27 skill points at the level 26 respec, 27 spent so far.'),
    ).toBeInTheDocument()
    expect(screen.getByText('Raven 5')).toBeInTheDocument()
    expect(screen.getByText('Oak Sage 1')).toBeInTheDocument()
    expect(screen.getByText('Summon Spirit Wolf 1')).toBeInTheDocument()
    expect(screen.getByText('Summon Dire Wolf 20')).toBeInTheDocument()

    const statsSection = sectionByHeading('Stats')
    expect(
      within(statsSection).getByText(
        'Respec stat plan: 130 points total (Strength 33, Vitality 97).',
      ),
    ).toBeInTheDocument()
    expect(
      within(statsSection).queryByRole('heading', { level: 3, name: 'Points spent this level' }),
    ).not.toBeInTheDocument()
    const spentSoFar = statBox('Points spent so far')
    expect(within(spentSoFar).getByText('Strength 33')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Dexterity 0')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Vitality 97')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Energy 0')).toBeInTheDocument()
    const charStats = statBox('Character stats')
    expect(within(charStats).getByText('Strength 48')).toBeInTheDocument()
    expect(within(charStats).getByText('Dexterity 20')).toBeInTheDocument()
    expect(within(charStats).getByText('Vitality 122')).toBeInTheDocument()
    expect(within(charStats).getByText('Energy 20')).toBeInTheDocument()
    expect(statsSection).toHaveTextContent('The level 26 respec gives 130 stat points to reallocate')
    expect(statsSection).toHaveTextContent('33 into Strength for 48 total')
    expect(statsSection).toHaveTextContent('Dexterity stays at base 20')

    const gearSection = sectionByHeading('Gear at this level')
    expect(
      within(gearSection).getByText(
        "Requirement: 3-socket Kite Shield base: 47 Str; Ancient's Pledge requires level 21",
      ),
    ).toBeInTheDocument()

    const gearGuideHeading = screen.getByRole('heading', {
      level: 2,
      name: page.gearGuide.title,
    })
    const gearGuideFold = gearGuideHeading.closest('details')
    if (!gearGuideFold) throw new Error('Missing level 26 gear guide fold')
    expect(gearGuideFold).not.toHaveAttribute('open')
    for (const sectionName of ['Quests', 'Notes']) {
      const heading = screen.getByRole('heading', { level: 2, name: sectionName })
      expect(
        heading.compareDocumentPosition(gearGuideHeading) & Node.DOCUMENT_POSITION_FOLLOWING,
        `level 26 gear guide comes after ${sectionName}`,
      ).toBeTruthy()
    }

    const { top, bottom } = navigationBars()
    expect(within(top).getByRole('button', { name: 'Previous level' })).toBeEnabled()
    expect(within(top).getByRole('button', { name: 'Next level' })).toBeEnabled()
    expect(within(bottom).getByRole('button', { name: 'Previous: Level 25' })).toBeEnabled()
    const next = within(bottom).getByRole('button', { name: 'Next: Level 27' })
    fireEvent.click(next)
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'summon-druid-sc',
      level: 27,
    })
  })

  it('renders level 75 with 78 skill points, 375 stat points, 48/20/367/20 and Endgame navigation', () => {
    const page = resolveBuildLevel(requireSummonDruid(), 75)
    const onNavigate = renderDetail(75)

    expect(screen.getByText(`Level 75 of 75 · ${page.phase.title}`)).toBeInTheDocument()
    expect(screen.getByText('Hell Act 4-5, farming to 75 and the Spirit Monarch call')).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('Level 75 of 75')

    const actions = screen.getByRole('region', { name: 'Do this at level 75' })
    expect(within(actions).getAllByRole('listitem').map((item) => item.textContent)).toEqual(
      page.actions,
    )
    expect(
      within(actions).getByText('Put 1 skill point into Summon Spirit Wolf.'),
    ).toBeInTheDocument()
    expect(
      within(actions).getByText('Put all 5 stat points into Vitality.'),
    ).toBeInTheDocument()
    expect(
      within(actions).getByText(
        'Optional: Make Spirit Monarch in a 4-socket Monarch (Tal + Thul + Ort + Amn) and equip it.',
      ),
    ).toBeInTheDocument()
    expect(within(actions).getByText('Equip Bone Break.')).toBeInTheDocument()
    expect(
      within(actions).getByText('Optional: Equip Hellfire Torch in a Charm.'),
    ).toBeInTheDocument()

    expect(screen.getByText('1 skill point this level, 78 spent so far.')).toBeInTheDocument()
    for (const skill of [
      'Raven 20',
      'Oak Sage 1',
      'Summon Spirit Wolf 12',
      'Summon Dire Wolf 20',
      'Summon Grizzly 20',
      'Werebear 1',
      'Maul 1',
      'Shock Wave 1',
      'Poison Creeper 1',
      'Carrion Vine 1',
    ]) {
      expect(screen.getByText(skill), `skill total ${skill}`).toBeInTheDocument()
    }

    const spentThisLevel = statBox('Points spent this level')
    expect(within(spentThisLevel).getByText('Vitality +5')).toBeInTheDocument()
    const spentSoFar = statBox('Points spent so far')
    expect(within(spentSoFar).getByText('Strength 33')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Dexterity 0')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Vitality 342')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Energy 0')).toBeInTheDocument()
    const charStats = statBox('Character stats')
    expect(within(charStats).getByText('Strength 48')).toBeInTheDocument()
    expect(within(charStats).getByText('Dexterity 20')).toBeInTheDocument()
    expect(within(charStats).getByText('Vitality 367')).toBeInTheDocument()
    expect(within(charStats).getByText('Energy 20')).toBeInTheDocument()

    const gearSection = sectionByHeading('Gear at this level')
    expect(within(gearSection).getByText('Spirit Monarch')).toBeInTheDocument()
    expect(within(gearSection).getByText('Bone Break')).toBeInTheDocument()
    expect(within(gearSection).getByText('Hellfire Torch')).toBeInTheDocument()
    expect(
      within(gearSection).getByText(
        'Requirement: Monarch base: 156 Str / level 54; Spirit runes require level 25',
      ),
    ).toBeInTheDocument()
    expect(
      within(gearSection).getByText(
        'Requirement: Charm: no Strength or Dexterity requirement; Bone Break requires level 75',
      ),
    ).toBeInTheDocument()
    expect(
      within(gearSection).getAllByText('Requirement: level 75').length,
    ).toBeGreaterThan(0)
    expect(gearSection).toHaveTextContent('Base: Charm')

    const notesSection = sectionByHeading('Notes')
    expect(
      within(notesSection).getByRole('heading', {
        level: 3,
        name: /^Maxroll omitted prerequisites/,
      }),
    ).toBeInTheDocument()
    expect(
      within(notesSection).getByRole('heading', {
        level: 3,
        name: 'Level 75 and the Endgame page',
      }),
    ).toBeInTheDocument()
    expect(notesSection).toHaveTextContent(
      "Maxroll's printed list leaves out Maul for Shock Wave, Poison Creeper for Carrion Vine and Werewolf for Lycanthropy.",
    )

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
      buildId: 'summon-druid-sc',
      level: 'endgame',
    })
  })

  it('renders the summon druid endgame page with gear guide after Notes and boundary navigation', () => {
    const build = requireSummonDruid()
    const page = resolveBuildEndgame(build)
    const onNavigate = renderDetail('endgame')

    expect(screen.getByRole('status')).toHaveTextContent('Endgame · Level 75+')
    expect(screen.getByRole('heading', { level: 1, name: 'Summon Druid' })).toBeInTheDocument()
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
    expect(skillPlanSection).toHaveTextContent('8 Nightmare and Hell quest skill points')
    expect(skillPlanSection).toHaveTextContent('10 more stat points (5 per difficulty) for Vitality')
    expect(skillPlanSection).toHaveTextContent('omits Maul, Poison Creeper and Werewolf')
    expect(skillPlanSection).toHaveTextContent('Werewolf 1 is in the final target before Lycanthropy')
    expect(skillPlanSection).toHaveTextContent(
      'The 108-point Standard list counts Lycanthropy 1 and leaves 2 points spare at 99',
    )
    expect(skillPlanSection).toHaveTextContent(
      'those 2 spare points raise Lycanthropy from 1 to 3',
    )

    const statTargetsSection = sectionByHeading('Stat targets')
    for (const stat of ['Strength', 'Dexterity', 'Vitality', 'Energy']) {
      expect(
        within(statTargetsSection).getByRole('heading', { level: 3, name: stat }),
      ).toBeInTheDocument()
    }
    expect(statTargetsSection).toHaveTextContent(
      '48 for a Broad Sword Spirit base and a 47 Strength Kite Shield at level 75',
    )
    expect(statTargetsSection).toHaveTextContent('Base 20 with 0 allocated points; 35 for a Flail Heart of the Oak')
    expect(statTargetsSection).toHaveTextContent('342 points at level 75 for 367 total Vitality')
    expect(statTargetsSection).toHaveTextContent('Base 20 with 0 allocated points.')

    const gearSection = sectionByHeading('Gear')
    for (const heading of [
      'Weapon',
      'Shield',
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
      within(gearSection).getAllByText('Requirement: 4-socket Crystal Sword base: 43 Str; Spirit requires level 25')
        .length,
    ).toBeGreaterThan(0)
    expect(
      within(gearSection).getAllByText('Requirement: Monarch base: 156 Str / level 54; Spirit runes require level 25')
        .length,
    ).toBeGreaterThan(0)
    expect(gearSection).toHaveTextContent("Totemic Mask base: 65 Str / level 41; Jalal's Mane requires level 42")
    expect(gearSection).toHaveTextContent('Mage Plate base: 55 Str; Enigma requires level 65')
    expect(gearSection).toHaveTextContent('Charm: no Strength or Dexterity requirement; Bone Break requires level 75')

    const mercenarySection = sectionByHeading('Mercenary')
    expect(mercenarySection).toHaveTextContent('Act 2 Desert Mercenary with Might aura.')
    expect(mercenarySection).toHaveTextContent('Insight and cheap gear first')
    expect(mercenarySection).toHaveTextContent("The Reaper's Toll, Fortitude and Guillaume's Face")
    expect(mercenarySection).toHaveTextContent('Infinity is not recommended')
    for (const heading of ['Mercenary weapon', 'Mercenary armor', 'Mercenary helmet']) {
      expect(
        within(mercenarySection).getByRole('heading', { level: 3, name: heading }),
      ).toBeInTheDocument()
    }
    expect(mercenarySection).toHaveTextContent('4-socket Bill base: 95 Str / level 25; Insight requires level 27')
    expect(mercenarySection).toHaveTextContent("Thresher base: 152 Str / 118 Dex / level 53; The Reaper's Toll requires level 75")

    const breakpointsSection = sectionByHeading('Breakpoints')
    for (const heading of [
      'Faster Cast Rate (FCR)',
      'Faster Hit Recovery (FHR)',
      'Faster Block Rate (FBR)',
      'Werebear form',
      'Mercenary Jab',
    ]) {
      expect(
        within(breakpointsSection).getByRole('heading', { level: 3, name: heading }),
      ).toBeInTheDocument()
    }
    expect(breakpointsSection).toHaveTextContent('99% FCR first, then 163%')
    expect(breakpointsSection).toHaveTextContent('0, 4, 10, 11, 19, 30, 46, 63, 68, 99, 142 and 163')
    expect(breakpointsSection).toHaveTextContent('63% FHR breakpoint')
    expect(breakpointsSection).toHaveTextContent('9 frame Jab at 75% increased attack speed.')
    expect(breakpointsSection).toHaveTextContent('You cannot cast Teleport while shapeshifted.')

    const farmingHeading = screen.getByRole('heading', { level: 2, name: 'Farming spots' })
    const farmingFold = farmingHeading.closest('details')
    if (!farmingFold) throw new Error('Missing farming spots fold')
    expect(within(farmingFold).getAllByText('Starter friendly')).toHaveLength(11)
    expect(within(farmingFold).getByText('Mausoleum')).toBeInTheDocument()
    expect(within(farmingFold).getByText('Ancient Tunnels')).toBeInTheDocument()
    expect(within(farmingFold).getByText('Baal and the Waves')).toBeInTheDocument()

    const notesHeading = screen.getByRole('heading', { level: 2, name: 'Notes' })
    const notesFold = notesHeading.closest('details')
    if (!notesFold) throw new Error('Missing notes fold')
    expect(
      within(notesFold).getByRole('heading', { level: 3, name: 'Max order' }),
    ).toBeInTheDocument()
    expect(
      within(notesFold).getByRole('heading', { level: 3, name: 'Werebear and Shock Wave' }),
    ).toBeInTheDocument()
    expect(
      within(notesFold).getByRole('heading', { level: 3, name: 'Carrion Vine is optional' }),
    ).toBeInTheDocument()
    expect(
      within(notesFold).getByRole('heading', { level: 3, name: 'Gear above level 75' }),
    ).toBeInTheDocument()
    expect(notesFold).toHaveTextContent('One point each in Werebear, Maul and Shock Wave')
    expect(notesFold).toHaveTextContent('Bone Break sets physical immunes to 95% physical resistance')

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
      buildId: 'summon-druid-sc',
      level: 75,
    })
  })
})

describe('BuildDetail summon druid navigation and fallbacks', () => {
  it('links the back action and navigates between 1, 26, 75 and endgame with buttons and keys', () => {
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
      buildId: 'summon-druid-sc',
      level: 2,
    })
    onNavigate.mockClear()
    fireEvent.keyDown(window, { key: 'ArrowLeft' })
    expect(onNavigate).not.toHaveBeenCalled()
    fireEvent.keyDown(window, { key: 'ArrowRight' })
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'summon-druid-sc',
      level: 2,
    })

    cleanup()
    const respecNavigate = renderDetail(26)
    fireEvent.keyDown(window, { key: 'ArrowLeft' })
    expect(respecNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'summon-druid-sc',
      level: 25,
    })
    respecNavigate.mockClear()
    fireEvent.keyDown(window, { key: 'ArrowRight' })
    expect(respecNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'summon-druid-sc',
      level: 27,
    })

    cleanup()
    const endgameNavigate = renderDetail('endgame')
    fireEvent.keyDown(window, { key: 'ArrowRight' })
    expect(endgameNavigate).not.toHaveBeenCalled()
    fireEvent.keyDown(window, { key: 'ArrowLeft' })
    expect(endgameNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'summon-druid-sc',
      level: 75,
    })
  })

  it('jumps to 26, 75 and endgame from the picker and works in D2R', () => {
    const onNavigate = renderDetail(1)
    const picker = screen.getByLabelText('Level') as HTMLSelectElement
    expect(picker.value).toBe('1')

    fireEvent.change(picker, { target: { value: '26' } })
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'summon-druid-sc',
      level: 26,
    })
    onNavigate.mockClear()
    fireEvent.change(picker, { target: { value: '75' } })
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'summon-druid-sc',
      level: 75,
    })
    onNavigate.mockClear()
    fireEvent.change(picker, { target: { value: 'endgame' } })
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'summon-druid-sc',
      level: 'endgame',
    })

    cleanup()
    const d2rNavigate = renderDetail(26, { version: 'd2r' })
    expect(screen.getByText('D2R')).toBeInTheDocument()
    expect(screen.getByRole('note', { name: 'Respec callout' })).toHaveTextContent(
      'Respec at level 26',
    )
    const respecNavigation = navigationBars()
    fireEvent.click(
      within(respecNavigation.bottom).getByRole('button', { name: 'Previous: Level 25' }),
    )
    expect(d2rNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r',
      buildId: 'summon-druid-sc',
      level: 25,
    })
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

    const lodNavigate = renderDetail(26, { version: 'lod' })
    expect(screen.getByText('This build is not available in LoD.')).toBeInTheDocument()
    const back = screen.getByRole('link', { name: 'Back to builds' })
    expect(back).toHaveAttribute('href', '#/lod/builds')
    fireEvent.click(back)
    expect(lodNavigate).toHaveBeenCalledWith({ kind: 'builds', version: 'lod' })
    cleanup()

    renderDetail(undefined, { buildId: 'not-a-build' })
    expect(screen.getByText('That build is not in this guide.')).toBeInTheDocument()
    expect(
      screen.queryByRole('heading', { level: 1, name: 'Summon Druid' }),
    ).not.toBeInTheDocument()
  })

  it('parses summon druid routes and falls back for invalid levels and unknown ids', () => {
    expect(parseRoute('#/d2r/builds/summon-druid-sc')).toEqual({
      kind: 'build',
      version: 'd2r',
      buildId: 'summon-druid-sc',
    })
    expect(parseRoute('#/d2r-rotw/builds/summon-druid-sc/26')).toEqual({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'summon-druid-sc',
      level: 26,
    })
    expect(parseRoute('#/d2r-rotw/builds/summon-druid-sc/75')).toEqual({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'summon-druid-sc',
      level: 75,
    })
    expect(parseRoute('#/d2r-rotw/builds/summon-druid-sc/endgame')).toEqual({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'summon-druid-sc',
      level: 'endgame',
    })
    expect(parseRoute('#/d2r/builds/SUMMON-DRUID-SC/75')).toEqual({
      kind: 'build',
      version: 'd2r',
      buildId: 'summon-druid-sc',
      level: 75,
    })
    for (const invalid of ['0', '76', 'abc', '2.5', '-1']) {
      expect(parseRoute(`#/d2r-rotw/builds/summon-druid-sc/${invalid}`)).toEqual({
        kind: 'build',
        version: 'd2r-rotw',
        buildId: 'summon-druid-sc',
      })
    }
    expect(parseRoute('#/d2r/builds/not-a-build')).toEqual({
      kind: 'builds',
      version: 'd2r',
    })
    expect(parseRoute('#/lod/builds/summon-druid-sc')).toEqual({
      kind: 'builds',
      version: 'lod',
    })
  })
})
