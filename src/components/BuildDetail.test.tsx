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

    const howToPlay = screen.getByRole('heading', { level: 2, name: 'How to play' })
    expect(
      actions.compareDocumentPosition(howToPlay) & Node.DOCUMENT_POSITION_FOLLOWING,
      'actions come before How to play',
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
  it('renders level 10 with compact header, each action, wear blocks, Paladin stats and the guide fold', () => {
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

    expect(screen.getByRole('heading', { level: 2, name: 'How to play' })).toBeInTheDocument()
    for (const line of page.phase.play) {
      expect(screen.getByText(line)).toBeInTheDocument()
    }

    const wearSection = screen
      .getByRole('heading', { level: 2, name: 'Wear and look out for' })
      .closest('section')
    if (!wearSection) throw new Error('Missing wear section')
    expect(within(wearSection).getByRole('heading', { level: 3, name: 'Wear' })).toBeInTheDocument()
    expect(
      within(wearSection).getByRole('heading', { level: 3, name: 'Look out for' }),
    ).toBeInTheDocument()
    expect(
      within(wearSection).getByRole('heading', { level: 3, name: 'Wearing now' }),
    ).toBeInTheDocument()
    expect(within(wearSection).getByText(/Weapon: Simple Scepter \(Scepter\)/)).toBeInTheDocument()
    expect(
      within(wearSection).getByRole('heading', { level: 3, name: 'Coming up' }),
    ).toBeInTheDocument()
    expect(
      within(wearSection).getByText('Level 13: Steel in a 2-socket Scimitar'),
    ).toBeInTheDocument()
    expect(
      within(wearSection).getByText('Level 13: Nadir in a 2-socket helm'),
    ).toBeInTheDocument()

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
    expect(within(fold).getByText(page.questPointScope)).toBeInTheDocument()
    expect(within(fold).getByText(page.statRequirementReminder)).toBeInTheDocument()
    expect(within(fold).getByText(page.statRequirementReminder)).toHaveTextContent(/25 Strength/)
    expect(within(fold).getByText(page.statRequirementReminder)).toHaveTextContent(/21 Dexterity/)

    const scopeMatches = screen.getAllByText(page.questPointScope)
    expect(scopeMatches).toHaveLength(1)
    expect(fold.contains(scopeMatches[0])).toBe(true)
    const reminderMatches = screen.getAllByText(page.statRequirementReminder)
    expect(reminderMatches).toHaveLength(1)
    expect(fold.contains(reminderMatches[0])).toBe(true)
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
    expect(callout).toHaveTextContent('four Normal-difficulty quest points')

    const actions = screen.getByRole('region', { name: 'Do this at level 30' })
    expect(
      within(actions).getByText(/Use the free Akara respec to reallocate 33 skill points:/),
    ).toBeInTheDocument()
    expect(
      within(actions).getByText(
        'Use the free respec to reallocate 150 stat points: 92 points into Vitality and 58 into Dexterity.',
      ),
    ).toBeInTheDocument()

    expect(
      screen.getByText('33 skill points at the level 30 respec, 33 spent so far.'),
    ).toBeInTheDocument()
    expect(
      screen.getByText('Respec stat plan: 150 points total (Dexterity 58, Vitality 92).'),
    ).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: 'Level 30' })).toBeInTheDocument()
    expect(screen.queryByText(/Skill points this level:/)).not.toBeInTheDocument()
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
