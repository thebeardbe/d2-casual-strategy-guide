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
    expect(screen.getByText('Act 2 Desert Mercenary with Might aura.')).toBeInTheDocument()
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

  it('folds endgame sources once and includes the plain Hardcore advice note', () => {
    const page = resolveBuildEndgame(requireBuild())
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
    expect(within(guideFold).getByText(page.questPointScope)).toBeInTheDocument()
    expect(screen.getAllByText(page.questPointScope)).toHaveLength(1)

    const hardcoreNote = page.endgame.notes.find((note) => /hardcore/i.test(note.title))
    expect(hardcoreNote).toBeDefined()
    expect(screen.getByRole('heading', { level: 3, name: 'Hardcore survivability' })).toBeInTheDocument()
    expect(screen.getByText(hardcoreNote!.text)).toBeInTheDocument()
    expect(screen.getByText(hardcoreNote!.text)).toHaveTextContent(/stack resistances beyond 75/i)
    expect(hardcoreNote!.text).not.toMatch(/mode\s*['"]hardcore['"]/i)
  })
})
