import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen, within } from '@testing-library/react'
import { BuildDetail } from './BuildDetail'
import { findBuildById, resolveBuildEndgame } from '../data/builds'

function renderEndgame() {
  const onNavigate = vi.fn()
  render(
    <BuildDetail
      version="d2r-rotw"
      buildId="zealot-paladin-sc"
      level="endgame"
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

describe('BuildDetail endgame page', () => {
  it('shows the endgame status, labels and section headings', () => {
    renderEndgame()

    expect(screen.getByRole('status')).toHaveTextContent('Endgame · Level 75+')
    expect(screen.queryByText('Level 75 of 75')).not.toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 1, name: 'Zealot Paladin' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: 'Endgame' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { level: 2, name: 'Summary' })).not.toBeInTheDocument()

    for (const heading of [
      'Skill plan',
      'Stat targets',
      'Gear',
      'What makes gear good',
      'Mercenary',
      'Breakpoints',
      'Farming spots',
      'Notes',
      'How this plan works',
      'Sources',
    ]) {
      expect(
        screen.getByRole('heading', { level: 2, name: heading }),
        `endgame heading ${heading}`,
      ).toBeInTheDocument()
    }
    expect(screen.getByText('Current at 75')).toBeInTheDocument()
    expect(screen.getByText('Final target')).toBeInTheDocument()
    expect(screen.getByText('Remaining')).toBeInTheDocument()
    expect(screen.queryByText(/Level 75 of 75/)).not.toBeInTheDocument()
  })

  it('renders the summary, gear tiers, links, mercenary and farming content', () => {
    const page = resolveBuildEndgame(requireBuild())
    renderEndgame()

    expect(screen.getByText(page.endgame.summary)).toBeInTheDocument()
    expect(screen.getByText(page.endgame.mercenary.choice)).toBeInTheDocument()
    expect(screen.getByText(page.endgame.mercenary.note)).toBeInTheDocument()
    if (page.endgame.mercenary.differenceNote) {
      expect(screen.getByText(page.endgame.mercenary.differenceNote)).toBeInTheDocument()
    }
    expect(screen.getByRole('link', { name: 'Grief' })).toHaveAttribute(
      'href',
      '#/d2r-rotw/runewords/grief',
    )
    expect(screen.getByText('The Countess')).toBeInTheDocument()
    expect(screen.getAllByText('Starter friendly').length).toBeGreaterThan(0)
    expect(screen.getAllByText('Budget').length).toBeGreaterThan(0)
    expect(screen.getAllByText('Mid').length).toBeGreaterThan(0)
    expect(screen.getAllByText('Best').length).toBeGreaterThan(0)
    expect(
      screen.getAllByText(/Requirement: 25 Str \/ 136 Dex \/ level 54/).length,
    ).toBeGreaterThan(0)
    expect(screen.queryByText(/Check the item tooltip/i)).not.toBeInTheDocument()
  })

  it('renders the collapsed gear guide fold with priorities and keep bullets after farming spots and notes', () => {
    const page = resolveBuildEndgame(requireBuild())
    const gearGuide = page.gearGuide
    renderEndgame()

    const gearGuideHeading = screen.getByRole('heading', {
      level: 2,
      name: gearGuide.title,
    })
    const gearGuideFold = gearGuideHeading.closest('details')
    if (!gearGuideFold) throw new Error('Missing endgame gear guide fold')
    expect(gearGuideFold).toHaveClass('build-gear-guide')
    expect(gearGuideFold).not.toHaveAttribute('open')
    expect((gearGuideFold as HTMLDetailsElement).open).toBe(false)
    const gearGuideSummary = gearGuideHeading.closest('summary')
    if (!gearGuideSummary) throw new Error('Missing endgame gear guide summary')
    expect(within(gearGuideSummary).getByText(gearGuide.hint)).toBeInTheDocument()
    expect(within(gearGuideFold).getByText(gearGuide.intro)).toBeInTheDocument()
    const priorityTitles = within(gearGuideFold)
      .getAllByRole('heading', { level: 3 })
      .map((heading) => heading.textContent ?? '')
    for (const priority of gearGuide.priorities) {
      expect(
        priorityTitles.some((title) => title.startsWith(priority.name)),
        `endgame gear priority ${priority.name}`,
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

    const gearHeading = screen.getByRole('heading', { level: 2, name: 'Gear' })
    const mercenaryHeading = screen.getByRole('heading', { level: 2, name: 'Mercenary' })
    const farmingHeading = screen.getByRole('heading', { level: 2, name: 'Farming spots' })
    const notesHeading = screen.getByRole('heading', { level: 2, name: 'Notes' })
    const howHeading = screen.getByRole('heading', { level: 2, name: 'How this plan works' })
    expect(
      gearHeading.compareDocumentPosition(mercenaryHeading) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy()
    expect(
      farmingHeading.compareDocumentPosition(notesHeading) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy()
    expect(
      notesHeading.compareDocumentPosition(gearGuideHeading) &
        Node.DOCUMENT_POSITION_FOLLOWING,
      'gear guide comes after Notes',
    ).toBeTruthy()
    expect(
      gearGuideHeading.compareDocumentPosition(howHeading) &
        Node.DOCUMENT_POSITION_FOLLOWING,
      'gear guide comes before How this plan works',
    ).toBeTruthy()
  })

  it('folds endgame sources once and includes the plain Hardcore advice notes', () => {
    const build = requireBuild()
    const page = resolveBuildEndgame(build)
    expect(page).not.toHaveProperty('questPointScope')
    expect(page.howToUse).toEqual(build.howToUse)
    expect(page.howToUse).toHaveLength(5)
    renderEndgame()

    const sourceHeading = screen.getByRole('heading', { level: 2, name: 'Sources' })
    const sourceFold = sourceHeading.closest('details')
    if (!sourceFold) throw new Error('Missing endgame sources fold')
    const externalLinks = screen
      .getAllByRole('link')
      .filter((link) => /^https?:\/\//.test(link.getAttribute('href') ?? ''))
    expect(externalLinks).toHaveLength(page.sources.length)
    for (const link of externalLinks) {
      expect(sourceFold.contains(link), `${link.textContent} is inside sources fold`).toBe(true)
    }

    const guideFold = screen
      .getByRole('heading', { level: 2, name: 'How this plan works' })
      .closest('details')
    if (!guideFold) throw new Error('Missing How this plan works fold')
    expect(guideFold).not.toHaveTextContent(
      /Level pages assign only the four Normal-difficulty quest skill points/,
    )
    expect(guideFold).not.toHaveTextContent(/Normal-difficulty quest skill points/)
    const howLists = within(guideFold).getAllByRole('list')
    expect(howLists, 'endgame howToUse list').toHaveLength(1)
    const howItems = within(howLists[0]).getAllByRole('listitem')
    expect(howItems.map((item) => item.textContent)).toEqual(page.howToUse)
    expect(howItems.length, 'endgame howToUse bullet count').toBe(5)
    for (const line of page.howToUse) {
      expect(line.trim(), `endgame howToUse line: ${line}`).not.toBe('')
      expect(within(guideFold).getByText(line), `rendered howToUse line: ${line}`).toBeInTheDocument()
    }
    expect(
      howItems.filter((item) =>
        /Normal quest skill points land on the level where that quest usually happens\. Nightmare and Hell quest points are saved for the Endgame page: 4 per difficulty, 8 across both\./.test(
          item.textContent ?? '',
        ),
      ),
      'endgame quest point scope line',
    ).toHaveLength(1)
    const keyboardHint = within(guideFold).getByText(
      /Use the Left and Right arrow keys to move between levels and Escape to return to the builds list\./,
    )
    expect(keyboardHint).toBeInTheDocument()
    expect(
      howLists[0].compareDocumentPosition(keyboardHint) & Node.DOCUMENT_POSITION_FOLLOWING,
      'howToUse bullets render above the keyboard hint',
    ).toBeTruthy()
    expect(
      screen.queryByText(/Level pages assign only the four Normal-difficulty quest skill points/),
    ).not.toBeInTheDocument()

    const hardcoreNotes = page.endgame.notes.filter((note) => /hardcore/i.test(note.title))
    expect(hardcoreNotes.length, 'Hardcore endgame notes').toBe(3)
    const hardcoreText = hardcoreNotes.map((note) => note.text).join(' ')
    expect(hardcoreText).toMatch(/stack resistances beyond 75/i)
    expect(hardcoreText).toMatch(/175 total in Hell/i)
    expect(hardcoreText).toMatch(/85 extra resistance/i)
    expect(hardcoreText).toMatch(/damage reduction/i)
    expect(hardcoreText).toMatch(/35% damage reduction/i)
    expect(hardcoreText).toMatch(/Cannot Be Frozen/i)
    expect(hardcoreText).toMatch(/Thundergod's Vigor/i)
    for (const note of hardcoreNotes) {
      expect(
        screen.getByRole('heading', { level: 3, name: note.title }),
        `hardcore note heading ${note.title}`,
      ).toBeInTheDocument()
      expect(screen.getByText(note.text), `hardcore note text ${note.title}`).toBeInTheDocument()
      expect(note.text, `${note.title} internal mode wording`).not.toMatch(
        /mode\s*['"]hardcore['"]/i,
      )
    }
  })
})
