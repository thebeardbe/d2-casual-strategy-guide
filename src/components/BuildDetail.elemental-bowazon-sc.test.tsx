import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { BuildDetail } from './BuildDetail'
import { findBuildById, resolveBuildEndgame, resolveBuildLevel } from '../data/builds'
import { parseRoute } from '../lib/route'
import type { VersionId } from '../lib/version'

function requireElementalBowazon() {
  const build = findBuildById('elemental-bowazon-sc')
  if (!build) throw new Error('Missing elemental-bowazon-sc build')
  return build
}

function renderDetail(
  level: number | 'endgame' | undefined,
  options?: { version?: VersionId; buildId?: string },
) {
  const onNavigate = vi.fn()
  const version = options?.version ?? 'd2r-rotw'
  const buildId = options?.buildId ?? 'elemental-bowazon-sc'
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
  const statsSection = screen
    .getByRole('heading', { level: 2, name: 'Stats' })
    .closest('section')
  if (!statsSection) throw new Error('Missing stats section')
  const box = within(statsSection)
    .getByRole('heading', { level: 3, name: title })
    .closest<HTMLElement>('.build-stat-box')
  if (!box) throw new Error(`Missing ${title} box`)
  return { statsSection, box }
}

function sectionFor(headingName: string) {
  const section = screen
    .getByRole('heading', { level: 2, name: headingName })
    .closest('section')
  if (!section) throw new Error(`Missing ${headingName} section`)
  return section
}

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

describe('BuildDetail elemental bowazon level pages', () => {
  it('renders level 1 with Softcore identity, Amazon base stats, why these stats and collapsed gear guide after Notes', () => {
    const build = requireElementalBowazon()
    const page = resolveBuildLevel(build, 1)
    const onNavigate = renderDetail(undefined)

    expect(
      screen.getByRole('heading', { level: 1, name: 'Elemental Bowazon' }),
    ).toBeInTheDocument()
    expect(screen.getByText('Amazon')).toBeInTheDocument()
    expect(screen.getByText('Softcore')).toBeInTheDocument()
    expect(screen.getByText('D2R · Reign of the Warlock')).toBeInTheDocument()
    expect(screen.getByText(build.summary)).toBeInTheDocument()
    expect(screen.getByText('Cold and fire bow damage')).toBeInTheDocument()
    expect(screen.getByText('Ranged')).toBeInTheDocument()
    expect(screen.getByText('Freezing Arrow')).toBeInTheDocument()
    expect(screen.getByText('Immolation Arrow')).toBeInTheDocument()
    expect(screen.getByText('Glass cannon')).toBeInTheDocument()
    expect(screen.getByText('Cheap runewords')).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: 'Level 1' })).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('Level 1 of 75')
    expect(screen.getByText('Start in Act 1')).toBeInTheDocument()

    const about = screen.getByRole('heading', { level: 2, name: 'About this build' }).closest('details')
    expect(about).not.toBeNull()
    expect(within(about as HTMLElement).getByText(build.overview.why)).toBeInTheDocument()
    expect(within(about as HTMLElement).getByText('Strengths')).toBeInTheDocument()
    expect(within(about as HTMLElement).getByText('Good to know')).toBeInTheDocument()

    const actions = screen.getByRole('region', { name: 'Do this at level 1' })
    expect(within(actions).getAllByRole('listitem').map((item) => item.textContent)).toEqual(
      page.actions,
    )
    expect(
      within(actions).getByText(
        'Create the Amazon on Softcore and Normal, start Act 1 and clear the Den of Evil.',
      ),
    ).toBeInTheDocument()

    const skillsSection = sectionFor('Skills')
    expect(within(skillsSection).getByText('No skill points at level 1 yet.')).toBeInTheDocument()
    expect(
      within(skillsSection).getByText('No skill points to spend this level.'),
    ).toBeInTheDocument()
    expect(within(skillsSection).getByText('No skills learned yet.')).toBeInTheDocument()

    const { statsSection, box: charStats } = statBox('Character stats')
    expect(within(charStats).getByText('Strength 20')).toBeInTheDocument()
    expect(within(charStats).getByText('Dexterity 25')).toBeInTheDocument()
    expect(within(charStats).getByText('Vitality 20')).toBeInTheDocument()
    expect(within(charStats).getByText('Energy 15')).toBeInTheDocument()
    const { box: spentThisLevel } = statBox('Points spent this level')
    expect(within(spentThisLevel).getByText('No points to spend at level 1.')).toBeInTheDocument()
    const { box: spentSoFar } = statBox('Points spent so far')
    expect(within(spentSoFar).getByText('Strength 0')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Dexterity 0')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Vitality 0')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Energy 0')).toBeInTheDocument()

    const rationale = within(statsSection)
      .getByRole('heading', { level: 3, name: 'Why these stats' })
      .closest<HTMLElement>('.build-stat-rationale')
    if (!rationale) throw new Error('Missing Why these stats block')
    const rationaleItems = within(rationale).getAllByRole('listitem')
    expect(rationaleItems).toHaveLength(4)
    expect(rationaleItems.map((item) => item.textContent)).toEqual([
      expect.stringMatching(/^Strength:/),
      expect.stringMatching(/^Dexterity:/),
      expect.stringMatching(/^Vitality:/),
      expect.stringMatching(/^Energy:/),
    ])
    expect(within(rationale).queryByText(/\(derived\)/)).not.toBeInTheDocument()

    const gearSection = sectionFor('Gear at this level')
    expect(within(gearSection).getByText(/Level 2: Hunter's Bow or any bow/)).toBeInTheDocument()
    expect(within(gearSection).getByText(/Level 5: Gemmed bow with rubies/)).toBeInTheDocument()
    expect(
      within(gearSection).queryByRole('heading', { level: 3, name: 'Wearing now' }),
    ).not.toBeInTheDocument()
    expect(
      within(gearSection).getByRole('heading', { level: 3, name: 'Coming up' }),
    ).toBeInTheDocument()

    expect(
      screen.getByText('Amazon base stats: 20 Strength, 25 Dexterity, 20 Vitality and 15 Energy.'),
    ).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: 'Sources for level 1' })).toBeInTheDocument()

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
    const notesHeading = screen.getByRole('heading', { level: 2, name: 'Notes' })
    const shopHeading = screen.getByRole('heading', { level: 2, name: 'Shop' })
    expect(
      notesHeading.compareDocumentPosition(gearGuideHeading) & Node.DOCUMENT_POSITION_FOLLOWING,
      'level 1 gear guide comes after Notes',
    ).toBeTruthy()
    expect(
      shopHeading.compareDocumentPosition(gearGuideHeading) & Node.DOCUMENT_POSITION_FOLLOWING,
      'level 1 gear guide comes after Shop',
    ).toBeTruthy()

    const { top, bottom } = navigationBars()
    expect(within(top).getByRole('button', { name: 'Previous level' })).toBeDisabled()
    expect(within(top).getByRole('button', { name: 'Next level' })).toBeEnabled()
    expect(within(bottom).getByRole('button', { name: 'Next: Level 2' })).toBeEnabled()
    expect(screen.getAllByRole('option')).toHaveLength(76)

    const back = screen.getByRole('link', { name: 'Back to builds' })
    expect(back).toHaveAttribute('href', '#/d2r-rotw/builds')
    fireEvent.click(back)
    expect(onNavigate).toHaveBeenCalledWith({ kind: 'builds', version: 'd2r-rotw' })
  })

  it('renders the level 49 respec callout with 52 skill points and 245 stat points', () => {
    const page = resolveBuildLevel(requireElementalBowazon(), 49)
    renderDetail(49)

    expect(screen.getByText(`Level 49 of 75 · ${page.phase.title}`)).toBeInTheDocument()
    const callout = screen.getByRole('note', { name: 'Respec callout' })
    expect(callout).toHaveTextContent('Respec at level 49')
    expect(callout).toHaveTextContent(
      "Use Akara's free respec: 52 skill points and 245 stat points.",
    )
    expect(callout.textContent).toContain(page.respec?.note ?? '')
    expect(callout).toHaveTextContent('52 points')
    expect(callout).toHaveTextContent('48 level-up points')
    expect(callout).toHaveTextContent('4 Normal quest points')
    expect(callout).toHaveTextContent('Exploding Arrow for Immolation Arrow')
    expect(callout).toHaveTextContent('Freezing Arrow 16 and Immolation Arrow 20')

    const actions = screen.getByRole('region', { name: 'Do this at level 49' })
    expect(within(actions).getAllByRole('listitem').map((item) => item.textContent)).toEqual(
      page.actions,
    )
    expect(
      within(actions).getByText(
        'Use the free Akara respec to reallocate 52 skill points: Magic Arrow 1, Fire Arrow 1, Multiple Shot 1, Exploding Arrow 1, Cold Arrow 1, Ice Arrow 1, Freezing Arrow 16, Immolation Arrow 20, Critical Strike 1, Penetrate 1, Dodge 1, Avoid 1, Evade 1, Inner Sight 1, Slow Missiles 1, Decoy 1, Valkyrie 1, Pierce 1.',
      ),
    ).toBeInTheDocument()
    expect(
      within(actions).getByText(
        'Use the free respec to reallocate 245 stat points: 190 points into Vitality and 25 into Strength and 20 into Dexterity and 10 into Energy.',
      ),
    ).toBeInTheDocument()
    expect(within(actions).queryByText(/^Complete Akara respec/)).not.toBeInTheDocument()

    const skillsSection = sectionFor('Skills')
    expect(
      within(skillsSection).getByText('52 skill points at the level 49 respec, 52 spent so far.'),
    ).toBeInTheDocument()
    for (const line of [
      'Magic Arrow 1',
      'Fire Arrow 1',
      'Multiple Shot 1',
      'Exploding Arrow 1',
      'Cold Arrow 1',
      'Ice Arrow 1',
      'Freezing Arrow 16',
      'Immolation Arrow 20',
      'Critical Strike 1',
      'Penetrate 1',
      'Dodge 1',
      'Avoid 1',
      'Evade 1',
      'Inner Sight 1',
      'Slow Missiles 1',
      'Decoy 1',
      'Valkyrie 1',
      'Pierce 1',
    ]) {
      expect(within(skillsSection).getByText(line), `skills so far ${line}`).toBeInTheDocument()
    }
    expect(within(skillsSection).getByText(/Put 16 points into Freezing Arrow\./)).toBeInTheDocument()
    expect(
      within(skillsSection).getByText(/Put 20 points into Immolation Arrow\./),
    ).toBeInTheDocument()

    const { statsSection, box: spentSoFar } = statBox('Points spent so far')
    expect(within(spentSoFar).getByText('Strength 25')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Dexterity 20')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Vitality 190')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Energy 10')).toBeInTheDocument()
    const { box: charStats } = statBox('Character stats')
    expect(within(charStats).getByText('Strength 45')).toBeInTheDocument()
    expect(within(charStats).getByText('Dexterity 45')).toBeInTheDocument()
    expect(within(charStats).getByText('Vitality 210')).toBeInTheDocument()
    expect(within(charStats).getByText('Energy 25')).toBeInTheDocument()
    expect(
      within(statsSection).getByText(
        'Respec stat plan: 245 points total (Strength 25, Dexterity 20, Vitality 190, Energy 10).',
      ),
    ).toBeInTheDocument()
    expect(within(statsSection).getByText(page.statRuleNote ?? '')).toBeInTheDocument()
    expect(
      within(statsSection).queryByRole('heading', { level: 3, name: 'Points spent this level' }),
    ).not.toBeInTheDocument()
    expect(within(statsSection).queryByText(/Vitality \+5/)).not.toBeInTheDocument()
    expect(
      within(statsSection).getByRole('heading', { level: 3, name: 'Why these stats' }),
    ).toBeInTheDocument()

    const gearSection = sectionFor('Gear at this level')
    expect(
      within(gearSection).getByRole('heading', { level: 3, name: 'Wearing now' }),
    ).toBeInTheDocument()
    expect(within(gearSection).getByText(/Weapon: Lycander's Aim/)).toBeInTheDocument()
    expect(within(gearSection).getByText(/Body armor: Treachery/)).toBeInTheDocument()
    expect(
      within(gearSection).getByRole('heading', { level: 3, name: 'Coming up' }),
    ).toBeInTheDocument()

    const gearGuideHeading = screen.getByRole('heading', {
      level: 2,
      name: page.gearGuide.title,
    })
    const gearGuideFold = gearGuideHeading.closest('details')
    expect(gearGuideFold).not.toBeNull()
    expect(gearGuideFold).not.toHaveAttribute('open')
    const farmHeading = screen.getByRole('heading', { level: 2, name: 'Farm' })
    const questsHeading = screen.getByRole('heading', { level: 2, name: 'Quests' })
    const notesHeading = screen.getByRole('heading', { level: 2, name: 'Notes' })
    expect(
      farmHeading.compareDocumentPosition(questsHeading) & Node.DOCUMENT_POSITION_FOLLOWING,
      'level 49 Farm comes before Quests',
    ).toBeTruthy()
    expect(
      questsHeading.compareDocumentPosition(notesHeading) & Node.DOCUMENT_POSITION_FOLLOWING,
      'level 49 Quests comes before Notes',
    ).toBeTruthy()
    expect(
      notesHeading.compareDocumentPosition(gearGuideHeading) & Node.DOCUMENT_POSITION_FOLLOWING,
      'level 49 gear guide comes after Notes',
    ).toBeTruthy()

    const { bottom } = navigationBars()
    expect(within(bottom).getByRole('button', { name: 'Previous: Level 48' })).toBeEnabled()
    expect(within(bottom).getByRole('button', { name: 'Next: Level 50' })).toBeEnabled()
  })

  it('renders level 75 with 78 skill points, 375 allocated stats and production character stats', () => {
    const page = resolveBuildLevel(requireElementalBowazon(), 75)
    const onNavigate = renderDetail(75)

    expect(screen.getByText(`Level 75 of 75 · ${page.phase.title}`)).toBeInTheDocument()
    expect(screen.queryByRole('note', { name: 'Respec callout' })).not.toBeInTheDocument()

    const actions = screen.getByRole('region', { name: 'Do this at level 75' })
    expect(within(actions).getAllByRole('listitem').map((item) => item.textContent)).toEqual(
      page.actions,
    )
    expect(
      within(actions).getByText('Put 1 skill point into Exploding Arrow.'),
    ).toBeInTheDocument()
    expect(
      within(actions).getByText('Put all 5 stat points into Vitality.'),
    ).toBeInTheDocument()

    const skillsSection = sectionFor('Skills')
    expect(
      within(skillsSection).getByText('1 skill point this level, 78 spent so far.'),
    ).toBeInTheDocument()
    for (const line of [
      'Magic Arrow 1',
      'Fire Arrow 1',
      'Multiple Shot 1',
      'Exploding Arrow 7',
      'Cold Arrow 16',
      'Ice Arrow 1',
      'Freezing Arrow 16',
      'Immolation Arrow 20',
      'Critical Strike 1',
      'Penetrate 1',
      'Dodge 1',
      'Avoid 1',
      'Evade 1',
      'Inner Sight 1',
      'Slow Missiles 1',
      'Decoy 1',
      'Valkyrie 1',
      'Pierce 6',
    ]) {
      expect(within(skillsSection).getByText(line), `skills so far ${line}`).toBeInTheDocument()
    }

    const { statsSection, box: spentThisLevel } = statBox('Points spent this level')
    expect(within(spentThisLevel).getByText('Vitality +5')).toBeInTheDocument()
    const { box: spentSoFar } = statBox('Points spent so far')
    expect(within(spentSoFar).getByText('Strength 40')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Dexterity 35')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Vitality 290')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Energy 10')).toBeInTheDocument()
    const { box: charStats } = statBox('Character stats')
    expect(within(charStats).getByText('Strength 60')).toBeInTheDocument()
    expect(within(charStats).getByText('Dexterity 60')).toBeInTheDocument()
    expect(within(charStats).getByText('Vitality 310')).toBeInTheDocument()
    expect(within(charStats).getByText('Energy 25')).toBeInTheDocument()
    expect(
      within(statsSection).getByRole('heading', { level: 3, name: 'Why these stats' }),
    ).toBeInTheDocument()

    const gearSection = sectionFor('Gear at this level')
    expect(
      within(gearSection).getByRole('heading', { level: 3, name: 'Wearing now' }),
    ).toBeInTheDocument()
    expect(within(gearSection).getByText(/Weapon: M'avina's Caster/)).toBeInTheDocument()
    expect(within(gearSection).getByText(/Body armor: Fortitude/)).toBeInTheDocument()
    expect(within(gearSection).getByText(/Helmet: Veil of Steel/)).toBeInTheDocument()
    expect(
      within(gearSection).queryByRole('heading', { level: 3, name: 'Coming up' }),
    ).not.toBeInTheDocument()

    const gearGuideHeading = screen.getByRole('heading', {
      level: 2,
      name: page.gearGuide.title,
    })
    const gearGuideFold = gearGuideHeading.closest('details')
    expect(gearGuideFold).not.toBeNull()
    expect(gearGuideFold).not.toHaveAttribute('open')
    const farmHeading = screen.getByRole('heading', { level: 2, name: 'Farm' })
    const notesHeading = screen.getByRole('heading', { level: 2, name: 'Notes' })
    expect(
      farmHeading.compareDocumentPosition(notesHeading) & Node.DOCUMENT_POSITION_FOLLOWING,
      'level 75 Farm comes before Notes',
    ).toBeTruthy()
    expect(
      notesHeading.compareDocumentPosition(gearGuideHeading) & Node.DOCUMENT_POSITION_FOLLOWING,
      'level 75 gear guide comes after Notes',
    ).toBeTruthy()

    const { top, bottom } = navigationBars()
    expect(within(top).getByRole('button', { name: 'Next level' })).toBeEnabled()
    const bottomNext = within(bottom).getByRole('button', { name: 'Next: Endgame' })
    expect(bottomNext).toBeEnabled()
    fireEvent.click(bottomNext)
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'elemental-bowazon-sc',
      level: 'endgame',
    })
  })

  it('renders the elemental bowazon endgame page with complete sections, links, collapsed gear guide after Notes and boundary navigation', () => {
    const build = requireElementalBowazon()
    const page = resolveBuildEndgame(build)
    const onNavigate = renderDetail('endgame')

    expect(screen.getByRole('status')).toHaveTextContent('Endgame · Level 75+')
    expect(
      screen.getByRole('heading', { level: 1, name: 'Elemental Bowazon' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: 'Endgame' })).toBeInTheDocument()
    expect(screen.getByText(page.endgame.summary)).toBeInTheDocument()

    const skillPlanSection = sectionFor('Skill plan')
    expect(within(skillPlanSection).getByText('Current at 75')).toBeInTheDocument()
    expect(within(skillPlanSection).getByText('Final target')).toBeInTheDocument()
    expect(within(skillPlanSection).getByText('Remaining')).toBeInTheDocument()
    expect(within(skillPlanSection).getByText('Difference')).toBeInTheDocument()
    expect(within(skillPlanSection).getByText(page.endgame.skillPlan.currentAt75)).toBeInTheDocument()
    expect(within(skillPlanSection).getByText(page.endgame.skillPlan.finalTarget)).toBeInTheDocument()
    expect(within(skillPlanSection).getByText(page.endgame.skillPlan.remaining)).toBeInTheDocument()
    expect(
      within(skillPlanSection).getByText(page.endgame.skillPlan.differenceNote ?? ''),
    ).toBeInTheDocument()

    const statTargetsSection = sectionFor('Stat targets')
    for (const stat of ['Strength', 'Dexterity', 'Vitality', 'Energy']) {
      expect(
        within(statTargetsSection).getByRole('heading', { level: 3, name: stat }),
      ).toBeInTheDocument()
    }
    expect(
      within(statTargetsSection).getByText(/60 total at level 75 \(40 allocated\)/),
    ).toBeInTheDocument()
    expect(
      within(statTargetsSection).getByText(/60 total at level 75 \(35 allocated\)/),
    ).toBeInTheDocument()
    expect(
      within(statTargetsSection).getByText(/310 total at level 75 \(290 allocated\)/),
    ).toBeInTheDocument()
    expect(
      within(statTargetsSection).getByText(/25 total at level 75 \(10 allocated\)/),
    ).toBeInTheDocument()

    const gearSection = sectionFor('Gear')
    expect(within(gearSection).getAllByText('Budget').length).toBeGreaterThan(0)
    expect(within(gearSection).getAllByText('Mid').length).toBeGreaterThan(0)
    expect(within(gearSection).getAllByText('Best').length).toBeGreaterThan(0)
    const fortitudeLink = within(gearSection).getByRole('link', { name: 'Fortitude' })
    expect(fortitudeLink).toHaveAttribute('href', '#/d2r-rotw/runewords/fortitude')
    expect(
      within(gearSection).getByText(
        'Requirement: Dusk Shroud 77 Str / level 49; Fortitude requires level 59',
      ),
    ).toBeInTheDocument()
    expect(
      within(gearSection).queryByText(/No single base is pinned|check the item tooltip/i),
    ).not.toBeInTheDocument()

    const mercenarySection = sectionFor('Mercenary')
    expect(within(mercenarySection).getByText(page.endgame.mercenary.choice)).toBeInTheDocument()
    expect(within(mercenarySection).getByText(page.endgame.mercenary.note)).toBeInTheDocument()
    if (page.endgame.mercenary.differenceNote) {
      expect(
        within(mercenarySection).getByText(page.endgame.mercenary.differenceNote),
      ).toBeInTheDocument()
    }
    expect(
      within(mercenarySection).getByRole('heading', { level: 3, name: 'Mercenary weapon' }),
    ).toBeInTheDocument()
    expect(
      within(mercenarySection).getByRole('heading', { level: 3, name: 'Mercenary armor' }),
    ).toBeInTheDocument()
    expect(
      within(mercenarySection).getByRole('heading', { level: 3, name: 'Mercenary helmet' }),
    ).toBeInTheDocument()
    const mercInsightLink = within(mercenarySection).getByRole('link', { name: 'Insight' })
    expect(mercInsightLink).toHaveAttribute('href', '#/d2r-rotw/runewords/insight')
    expect(
      within(mercenarySection).getByText(
        'Requirement: Partizan 113 Str / 67 Dex / level 23; Insight requires level 27',
      ),
    ).toBeInTheDocument()

    const breakpointsSection = sectionFor('Breakpoints')
    expect(breakpointsSection).toHaveTextContent(
      '75% total IAS with a Faith Matriarchal Bow and Hustle prebuff; the Ice Matriarchal Bow swap maxes out at the 8 frame breakpoint.',
    )
    expect(breakpointsSection).toHaveTextContent(
      'Two Shaels read 35 IAS on a Reflex Bow and three read 56; five Shaels beat a Zephyr on a 5-socket bow.',
    )
    expect(breakpointsSection).toHaveTextContent(
      '6 base points for 67% with Peace and 69% with Peace plus Lore; Razortail adds 33%.',
    )
    expect(breakpointsSection).toHaveTextContent('slvl 1 24%, 2 35%, 3 43%, 4 50%, 5 55%')
    expect(breakpointsSection).toHaveTextContent(
      'Not required for bow attacks; Teleport is for travel only.',
    )
    expect(breakpointsSection).toHaveTextContent(
      'Cold Rupture brings cold immunes to 95% resistance; pair it with -enemy cold resistance.',
    )

    const farmingHeading = screen.getByRole('heading', { level: 2, name: 'Farming spots' })
    const notesHeading = screen.getByRole('heading', { level: 2, name: 'Notes' })
    expect(
      farmingHeading.compareDocumentPosition(notesHeading) & Node.DOCUMENT_POSITION_FOLLOWING,
      'Farming spots comes before Notes',
    ).toBeTruthy()
    expect(screen.getAllByText('Starter friendly').length).toBeGreaterThan(0)
    expect(screen.getByRole('heading', { level: 3, name: /Mausoleum/ })).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 3, name: /The Pit/ })).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { level: 3, name: /Best bow conflict/ }),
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
      buildId: 'elemental-bowazon-sc',
      level: 75,
    })
  })
})

describe('BuildDetail elemental bowazon navigation and fallbacks', () => {
  it('jumps to chosen elemental bowazon levels and endgame from the picker', () => {
    const onNavigate = renderDetail(1)
    const picker = screen.getByLabelText('Level') as HTMLSelectElement
    expect(picker.value).toBe('1')

    fireEvent.change(picker, { target: { value: '49' } })
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'elemental-bowazon-sc',
      level: 49,
    })
    onNavigate.mockClear()
    fireEvent.change(picker, { target: { value: '75' } })
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'elemental-bowazon-sc',
      level: 75,
    })
    onNavigate.mockClear()
    fireEvent.change(picker, { target: { value: 'endgame' } })
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'elemental-bowazon-sc',
      level: 'endgame',
    })
  })

  it('navigates with buttons and keyboard and stops at level 1 and endgame boundaries', () => {
    const onNavigate = renderDetail(1)
    const { bottom: level1Bottom } = navigationBars()
    fireEvent.click(within(level1Bottom).getByRole('button', { name: 'Next: Level 2' }))
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'elemental-bowazon-sc',
      level: 2,
    })

    onNavigate.mockClear()
    fireEvent.keyDown(window, { key: 'ArrowLeft' })
    expect(onNavigate).not.toHaveBeenCalled()
    fireEvent.keyDown(window, { key: 'ArrowRight' })
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'elemental-bowazon-sc',
      level: 2,
    })

    cleanup()
    const level49Navigate = renderDetail(49)
    const { bottom: level49Bottom } = navigationBars()
    fireEvent.click(within(level49Bottom).getByRole('button', { name: 'Next: Level 50' }))
    expect(level49Navigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'elemental-bowazon-sc',
      level: 50,
    })
    level49Navigate.mockClear()
    fireEvent.keyDown(window, { key: 'ArrowLeft' })
    expect(level49Navigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'elemental-bowazon-sc',
      level: 48,
    })

    cleanup()
    const level75Navigate = renderDetail(75)
    fireEvent.keyDown(window, { key: 'ArrowLeft' })
    expect(level75Navigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'elemental-bowazon-sc',
      level: 74,
    })
    level75Navigate.mockClear()
    fireEvent.keyDown(window, { key: 'ArrowRight' })
    expect(level75Navigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'elemental-bowazon-sc',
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
      buildId: 'elemental-bowazon-sc',
      level: 75,
    })
  })

  it('falls back to level 1 for invalid levels and shows unavailable or unknown build notices', () => {
    renderDetail(999)
    expect(screen.getByRole('heading', { level: 2, name: 'Level 1' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { level: 2, name: 'Level 75' })).not.toBeInTheDocument()
    cleanup()

    renderDetail(0)
    expect(screen.getByRole('heading', { level: 2, name: 'Level 1' })).toBeInTheDocument()
    cleanup()

    const lodNavigate = renderDetail(49, { version: 'lod' })
    expect(screen.getByText('This build is not available in LoD.')).toBeInTheDocument()
    const back = screen.getByRole('link', { name: 'Back to builds' })
    expect(back).toHaveAttribute('href', '#/lod/builds')
    fireEvent.click(back)
    expect(lodNavigate).toHaveBeenCalledWith({ kind: 'builds', version: 'lod' })
    cleanup()

    const d2rNavigate = renderDetail(1, { version: 'd2r' })
    expect(
      screen.getByRole('heading', { level: 1, name: 'Elemental Bowazon' }),
    ).toBeInTheDocument()
    expect(screen.getByText('D2R')).toBeInTheDocument()
    expect(screen.queryByText('D2R · Reign of the Warlock')).not.toBeInTheDocument()
    fireEvent.click(screen.getByRole('link', { name: 'Back to builds' }))
    expect(d2rNavigate).toHaveBeenCalledWith({ kind: 'builds', version: 'd2r' })
    cleanup()

    renderDetail(undefined, { buildId: 'not-a-build' })
    expect(screen.getByText('That build is not in this guide.')).toBeInTheDocument()
    expect(
      screen.queryByRole('heading', { level: 1, name: 'Elemental Bowazon' }),
    ).not.toBeInTheDocument()
  })

  it('parses elemental bowazon routes and rejects invalid levels', () => {
    expect(parseRoute('#/d2r-rotw/builds/elemental-bowazon-sc')).toEqual({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'elemental-bowazon-sc',
    })
    expect(parseRoute('#/d2r-rotw/builds/elemental-bowazon-sc/49')).toEqual({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'elemental-bowazon-sc',
      level: 49,
    })
    expect(parseRoute('#/d2r-rotw/builds/elemental-bowazon-sc/endgame')).toEqual({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'elemental-bowazon-sc',
      level: 'endgame',
    })
    expect(parseRoute('#/d2r-rotw/builds/ELEMENTAL-BOWAZON-SC/75')).toEqual({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'elemental-bowazon-sc',
      level: 75,
    })
    for (const invalid of ['0', '76', 'abc', '2.5', '-1']) {
      expect(parseRoute(`#/d2r-rotw/builds/elemental-bowazon-sc/${invalid}`)).toEqual({
        kind: 'build',
        version: 'd2r-rotw',
        buildId: 'elemental-bowazon-sc',
      })
    }
    expect(parseRoute('#/d2r/builds/elemental-bowazon-sc/75')).toEqual({
      kind: 'build',
      version: 'd2r',
      buildId: 'elemental-bowazon-sc',
      level: 75,
    })
    expect(parseRoute('#/lod/builds/elemental-bowazon-sc')).toEqual({
      kind: 'builds',
      version: 'lod',
    })
    expect(parseRoute('#/d2r-rotw/builds/not-a-build')).toEqual({
      kind: 'builds',
      version: 'd2r-rotw',
    })
  })
})
