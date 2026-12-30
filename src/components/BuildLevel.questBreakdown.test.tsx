import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen, within } from '@testing-library/react'
import { BuildDetail } from './BuildDetail'

function renderLevel(buildId: string, level: number) {
  render(
    <BuildDetail
      version="d2r-rotw"
      buildId={buildId}
      level={level}
      onNavigate={vi.fn()}
    />,
  )
}

function skillsSection(): HTMLElement {
  const heading = screen.getByRole('heading', { level: 2, name: 'Skills' })
  const section = heading.closest('section')
  if (!section) throw new Error('Missing Skills section')
  return section
}

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

describe('BuildLevel quest point disclosure', () => {
  it('renders the cumulative quest breakdown and Countess/Radament caveat for trapsin-hc level 17', () => {
    renderLevel('trapsin-hc', 17)
    const section = skillsSection()
    const summaryText = '1 skill point this level, 18 spent so far.'
    const disclosureText =
      'Quest points included so far: 1 from Den of Evil, 1 from Radament. These assume you have finished those quests. If you have not finished one yet, such as Radament because you farmed Countess, subtract its points from your total until you complete it.'

    const summary = within(section).getByText(summaryText)
    expect(summary).toBeInTheDocument()
    const disclosure = within(section).getByText(disclosureText)
    expect(disclosure).toBeInTheDocument()
    expect(disclosure.textContent).toMatch(/farmed Countess/)
    expect(disclosure.textContent).toMatch(/Radament/)
    expect(
      summary.compareDocumentPosition(disclosure) & Node.DOCUMENT_POSITION_FOLLOWING,
      'disclosure follows the existing skills summary line',
    ).toBeTruthy()
  })

  it('uses singular wording when only Den of Evil is included at trapsin-hc level 5', () => {
    renderLevel('trapsin-hc', 5)
    const section = skillsSection()
    const summaryText =
      '2 skill points this level: 1 level-up point and 1 from Den of Evil. 5 spent so far.'
    const disclosureText =
      'Quest points included so far: 1 from Den of Evil. This assumes you have finished that quest. If you have not, for example because you farmed Countess, you have 1 fewer point to spend until you complete it.'

    expect(within(section).getByText(summaryText)).toBeInTheDocument()
    const disclosure = within(section).getByText(disclosureText)
    expect(disclosure).toBeInTheDocument()
    expect(disclosure.textContent).toContain('farmed Countess')
    expect(disclosure.textContent).not.toContain('These assume')
    expect(disclosure.textContent).not.toContain('those quests')
    expect(disclosure.textContent).not.toContain('subtract its points')
    expect(disclosure.textContent).not.toContain('such as Radament')
  })

  it('omits the disclosure line before any quest point is included', () => {
    renderLevel('trapsin-hc', 1)
    const section = skillsSection()
    expect(within(section).queryByText(/Quest points included so far:/)).not.toBeInTheDocument()
    expect(within(section).getByText('No skill points at level 1 yet.')).toBeInTheDocument()
  })
})
