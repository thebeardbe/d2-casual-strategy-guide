import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { BuildDetail } from './BuildDetail'
import { findBuildById, resolveBuildEndgame, resolveBuildLevel } from '../data/builds'
import { parseRoute } from '../lib/route'
import type { VersionId } from '../lib/version'

function requireBloodBoil() {
  const build = findBuildById('blood-boil-warlock-sc')
  if (!build) throw new Error('Missing blood-boil-warlock-sc build')
  return build
}

function renderDetail(
  level: number | 'endgame' | undefined,
  options?: { version?: VersionId; buildId?: string },
) {
  const onNavigate = vi.fn()
  const version = options?.version ?? 'd2r-rotw'
  const buildId = options?.buildId ?? 'blood-boil-warlock-sc'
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
  const box = screen
    .getByRole('heading', { level: 3, name: title })
    .closest<HTMLElement>('.build-stat-box')
  if (!box) throw new Error(`Missing ${title} box`)
  return box
}

function sectionFor(title: string) {
  const section = screen
    .getByRole('heading', { level: 2, name: title })
    .closest<HTMLElement>('section')
  if (!section) throw new Error(`Missing ${title} section`)
  return section
}

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

describe('BuildDetail blood boil warlock pages', () => {
  it('renders level 1 with Softcore identity, overview, Warlock base stats and a collapsed gear guide', () => {
    const build = requireBloodBoil()
    const page = resolveBuildLevel(build, 1)
    renderDetail(undefined)

    expect(
      screen.getByRole('heading', { level: 1, name: 'Blood Boil Warlock' }),
    ).toBeInTheDocument()
    expect(screen.getByText('Warlock')).toBeInTheDocument()
    expect(screen.getByText('Softcore')).toBeInTheDocument()
    expect(screen.queryByText('Hardcore')).not.toBeInTheDocument()
    expect(screen.getByText('D2R · Reign of the Warlock')).toBeInTheDocument()
    expect(screen.getByText(build.summary)).toBeInTheDocument()

    const header = screen.getByRole('heading', { level: 1 }).closest('header')
    if (!header) throw new Error('Missing level 1 header')
    const headerItems = within(header)
      .getAllByRole('listitem')
      .map((item) => item.textContent)
    for (const tag of build.playstyleTags) {
      expect(headerItems, `header tag ${tag}`).toContain(tag)
    }

    const aboutHeading = screen.getByRole('heading', { level: 2, name: 'About this build' })
    const about = aboutHeading.closest('details')
    if (!about) throw new Error('Missing About this build fold')
    expect(within(about).getByText(build.overview.why)).toBeInTheDocument()
    for (const line of build.overview.strengths) {
      expect(within(about).getByText(line)).toBeInTheDocument()
    }
    for (const line of build.overview.goodToKnow) {
      expect(within(about).getByText(line)).toBeInTheDocument()
    }

    expect(screen.getByRole('heading', { level: 2, name: 'Level 1' })).toBeInTheDocument()
    expect(screen.getByText('Miasma Bolt in Act 1 Normal')).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('Level 1 of 75')

    const actions = screen.getByRole('region', { name: 'Do this at level 1' })
    expect(within(actions).getAllByRole('listitem').map((item) => item.textContent)).toEqual(
      page.actions,
    )
    expect(
      within(actions).getByText(
        'Create the Warlock on Softcore and Normal, start Act 1 and clear the Den of Evil.',
      ),
    ).toBeInTheDocument()
    expect(within(actions).queryByRole('note', { name: 'Respec callout' })).not.toBeInTheDocument()

    expect(screen.getByText('No skill points at level 1 yet.')).toBeInTheDocument()
    expect(screen.getByText('No skills learned yet.')).toBeInTheDocument()

    const charStats = statBox('Character stats')
    expect(within(charStats).getByText('Strength 15')).toBeInTheDocument()
    expect(within(charStats).getByText('Dexterity 20')).toBeInTheDocument()
    expect(within(charStats).getByText('Vitality 25')).toBeInTheDocument()
    expect(within(charStats).getByText('Energy 20')).toBeInTheDocument()

    const thisLevel = statBox('Points spent this level')
    expect(within(thisLevel).getByText('No points to spend at level 1.')).toBeInTheDocument()

    const rationale = screen
      .getByRole('heading', { level: 3, name: 'Why these stats' })
      .closest<HTMLElement>('.build-stat-rationale')
    if (!rationale) throw new Error('Missing Why these stats block')
    const rationaleItems = within(rationale).getAllByRole('listitem')
    expect(rationaleItems).toHaveLength(4)
    expect(rationaleItems.map((item) => item.textContent?.split(':')[0])).toEqual([
      'Strength',
      'Dexterity',
      'Vitality',
      'Energy',
    ])
    expect(rationale).toHaveTextContent(/Strength only unlocks gear and never raises Blood Boil or Summon Tainted damage/)
    expect(rationale).toHaveTextContent(/Base 20 Energy is enough/)
    for (const item of rationaleItems) {
      expect(item.textContent, 'stat rationale derived marker').not.toContain('(derived)')
    }

    expect(screen.getByRole('heading', { level: 3, name: 'Coming up' })).toBeInTheDocument()
    expect(screen.getByText('Level 2: +Warlock skill dagger in a Dagger')).toBeInTheDocument()
    expect(screen.getByText('Level 17: Stealth in a 2-socket Leather Armor')).toBeInTheDocument()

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

    expect(screen.getByRole('link', { name: 'Back to builds' })).toHaveAttribute(
      'href',
      '#/d2r-rotw/builds',
    )
    const { top, bottom } = navigationBars()
    expect(within(top).getByRole('button', { name: 'Previous level' })).toBeDisabled()
    expect(within(top).getByRole('button', { name: 'Next level' })).toBeEnabled()
    expect(within(bottom).getByRole('button', { name: 'Next: Level 2' })).toBeEnabled()
    expect(screen.getAllByRole('option')).toHaveLength(76)
  })

  it('renders level 25 with the Lam Esen 10 stat points, Engorge and a collapsed guide after Farm, Quests and Notes', () => {
    const build = requireBloodBoil()
    const page = resolveBuildLevel(build, 25)
    renderDetail(25)

    expect(screen.getByText('Level 25 of 75 · Engorge and the Blood Boil loop')).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('Level 25 of 75')

    const actions = screen.getByRole('region', { name: 'Do this at level 25' })
    expect(within(actions).getAllByRole('listitem').map((item) => item.textContent)).toEqual(
      page.actions,
    )
    expect(within(actions).getByText('Put 1 skill point into Engorge.')).toBeInTheDocument()
    expect(within(actions).getByText('Put 10 stat points into Vitality.')).toBeInTheDocument()
    expect(
      within(actions).getByText(
        'Make Spirit in a 4-socket Crystal Sword or Broad Sword from Act 5 and equip it around level 30 to 31 when your Strength reaches 43 to 48.',
      ),
    ).toBeInTheDocument()
    expect(
      within(actions).getByText(/^Complete Lam Esen's Tome in Act 3:/),
    ).toBeInTheDocument()
    expect(
      within(actions).getByText(/^Complete Larzuk socket reward in Act 5:/),
    ).toBeInTheDocument()

    expect(screen.getByText('1 skill point this level, 26 spent so far.')).toBeInTheDocument()
    const skillsSection = sectionFor('Skills')
    expect(within(skillsSection).getByText('Demonic Mastery 11')).toBeInTheDocument()
    expect(within(skillsSection).getByText('Summon Tainted 7')).toBeInTheDocument()
    expect(within(skillsSection).getByText('Blood Boil 4')).toBeInTheDocument()
    expect(within(skillsSection).getByText('Engorge 1')).toBeInTheDocument()
    expect(within(skillsSection).getByText('Summon Goatman 1')).toBeInTheDocument()
    expect(within(skillsSection).getByText('Blood Oath 1')).toBeInTheDocument()
    expect(within(skillsSection).getByText('Death Mark 1')).toBeInTheDocument()

    const thisLevel = statBox('Points spent this level')
    expect(within(thisLevel).getByText('Vitality +10')).toBeInTheDocument()
    const spentSoFar = statBox('Points spent so far')
    expect(within(spentSoFar).getByText('Strength 10')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Dexterity 0')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Vitality 115')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Energy 0')).toBeInTheDocument()
    const charStats = statBox('Character stats')
    expect(within(charStats).getByText('Strength 25')).toBeInTheDocument()
    expect(within(charStats).getByText('Dexterity 20')).toBeInTheDocument()
    expect(within(charStats).getByText('Vitality 140')).toBeInTheDocument()
    expect(within(charStats).getByText('Energy 20')).toBeInTheDocument()

    const gearSection = sectionFor('Gear at this level')
    expect(
      within(gearSection).getByText(
        'Requirement: 4-socket Crystal Sword base: 43 Str; Spirit requires level 25',
      ),
    ).toBeInTheDocument()
    expect(
      within(gearSection).getByText(
        'At level 25 your planned stats are 25 Strength and 20 Dexterity, short of 43 Strength. Move 18 points from Vitality into Strength.',
      ),
    ).toBeInTheDocument()

    expect(screen.getByRole('heading', { level: 3, name: /^Lam Esen's Tome/ })).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 3, name: /^Larzuk socket reward/ })).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { level: 3, name: /^Normal Lam Esen points go into Vitality/ }),
    ).toBeInTheDocument()

    const farmHeading = screen.getByRole('heading', { level: 2, name: 'Farm' })
    const questsHeading = screen.getByRole('heading', { level: 2, name: 'Quests' })
    const notesHeading = screen.getByRole('heading', { level: 2, name: 'Notes' })
    const gearGuideHeading = screen.getByRole('heading', {
      level: 2,
      name: page.gearGuide.title,
    })
    expect(
      farmHeading.compareDocumentPosition(questsHeading) & Node.DOCUMENT_POSITION_FOLLOWING,
      'Farm comes before Quests',
    ).toBeTruthy()
    expect(
      questsHeading.compareDocumentPosition(notesHeading) & Node.DOCUMENT_POSITION_FOLLOWING,
      'Quests come before Notes',
    ).toBeTruthy()
    expect(
      notesHeading.compareDocumentPosition(gearGuideHeading) & Node.DOCUMENT_POSITION_FOLLOWING,
      'gear guide comes after Notes',
    ).toBeTruthy()
    const gearGuide = gearGuideHeading.closest('details')
    expect(gearGuide).not.toBeNull()
    expect(gearGuide).not.toHaveAttribute('open')
  })

  it('renders the level 75 no-respec Demon tree with 78 skills, 375 stats and Endgame navigation', () => {
    const build = requireBloodBoil()
    const page = resolveBuildLevel(build, 75)
    const onNavigate = renderDetail(75)

    expect(screen.getByText('Level 75 of 75 · Hell Acts 4 and 5, Ancients and Baal')).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('Level 75 of 75')
    expect(screen.getByText('Softcore')).toBeInTheDocument()

    const callout = screen.getByRole('note', { name: 'Respec callout' })
    expect(callout).toHaveTextContent('Respec at level 75')
    expect(callout).toHaveTextContent(
      "Use Akara's free respec: 78 skill points and 375 stat points.",
    )
    expect(within(callout).getByText(build.skillPlan.respecNote)).toBeInTheDocument()
    expect(callout).toHaveTextContent('No respec is needed on this route')
    expect(callout).toHaveTextContent('78-point Demon build')
    expect(callout).toHaveTextContent('74 level-up points plus the four Normal quest points')
    expect(callout).toHaveTextContent(
      'Bind Demon needs Engorge and Summon Defiler plus their prerequisite chain',
    )
    expect(callout).toHaveTextContent('Maxroll Standard and Icy Veins endgame trees are level 99 targets')

    const actions = screen.getByRole('region', { name: 'Do this at level 75' })
    expect(within(actions).getAllByRole('listitem').map((item) => item.textContent)).toEqual(
      page.actions,
    )
    const respecAction = within(actions).getByText(
      /^Use the free Akara respec to reallocate 78 skill points:/,
    )
    for (const phrase of [
      'Blood Boil 20',
      'Demonic Mastery 20',
      'Summon Tainted 20',
      'Engorge 12',
      'Summon Goatman 1',
      'Blood Oath 1',
      'Death Mark 1',
      'Levitate 1',
      'Echoing Strike 1',
      'Blade Warp 1',
    ]) {
      expect(respecAction, `level 75 respec lists ${phrase}`).toHaveTextContent(phrase)
    }
    expect(
      within(actions).getByText(
        'Use the free respec to reallocate 375 stat points: 342 points into Vitality and 33 into Strength.',
      ),
    ).toBeInTheDocument()
    expect(
      within(actions).getByText(
        'Equip Crafted Flame Rift (fire sunder) in a Sunder Charm.',
      ),
    ).toBeInTheDocument()
    expect(
      within(actions).getByText('Equip Hellfire Torch and Annihilus in a Charm.'),
    ).toBeInTheDocument()
    expect(within(actions).queryByText(/^Complete Akara respec/)).not.toBeInTheDocument()

    expect(
      screen.getByText('78 skill points at the level 75 respec, 78 spent so far.'),
    ).toBeInTheDocument()
    const skillsSection = sectionFor('Skills')
    for (const line of [
      'Blood Boil 20',
      'Demonic Mastery 20',
      'Summon Tainted 20',
      'Engorge 12',
      'Summon Goatman 1',
      'Blood Oath 1',
      'Death Mark 1',
      'Levitate 1',
      'Echoing Strike 1',
      'Blade Warp 1',
    ]) {
      expect(within(skillsSection).getByText(line), `level 75 total ${line}`).toBeInTheDocument()
    }
    expect(within(skillsSection).getByText('Put 20 points into Blood Boil.')).toBeInTheDocument()
    expect(
      within(skillsSection).getByText(/One point is the prerequisite for Echoing Strike and Blade Warp\./),
    ).toBeInTheDocument()

    expect(
      screen.getByText('Respec stat plan: 375 points total (Strength 33, Vitality 342).'),
    ).toBeInTheDocument()
    const statsSection = sectionFor('Stats')
    expect(
      within(statsSection).queryByRole('heading', { level: 3, name: 'Points spent this level' }),
    ).not.toBeInTheDocument()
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
    expect(statsSection).toHaveTextContent('No respec is needed on this route')
    expect(
      within(statsSection).getByRole('heading', { level: 3, name: 'Why these stats' }),
    ).toBeInTheDocument()

    const gearSection = sectionFor('Gear at this level')
    expect(
      within(gearSection).getByText(
        'Requirement: Charm: no Strength or Dexterity requirement; fire sunder unique requires level 75',
      ),
    ).toBeInTheDocument()
    expect(
      within(gearSection).getByText(
        'Requirement: Charms: no Strength or Dexterity requirement; Hellfire Torch requires level 75 and Annihilus requires level 70',
      ),
    ).toBeInTheDocument()

    const notesHeading = screen.getByRole('heading', { level: 2, name: 'Notes' })
    expect(screen.getByRole('heading', { level: 3, name: 'Level 75 and the Endgame page' })).toBeInTheDocument()
    const gearGuideHeading = screen.getByRole('heading', {
      level: 2,
      name: page.gearGuide.title,
    })
    expect(
      notesHeading.compareDocumentPosition(gearGuideHeading) & Node.DOCUMENT_POSITION_FOLLOWING,
      'level 75 gear guide comes after Notes',
    ).toBeTruthy()
    const gearGuide = gearGuideHeading.closest('details')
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
      buildId: 'blood-boil-warlock-sc',
      level: 'endgame',
    })
  })

  it('renders the Blood Boil endgame page with gear, mercenary, breakpoints, conflict notes, farming and a collapsed guide', () => {
    const build = requireBloodBoil()
    const page = resolveBuildEndgame(build)
    const onNavigate = renderDetail('endgame')

    expect(screen.getByRole('status')).toHaveTextContent('Endgame · Level 75+')
    expect(
      screen.getByRole('heading', { level: 1, name: 'Blood Boil Warlock' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: 'Endgame' })).toBeInTheDocument()
    expect(screen.getByText('Warlock')).toBeInTheDocument()
    expect(screen.getByText('Softcore')).toBeInTheDocument()
    expect(screen.getByText(page.endgame.summary)).toBeInTheDocument()
    expect(screen.getByText(page.endgame.skillPlan.currentAt75)).toBeInTheDocument()
    expect(screen.getByText(page.endgame.skillPlan.finalTarget)).toBeInTheDocument()
    const remaining = screen.getByText(page.endgame.skillPlan.remaining)
    expect(remaining).toHaveTextContent('8 Nightmare and Hell quest skill points')
    expect(remaining).toHaveTextContent('4 per difficulty')
    expect(remaining).toHaveTextContent('10 more stat points')
    expect(remaining).toHaveTextContent('5 per difficulty')
    expect(screen.getByText(page.endgame.skillPlan.differenceNote ?? '')).toBeInTheDocument()

    const statTargetsSection = sectionFor('Stat targets')
    for (const target of page.endgame.statTargets) {
      expect(
        within(statTargetsSection).getByRole('heading', { level: 3, name: target.stat }),
      ).toBeInTheDocument()
      expect(within(statTargetsSection).getByText(target.target)).toBeInTheDocument()
      expect(within(statTargetsSection).getByText(target.note)).toBeInTheDocument()
    }
    expect(statTargetsSection).toHaveTextContent('48 total at level 75')
    expect(statTargetsSection).toHaveTextContent('342 allocated points at level 75 for 367 total Vitality')

    expect(
      screen.getAllByText(
        /Requirement: Kriss base: 45 Dex \/ level 0; Void requires level 69/,
      ).length,
    ).toBeGreaterThan(0)
    expect(
      screen.getAllByText(
        /Requirement: Occult Tome base: 82 Str \/ level 49; unique requires level 78/,
      ).length,
    ).toBeGreaterThan(0)
    expect(
      screen.getAllByText(/Requirement: Mage Plate base: 55 Str \/ level 25; Enigma requires level 65/)
        .length,
    ).toBeGreaterThan(0)

    const mercenarySection = sectionFor('Mercenary')
    expect(within(mercenarySection).getByText(page.endgame.mercenary.choice)).toBeInTheDocument()
    expect(within(mercenarySection).getByText(page.endgame.mercenary.note)).toBeInTheDocument()
    expect(
      within(mercenarySection).getByText(page.endgame.mercenary.differenceNote ?? ''),
    ).toBeInTheDocument()
    expect(
      within(mercenarySection).getByRole('heading', { level: 3, name: 'Mercenary weapon' }),
    ).toBeInTheDocument()
    expect(
      within(mercenarySection).getByRole('heading', { level: 3, name: 'Mercenary armor' }),
    ).toBeInTheDocument()
    expect(
      within(mercenarySection).getByRole('heading', { level: 3, name: 'Mercenary helmet' }),
    ).toBeInTheDocument()

    const breakpointsSection = sectionFor('Breakpoints')
    expect(breakpointsSection).toHaveTextContent(
      '75% floor and 125% target on the Standard setup; 100% on the Starter and Magic Find setups.',
    )
    expect(breakpointsSection).toHaveTextContent('0, 9, 18, 30, 48, 75 and 125%')
    expect(breakpointsSection).toHaveTextContent('Blood Boil has no cast delay and is sped up by FCR')
    expect(breakpointsSection).toHaveTextContent('At least 26% Faster Hit Recovery.')
    expect(breakpointsSection).toHaveTextContent(
      'No Softcore target; 32% to 52% FBR only matters on Hardcore with a block setup.',
    )
    expect(breakpointsSection).toHaveTextContent(
      'No player target; IAS only matters on the mercenary and the Tainted demons.',
    )

    const notesHeading = screen.getByRole('heading', { level: 2, name: 'Notes' })
    const notesFold = notesHeading.closest('details')
    if (!notesFold) throw new Error('Missing Notes fold')
    for (const title of [
      'No Blood Boil leveling guide',
      'Demonic Mastery cap conflict',
      'Bind Demon and Sigil conflict',
      'Blood Oath level conflict',
      'Weapon conflict',
      'Mercenary aura conflict',
      'FCR target conflict',
      'Bound demon conflict',
      'Fortitude required level',
      'Fire sunder naming',
      'Flickering Flame and demon fireballs',
      'Pure Blood Boil alternative',
      'Starter stat point gap',
      'Hardcore differences',
      'Playthrough final tree',
    ]) {
      expect(
        within(notesFold).getByRole('heading', { level: 3, name: title }),
        `endgame note ${title}`,
      ).toBeInTheDocument()
    }
    expect(
      within(notesFold).getByText(
        /Maxroll has no Blood Boil leveling page and links only the Abyss Warlock leveling guide/,
      ),
    ).toBeInTheDocument()
    expect(
      within(notesFold).getByText(
        /Bind Demon is optional and needs 15 hard points for Uniques and 20 for Super Uniques/,
      ),
    ).toBeInTheDocument()
    expect(
      within(notesFold).getByText(
        /This plan puts the 8 Nightmare and Hell quest points into Engorge so the same tree finishes at 86 points by level 75\./,
      ),
    ).toBeInTheDocument()

    const farmingHeading = screen.getByRole('heading', { level: 2, name: 'Farming spots' })
    const farmingFold = farmingHeading.closest('details')
    if (!farmingFold) throw new Error('Missing Farming spots fold')
    expect(
      within(farmingFold).getByRole('heading', { level: 3, name: /Mausoleum/ }),
    ).toBeInTheDocument()
    expect(
      within(farmingFold).getByRole('heading', { level: 3, name: /Andariel/ }),
    ).toBeInTheDocument()
    expect(
      within(farmingFold).getByRole('heading', { level: 3, name: /The Secret Cow Level/ }),
    ).toBeInTheDocument()
    expect(
      within(farmingFold).getByRole('heading', { level: 3, name: /Mephisto/ }),
    ).toBeInTheDocument()
    expect(within(farmingFold).getAllByText('Starter friendly').length).toBeGreaterThan(0)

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
      farmingHeading.compareDocumentPosition(notesHeading) & Node.DOCUMENT_POSITION_FOLLOWING,
      'endgame Notes comes after Farming spots',
    ).toBeTruthy()
    expect(
      notesHeading.compareDocumentPosition(gearGuideHeading) & Node.DOCUMENT_POSITION_FOLLOWING,
      'endgame gear guide comes after Notes',
    ).toBeTruthy()

    const howItWorks = screen
      .getByRole('heading', { level: 2, name: 'How this plan works' })
      .closest('details')
    if (!howItWorks) throw new Error('Missing How this plan works fold')
    expect(within(howItWorks).getByText(page.howToUse[0])).toBeInTheDocument()
    expect(within(howItWorks).queryByText('Stat requirements for gear')).not.toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: 'Sources' })).toBeInTheDocument()

    const { top, bottom } = navigationBars()
    expect(within(top).getByRole('button', { name: 'Next level' })).toBeDisabled()
    expect(within(bottom).getByRole('button', { name: 'Next level' })).toBeDisabled()
    const picker = screen.getByLabelText('Level') as HTMLSelectElement
    expect(picker.value).toBe('endgame')
    const bottomPrevious = within(bottom).getByRole('button', { name: 'Previous: Level 75' })
    expect(bottomPrevious).toBeEnabled()
    fireEvent.click(bottomPrevious)
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'blood-boil-warlock-sc',
      level: 75,
    })
  })
})

describe('BuildDetail blood boil warlock navigation and fallbacks', () => {
  it('navigates between levels with buttons, keyboard and the picker including level 75 to endgame', () => {
    const onNavigate = renderDetail(1)
    const { bottom } = navigationBars()
    fireEvent.click(within(bottom).getByRole('button', { name: 'Next: Level 2' }))
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'blood-boil-warlock-sc',
      level: 2,
    })

    onNavigate.mockClear()
    fireEvent.keyDown(window, { key: 'ArrowLeft' })
    expect(onNavigate).not.toHaveBeenCalled()
    fireEvent.keyDown(window, { key: 'ArrowRight' })
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'blood-boil-warlock-sc',
      level: 2,
    })

    const picker = screen.getByLabelText('Level') as HTMLSelectElement
    expect(picker.value).toBe('1')
    fireEvent.change(picker, { target: { value: '75' } })
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'blood-boil-warlock-sc',
      level: 75,
    })
    onNavigate.mockClear()
    fireEvent.change(picker, { target: { value: 'endgame' } })
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'blood-boil-warlock-sc',
      level: 'endgame',
    })

    cleanup()
    const level75Navigate = renderDetail(75)
    fireEvent.keyDown(window, { key: 'ArrowRight' })
    expect(level75Navigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'blood-boil-warlock-sc',
      level: 'endgame',
    })

    cleanup()
    const endgameNavigate = renderDetail('endgame')
    fireEvent.keyDown(window, { key: 'ArrowRight' })
    expect(endgameNavigate).not.toHaveBeenCalled()
    fireEvent.keyDown(window, { key: 'ArrowLeft' })
    expect(endgameNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'blood-boil-warlock-sc',
      level: 75,
    })
  })

  it('falls back to level 1 for invalid levels and marks the build unavailable outside d2r-rotw', () => {
    renderDetail(999)
    expect(screen.getByRole('heading', { level: 2, name: 'Level 1' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { level: 2, name: 'Level 75' })).not.toBeInTheDocument()
    cleanup()

    const d2rNavigate = renderDetail(75, { version: 'd2r' })
    expect(screen.getByText('This build is not available in D2R.')).toBeInTheDocument()
    expect(
      screen.queryByRole('heading', { level: 1, name: 'Blood Boil Warlock' }),
    ).not.toBeInTheDocument()
    const back = screen.getByRole('link', { name: 'Back to builds' })
    expect(back).toHaveAttribute('href', '#/d2r/builds')
    fireEvent.click(back)
    expect(d2rNavigate).toHaveBeenCalledWith({ kind: 'builds', version: 'd2r' })
    cleanup()

    renderDetail(undefined, { version: 'lod' })
    expect(screen.getByText('This build is not available in LoD.')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Back to builds' })).toHaveAttribute(
      'href',
      '#/lod/builds',
    )
    cleanup()

    renderDetail('endgame', { version: 'pd2' })
    expect(screen.getByText('This build is not available in PD2.')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Back to builds' })).toHaveAttribute(
      'href',
      '#/pd2/builds',
    )
    cleanup()

    renderDetail(undefined, { buildId: 'not-a-build' })
    expect(screen.getByText('That build is not in this guide.')).toBeInTheDocument()
    expect(
      screen.queryByRole('heading', { level: 1, name: 'Blood Boil Warlock' }),
    ).not.toBeInTheDocument()
  })

  it('parses blood boil routes and rejects the build outside d2r-rotw', () => {
    expect(parseRoute('#/d2r-rotw/builds/blood-boil-warlock-sc')).toEqual({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'blood-boil-warlock-sc',
    })
    expect(parseRoute('#/d2r-rotw/builds/blood-boil-warlock-sc/1')).toEqual({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'blood-boil-warlock-sc',
      level: 1,
    })
    expect(parseRoute('#/d2r-rotw/builds/blood-boil-warlock-sc/75')).toEqual({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'blood-boil-warlock-sc',
      level: 75,
    })
    expect(parseRoute('#/d2r-rotw/builds/blood-boil-warlock-sc/endgame')).toEqual({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'blood-boil-warlock-sc',
      level: 'endgame',
    })
    expect(parseRoute('#/d2r-rotw/builds/BLOOD-BOIL-WARLOCK-SC/75')).toEqual({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'blood-boil-warlock-sc',
      level: 75,
    })
    for (const invalid of ['0', '76', 'abc', '2.5', '-1']) {
      expect(parseRoute(`#/d2r-rotw/builds/blood-boil-warlock-sc/${invalid}`)).toEqual({
        kind: 'build',
        version: 'd2r-rotw',
        buildId: 'blood-boil-warlock-sc',
      })
    }
    expect(parseRoute('#/d2r/builds/blood-boil-warlock-sc')).toEqual({
      kind: 'builds',
      version: 'd2r',
    })
    expect(parseRoute('#/lod/builds/blood-boil-warlock-sc')).toEqual({
      kind: 'builds',
      version: 'lod',
    })
    expect(parseRoute('#/pd2/builds/blood-boil-warlock-sc')).toEqual({
      kind: 'builds',
      version: 'pd2',
    })
    expect(parseRoute('#/d2r-rotw/builds/not-a-build')).toEqual({
      kind: 'builds',
      version: 'd2r-rotw',
    })
  })
})
