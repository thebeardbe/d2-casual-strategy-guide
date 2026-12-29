import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { BuildDetail } from './BuildDetail'
import { findBuildById, resolveBuildLevel } from '../data/builds'
import type { VersionId } from '../lib/version'

function renderDetail(
  level: number | 'endgame' | undefined,
  options?: { version?: VersionId; buildId?: string },
) {
  const onNavigate = vi.fn()
  const version = options?.version ?? 'd2r-rotw'
  const buildId = options?.buildId ?? 'zealot-paladin-sc'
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

function requireBuild() {
  const build = findBuildById('zealot-paladin-sc')
  if (!build) throw new Error('Missing pilot build')
  return build
}

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

describe('BuildDetail level 1 overview and first steps', () => {
  it('shows the build header, tags, About this build fold and Create the Paladin actions', () => {
    const build = requireBuild()
    renderDetail(undefined)

    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    expect(screen.getByRole('heading', { level: 1, name: 'Zealot Paladin' })).toBeInTheDocument()
    expect(screen.getByText('Paladin')).toBeInTheDocument()
    expect(screen.getByText('Softcore')).toBeInTheDocument()
    expect(screen.getByText('D2R · Reign of the Warlock')).toBeInTheDocument()
    expect(screen.getByText(build.summary)).toBeInTheDocument()

    const header = screen.getByRole('heading', { level: 1 }).closest('header')
    if (!header) throw new Error('Missing level 1 header')
    const tags = within(header).getAllByRole('listitem').map((item) => item.textContent)
    for (const tag of build.playstyleTags) {
      expect(tags, `header tag ${tag}`).toContain(tag)
    }

    const aboutHeading = screen.getByRole('heading', { level: 2, name: 'About this build' })
    const about = aboutHeading.closest('details')
    if (!about) throw new Error('Missing About this build details')
    expect(within(about).getByText(build.overview.why)).toBeInTheDocument()
    for (const line of build.overview.strengths) {
      expect(within(about).getByText(line)).toBeInTheDocument()
    }
    for (const line of build.overview.goodToKnow) {
      expect(within(about).getByText(line)).toBeInTheDocument()
    }

    expect(screen.getByRole('heading', { level: 2, name: 'Level 1' })).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('Level 1 of 75')
    expect(screen.getByText('Start in Act 1')).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 3, name: 'Create the Paladin' })).toBeInTheDocument()

    const actions = screen.getByRole('region', { name: 'Do this at level 1' })
    expect(within(actions).getByRole('heading', { name: 'Do this at level 1' })).toBeInTheDocument()
    expect(
      within(actions).getByText(/Create the Paladin on Softcore and Normal/),
    ).toBeInTheDocument()

    const stretchHeading = screen.getByRole('heading', {
      level: 2,
      name: 'This stretch: Start in Act 1 (levels 1-5)',
    })
    expect(
      actions.compareDocumentPosition(stretchHeading) & Node.DOCUMENT_POSITION_FOLLOWING,
      'actions come before the stretch fold',
    ).toBeTruthy()

    expect(screen.getByText('No skill points at level 1 yet.')).toBeInTheDocument()
    expect(screen.getByText('No skill points to spend this level.')).toBeInTheDocument()
    expect(screen.getByText('No skills learned yet.')).toBeInTheDocument()
    expect(screen.getByText('No points to spend at level 1.')).toBeInTheDocument()

    const charStats = screen
      .getByRole('heading', { level: 3, name: 'Character stats' })
      .closest<HTMLElement>('.build-stat-box')
    if (!charStats) throw new Error('Missing Character stats box')
    expect(within(charStats).getByText('Strength 25')).toBeInTheDocument()
    expect(within(charStats).getByText('Dexterity 20')).toBeInTheDocument()
    expect(within(charStats).getByText('Vitality 25')).toBeInTheDocument()
    expect(within(charStats).getByText('Energy 15')).toBeInTheDocument()

    expect(screen.getByRole('link', { name: 'Back to builds' })).toHaveAttribute(
      'href',
      '#/d2r-rotw/builds',
    )
  })
})

describe('BuildDetail compact level pages', () => {
  it('renders level 10 with compact header, each action, gear wear blocks, GearGuide, Paladin stats and closed stretch fold', () => {
    const build = requireBuild()
    const page = resolveBuildLevel(build, 10)
    renderDetail(10)

    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    expect(screen.getByRole('heading', { level: 1, name: 'Zealot Paladin' })).toBeInTheDocument()
    expect(screen.getByText('Level 10 of 75 · Holy Fire carries')).toBeInTheDocument()
    expect(screen.queryByText(build.summary)).not.toBeInTheDocument()
    expect(screen.queryByText('Boss killer')).not.toBeInTheDocument()
    expect(
      screen.queryByRole('heading', { level: 2, name: 'About this build' }),
    ).not.toBeInTheDocument()

    expect(screen.getByRole('heading', { level: 2, name: 'Level 10' })).toBeInTheDocument()
    const actions = screen.getByRole('region', { name: 'Do this at level 10' })
    expect(within(actions).getByText('Put 1 skill point into Holy Fire.')).toBeInTheDocument()
    expect(within(actions).getByText('Put all 5 stat points into Vitality.')).toBeInTheDocument()

    expect(page.gear).toEqual([])
    const gearSection = screen
      .getByRole('heading', { level: 2, name: 'Gear at this level' })
      .closest('section')
    if (!gearSection) throw new Error('Missing gear section')
    expect(
      within(gearSection).getByRole('heading', { level: 3, name: 'Wearing now' }),
    ).toBeInTheDocument()
    expect(within(gearSection).getByText('Weapon: Scepter')).toBeInTheDocument()
    expect(
      within(gearSection).getByRole('heading', { level: 3, name: 'Coming up' }),
    ).toBeInTheDocument()
    expect(
      within(gearSection).getByText('Level 13: Steel in a 2-socket Scimitar'),
    ).toBeInTheDocument()
    expect(
      within(gearSection).getByText('Level 13: Nadir in a 2-socket helm'),
    ).toBeInTheDocument()

    const gearGuide = page.gearGuide
    const gearGuideHeading = screen.getByRole('heading', {
      level: 2,
      name: gearGuide.title,
    })
    const gearGuideFold = gearGuideHeading.closest('details')
    if (!gearGuideFold) throw new Error('Missing gear guide details fold')
    expect(gearGuideFold).toHaveClass('build-gear-guide')
    expect(gearGuideFold).not.toHaveAttribute('open')
    expect((gearGuideFold as HTMLDetailsElement).open).toBe(false)
    const gearGuideSummary = gearGuideHeading.closest('summary')
    if (!gearGuideSummary) throw new Error('Missing gear guide summary')
    expect(within(gearGuideSummary).getByText(gearGuide.hint)).toBeInTheDocument()
    expect(within(gearGuideFold).getByText(gearGuide.intro)).toBeInTheDocument()
    const priorityTitles = within(gearGuideFold)
      .getAllByRole('heading', { level: 3 })
      .map((heading) => heading.textContent ?? '')
    for (const priority of gearGuide.priorities) {
      expect(
        priorityTitles.some((title) => title.startsWith(priority.name)),
        `gear priority ${priority.name}`,
      ).toBe(true)
      expect(within(gearGuideFold).getByText(priority.why)).toBeInTheDocument()
    }

    expect(
      within(gearGuideFold).getByRole('heading', { level: 3, name: gearGuide.keepTitle }),
    ).toBeInTheDocument()
    expect(within(gearGuideFold).getByText(gearGuide.keepIntro)).toBeInTheDocument()
    for (const line of gearGuide.keep) {
      expect(within(gearGuideFold).getByText(line)).toBeInTheDocument()
    }

    const stretchHeading = screen.getByRole('heading', {
      level: 2,
      name: 'This stretch: Holy Fire carries (levels 6-11)',
    })
    const stretch = stretchHeading.closest('details')
    if (!stretch) throw new Error('Missing stretch details')
    expect(stretch).not.toHaveAttribute('open')
    expect((stretch as HTMLDetailsElement).open).toBe(false)
    expect(within(stretch).getByRole('heading', { level: 3, name: 'How to play' })).toBeInTheDocument()
    expect(within(stretch).getByRole('heading', { level: 3, name: 'Wear' })).toBeInTheDocument()
    expect(
      within(stretch).getByRole('heading', { level: 3, name: 'Look out for' }),
    ).toBeInTheDocument()
    for (const line of page.phase.play) {
      expect(within(stretch).getByText(line)).toBeInTheDocument()
    }
    for (const line of page.phase.wear) {
      expect(within(stretch).getByText(line)).toBeInTheDocument()
    }
    for (const line of page.phase.lookFor) {
      expect(within(stretch).getByText(line)).toBeInTheDocument()
    }
    for (const line of [...page.phase.play, ...page.phase.wear, ...page.phase.lookFor]) {
      const matches = screen.getAllByText(line)
      expect(matches.length, `stretch line rendered: ${line}`).toBeGreaterThan(0)
      for (const match of matches) {
        expect(stretch.contains(match), `${line} is only inside the stretch fold`).toBe(true)
      }
    }

    const charStats = screen
      .getByRole('heading', { level: 3, name: 'Character stats' })
      .closest<HTMLElement>('.build-stat-box')
    if (!charStats) throw new Error('Missing Character stats box')
    expect(within(charStats).getByText('Strength 25')).toBeInTheDocument()
    expect(within(charStats).getByText('Dexterity 21')).toBeInTheDocument()
    expect(within(charStats).getByText('Vitality 69')).toBeInTheDocument()
    expect(within(charStats).getByText('Energy 15')).toBeInTheDocument()
    expect(within(charStats).queryByText('Strength 0')).not.toBeInTheDocument()

    const foldHeading = screen.getByRole('heading', { level: 2, name: 'How this plan works' })
    const fold = foldHeading.closest('details')
    if (!fold) throw new Error('Missing How this plan works fold')
    expect(fold).not.toHaveAttribute('open')
    expect(fold).not.toHaveTextContent(
      /Level pages assign only the four Normal-difficulty quest skill points/,
    )
    expect(
      screen.queryByText(/Level pages assign only the four Normal-difficulty quest skill points/),
    ).not.toBeInTheDocument()

    const foldLists = within(fold).getAllByRole('list')
    expect(foldLists).toHaveLength(2)
    const [howList, reminderList] = foldLists
    const howItems = within(howList).getAllByRole('listitem')
    expect(howItems.map((item) => item.textContent)).toEqual(page.howToUse)
    for (const line of page.howToUse) {
      expect(line.length, `howToUse line length: ${line}`).toBeLessThanOrEqual(200)
    }
    const questScopeLinePattern =
      /Normal quest skill points land on the level where that quest usually happens\. Nightmare and Hell quest points are saved for the Endgame page: 4 per difficulty, 8 across both\./
    expect(
      howItems.filter((item) => questScopeLinePattern.test(item.textContent ?? '')),
      'Normal quest point line rendered once in the how-to list',
    ).toHaveLength(1)

    const reminderHeading = within(fold).getByRole('heading', {
      level: 3,
      name: 'Stat requirements for gear',
    })
    expect(
      reminderHeading.compareDocumentPosition(reminderList) &
        Node.DOCUMENT_POSITION_FOLLOWING,
      'stat requirement list follows the Stat requirements heading',
    ).toBeTruthy()
    const reminderItems = within(reminderList).getAllByRole('listitem')
    expect(reminderItems.map((item) => item.textContent)).toEqual(page.statRequirementReminder)
    expect(reminderItems.length).toBe(page.statRequirementReminder.length)
    expect(reminderItems.some((item) => item.textContent?.includes('25 Strength'))).toBe(true)
    expect(reminderItems.some((item) => item.textContent?.includes('136 Dexterity'))).toBe(true)
    for (const line of page.statRequirementReminder) {
      expect(within(fold).getByText(line), `reminder line ${line}`).toBeInTheDocument()
      expect(screen.getAllByText(line), `reminder line rendered once: ${line}`).toHaveLength(1)
    }
  })

  it('shows the plain Scepter action and card at level 3 with no Base line or Simple Scepter wording', () => {
    const page = resolveBuildLevel(requireBuild(), 3)
    renderDetail(3)

    const actions = screen.getByRole('region', { name: 'Do this at level 3' })
    expect(
      within(actions).getByText(
        'Buy a plain Scepter from Akara after the Den of Evil and equip it for better Holy Fire damage and +skills.',
      ),
    ).toBeInTheDocument()
    expect(within(actions).getAllByRole('listitem').map((item) => item.textContent)).toEqual([
      'Put 1 skill point into Sacrifice.',
      'Put the Den of Evil quest point into Resist Fire.',
      'Put all 5 stat points into Vitality.',
      'Buy a plain Scepter from Akara after the Den of Evil and equip it for better Holy Fire damage and +skills.',
    ])
    expect(
      within(actions).queryByText('Put 1 skill point into Resist Fire.'),
    ).not.toBeInTheDocument()
    expect(within(actions).queryByText(/^Complete Den of Evil/)).not.toBeInTheDocument()
    expect(
      screen.getByText(
        '2 skill points this level: 1 level-up point and 1 from Den of Evil. 3 spent so far.',
      ),
    ).toBeInTheDocument()

    const questsHeading = screen.getByRole('heading', { level: 2, name: 'Quests' })
    const questsSection = questsHeading.closest('section')
    if (!questsSection) throw new Error('Missing quests section at level 3')
    const denOfEvilCard = within(questsSection)
      .getByRole('heading', { level: 3, name: /^Den of Evil/ })
      .closest('li')
    if (!denOfEvilCard) throw new Error('Missing Den of Evil quest card')
    expect(denOfEvilCard).toHaveTextContent(
      "Clear the Den of Evil in Act 1 for the skill point and Akara's free respec.",
    )
    expect(denOfEvilCard).toHaveTextContent("+1 skill point and unlocks Akara's free respec.")

    const gearSection = screen
      .getByRole('heading', { level: 2, name: 'Gear at this level' })
      .closest('section')
    if (!gearSection) throw new Error('Missing gear section at level 3')
    const scepterCard = within(gearSection)
      .getByRole('heading', { level: 3, name: 'Weapon' })
      .closest('li')
    if (!scepterCard) throw new Error('Missing Scepter gear card')
    expect(scepterCard.querySelector('.build-gear-card__item')?.textContent).toMatch(/^Scepter\b/)
    expect(scepterCard.querySelector('.build-gear-card__base')).toBeNull()
    expect(within(scepterCard).queryByText(/^Base:/)).not.toBeInTheDocument()
    expect(within(scepterCard).getByText('Requirement: 25 Str')).toBeInTheDocument()

    expect(page.gear.find((item) => item.item === 'Scepter')?.base).toBeUndefined()
    expect(document.body.textContent ?? '').not.toMatch(/Simple Scepter/i)
  })

  it('shows real requirement numbers, stat checks and runeword links at level 13', () => {
    renderDetail(13)

    const gearSection = screen
      .getByRole('heading', { level: 2, name: 'Gear at this level' })
      .closest('section')
    if (!gearSection) throw new Error('Missing gear section')

    const steelLink = within(gearSection).getByRole('link', { name: 'Steel' })
    expect(steelLink).toHaveAttribute('href', '#/d2r-rotw/runewords/steel')
    const steelCard = steelLink.closest('li')
    if (!steelCard) throw new Error('Missing Steel card')
    expect(within(steelCard).getByText('Requirement: 21 Dex')).toBeInTheDocument()
    expect(
      within(steelCard).getByText(
        'At level 13 your planned stats are 25 Strength and 21 Dexterity, which meets 21 Dexterity.',
      ),
    ).toBeInTheDocument()

    expect(within(gearSection).getByRole('link', { name: 'Nadir' })).toHaveAttribute(
      'href',
      '#/d2r-rotw/runewords/nadir',
    )
    expect(
      within(gearSection).getByText(/Requirement: Base varies: Cap 0, Skull Cap 15/),
    ).toBeInTheDocument()
    expect(
      within(gearSection).getByText(/At level 13 you have 25 Strength, which fits Cap/),
    ).toBeInTheDocument()
    expect(within(gearSection).queryByText(/Check the item tooltip/i)).not.toBeInTheDocument()
  })

  it('shows the respec callout with 33 skill points and 150 stat points at level 30', () => {
    renderDetail(30)

    const callout = screen.getByRole('note', { name: 'Respec callout' })
    expect(callout).toHaveTextContent('Respec at level 30')
    expect(callout).toHaveTextContent('33 skill points and 150 stat points')
    expect(callout).toHaveTextContent("Akara's free respec")
    expect(callout).toHaveTextContent('four Normal quest points')
    expect(callout).toHaveTextContent('29 level-up points')
    expect(callout).toHaveTextContent('Den of Evil, Radament and Izual')
    expect(callout).not.toHaveTextContent('Normal-difficulty')

    const actions = screen.getByRole('region', { name: 'Do this at level 30' })
    expect(within(actions).getAllByRole('listitem').map((item) => item.textContent)).toEqual([
      'Use the free Akara respec to reallocate 33 skill points: Might 1, Blessed Aim 1, Concentration 1, Sacrifice 1, Smite 1, Zeal 7, Fanaticism 20, Holy Shield 1.',
      'Use the free respec to reallocate 150 stat points: 92 points into Vitality and 58 into Dexterity.',
    ])
    expect(within(actions).queryByText(/^Complete Akara respec/)).not.toBeInTheDocument()

    const questsHeading = screen.getByRole('heading', { level: 2, name: 'Quests' })
    const questsSection = questsHeading.closest('section')
    if (!questsSection) throw new Error('Missing quests section at level 30')
    expect(
      within(questsSection).getByRole('heading', { level: 3, name: /^Akara respec/ }),
    ).toBeInTheDocument()

    expect(
      screen.getByText('33 skill points at the level 30 respec, 33 spent so far.'),
    ).toBeInTheDocument()
    expect(
      screen.getByText('Respec stat plan: 150 points total (Dexterity 58, Vitality 92).'),
    ).toBeInTheDocument()
    const statsSection = screen
      .getByRole('heading', { level: 2, name: 'Stats' })
      .closest('section')
    if (!statsSection) throw new Error('Missing stats section at level 30')
    expect(
      within(statsSection).queryByRole('heading', { level: 3, name: 'Points spent this level' }),
    ).not.toBeInTheDocument()
    expect(within(statsSection).queryByText(/Vitality \+3/)).not.toBeInTheDocument()
    expect(within(statsSection).queryByText(/Dexterity \+2/)).not.toBeInTheDocument()
    const spentSoFar = within(statsSection)
      .getByRole('heading', { level: 3, name: 'Points spent so far' })
      .closest<HTMLElement>('.build-stat-box')
    if (!spentSoFar) throw new Error('Missing Points spent so far box at level 30')
    expect(within(spentSoFar).getByText('Dexterity 58')).toBeInTheDocument()
    expect(within(spentSoFar).getByText('Vitality 92')).toBeInTheDocument()
    const charStats = within(statsSection)
      .getByRole('heading', { level: 3, name: 'Character stats' })
      .closest<HTMLElement>('.build-stat-box')
    if (!charStats) throw new Error('Missing Character stats box at level 30')
    expect(within(charStats).getByText('Strength 25')).toBeInTheDocument()
    expect(within(charStats).getByText('Dexterity 78')).toBeInTheDocument()
    expect(within(charStats).getByText('Vitality 117')).toBeInTheDocument()
    expect(within(charStats).getByText('Energy 15')).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: 'Level 30' })).toBeInTheDocument()
    expect(screen.queryByText(/Skill points this level:/)).not.toBeInTheDocument()
  })

  it('keeps the per-level stat allocation box on non-respec levels', () => {
    renderDetail(29)

    const allocationBox = screen
      .getByRole('heading', { level: 3, name: 'Points spent this level' })
      .closest<HTMLElement>('.build-stat-box')
    if (!allocationBox) throw new Error('Missing Points spent this level box at level 29')
    expect(within(allocationBox).getByText('Vitality +5')).toBeInTheDocument()
  })

  it('renders the Radament quest point action at level 19 without a plain duplicate', () => {
    renderDetail(19)

    const actions = screen.getByRole('region', { name: 'Do this at level 19' })
    const items = within(actions)
      .getAllByRole('listitem')
      .map((item) => item.textContent)
    expect(items).toContain('Put the Radament quest point into Resist Fire.')
    expect(items).not.toContain('Put 1 skill point into Resist Fire.')
    expect(items.filter((item) => /Radament/i.test(item ?? ''))).toHaveLength(1)
  })

  it('renders the level 27 Izual quest points, skill line and quest card', () => {
    renderDetail(27)

    const actions = screen.getByRole('region', { name: 'Do this at level 27' })
    expect(within(actions).getAllByRole('listitem').map((item) => item.textContent)).toEqual([
      'Put 1 skill point into Resist Fire.',
      'Put both Izual quest points into Resist Fire.',
      'Put all 5 stat points into Vitality.',
    ])
    expect(
      screen.getByText(
        '3 skill points this level: 1 level-up point and 2 from Izual. 30 spent so far.',
      ),
    ).toBeInTheDocument()

    const questsHeading = screen.getByRole('heading', { level: 2, name: 'Quests' })
    const questsSection = questsHeading.closest('section')
    if (!questsSection) throw new Error('Missing quests section at level 27')
    expect(
      within(questsSection).getByRole('heading', { level: 3, name: /^Izual/ }),
    ).toBeInTheDocument()
  })

  it('shows optional gear action wording at level 47', () => {
    renderDetail(47)

    const actions = screen.getByRole('region', { name: 'Do this at level 47' })
    expect(
      within(actions).getByText(
        'Optional: Make Duress in a 3-socket body armor (Shael + Um + Thul) and equip it.',
      ),
    ).toBeInTheDocument()
  })

  it('shows alternative weapon and shield action wording at level 55', () => {
    renderDetail(55)

    const actions = screen.getByRole('region', { name: 'Do this at level 55' })
    expect(
      within(actions).getByText('Get Rhyme or Spirit in a Paladin shield and equip it.'),
    ).toBeInTheDocument()
    expect(
      within(actions).getByText('Get Oath or a better weapon.'),
    ).toBeInTheDocument()
  })
})

describe('BuildDetail level page layout order', () => {
  function expectLevelSectionsInOrder(level: number) {
    const page = resolveBuildLevel(requireBuild(), level)
    const { unmount } = render(
      <BuildDetail
        version="d2r-rotw"
        buildId="zealot-paladin-sc"
        level={level}
        onNavigate={vi.fn()}
      />,
    )
    const names = [
      `Do this at level ${level}`,
      'Skills',
      'Stats',
      ...(page.gear.length > 0 || page.currentGear.length > 0 || page.nextGear.length > 0
        ? ['Gear at this level']
        : []),
      ...(page.shops.length > 0 ? ['Shop'] : []),
      ...(page.farms.length > 0 ? ['Farm'] : []),
      ...(page.quests.length > 0 ? ['Quests'] : []),
      ...(page.notes.length > 0 ? ['Notes'] : []),
      page.gearGuide.title,
      `This stretch: ${page.phase.title} (levels ${page.phase.fromLevel}-${page.phase.toLevel})`,
      'How this plan works',
      ...(page.sources.length > 0 ? [`Sources for level ${level}`] : []),
    ]
    const headings = names.map((name) =>
      screen.getByRole('heading', { level: 2, name }),
    )
    for (let index = 1; index < headings.length; index += 1) {
      expect(
        headings[index - 1].compareDocumentPosition(headings[index]) &
          Node.DOCUMENT_POSITION_FOLLOWING,
        `level ${level}: ${names[index - 1]} comes before ${names[index]}`,
      ).toBeTruthy()
    }
    for (const foldName of names.filter(
      (name) =>
        name === page.gearGuide.title ||
        name.startsWith('This stretch: ') ||
        name === 'How this plan works' ||
        name.startsWith('Sources for level '),
    )) {
      const fold = screen.getByRole('heading', { level: 2, name: foldName }).closest('details')
      expect(fold, `level ${level}: ${foldName} is a details fold`).not.toBeNull()
      expect(fold, `level ${level}: ${foldName} starts closed`).not.toHaveAttribute('open')
    }
    const gearGuideFold = screen
      .getByRole('heading', { level: 2, name: page.gearGuide.title })
      .closest('details')
    if (!gearGuideFold) throw new Error(`level ${level}: missing gear guide fold`)
    expect(
      within(gearGuideFold).getByRole('heading', {
        level: 3,
        name: page.gearGuide.keepTitle,
      }),
      `level ${level}: gear guide keep list title`,
    ).toBeInTheDocument()
    unmount()
  }

  it('keeps the required section order on levels with shops, farms, quests and notes', () => {
    for (const level of [1, 3, 12, 27, 35, 55, 75]) {
      expectLevelSectionsInOrder(level)
    }
  })
})

describe('BuildDetail sources', () => {
  it('folds the level sources once with no duplicate footer links', () => {
    const page = resolveBuildLevel(requireBuild(), 12)
    renderDetail(12)

    const sourceHeading = screen.getByRole('heading', {
      level: 2,
      name: 'Sources for level 12',
    })
    const sourceFold = sourceHeading.closest('details')
    if (!sourceFold) throw new Error('Missing sources fold')
    expect(screen.getAllByRole('heading', { name: 'Sources for level 12' })).toHaveLength(1)
    expect(screen.queryByRole('heading', { level: 2, name: 'Sources' })).not.toBeInTheDocument()

    const externalLinks = screen
      .getAllByRole('link')
      .filter((link) => /^https?:\/\//.test(link.getAttribute('href') ?? ''))
    expect(externalLinks).toHaveLength(page.sources.length)
    for (const link of externalLinks) {
      expect(sourceFold.contains(link), `${link.textContent} is inside the sources fold`).toBe(true)
    }
  })

  it('appends timestamps to video source links and renders derived markers', () => {
    renderDetail(3)

    const timedLinks = screen
      .getAllByRole('link')
      .filter((link) => /[?&]t=\d+s$/.test(link.getAttribute('href') ?? ''))
    expect(timedLinks.length).toBeGreaterThan(0)
    expect(timedLinks.some((link) => link.getAttribute('href')?.endsWith('&t=524s'))).toBe(true)
    expect(document.body.textContent ?? '').toContain('at 8:44')
    expect(
      screen
        .getAllByRole('link')
        .some(
          (link) =>
            link.getAttribute('href') === 'https://maxroll.gg/d2/guides/paladin-leveling',
        ),
    ).toBe(true)
    expect(screen.getAllByText('(derived)').length).toBeGreaterThan(0)
  })
})

describe('BuildDetail unavailable states', () => {
  it('renders the unavailable notice for a build not available in the version', () => {
    const onNavigate = renderDetail(12, { version: 'lod' })

    expect(screen.getByText('This build is not available in LoD.')).toBeInTheDocument()
    const back = screen.getByRole('link', { name: 'Back to builds' })
    expect(back).toHaveAttribute('href', '#/lod/builds')
    fireEvent.click(back)
    expect(onNavigate).toHaveBeenCalledWith({ kind: 'builds', version: 'lod' })
  })

  it('renders the unknown-build notice for an unknown build id', () => {
    renderDetail(undefined, { buildId: 'not-a-build' })

    expect(screen.getByText('That build is not in this guide.')).toBeInTheDocument()
    expect(
      screen.queryByRole('heading', { level: 1, name: 'Zealot Paladin' }),
    ).not.toBeInTheDocument()
  })
})
