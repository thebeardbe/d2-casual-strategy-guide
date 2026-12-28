import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { BuildDetail } from './BuildDetail'

function renderDetail(level: number | 'endgame' | undefined) {
  const onNavigate = vi.fn()
  render(
    <BuildDetail
      version="d2r-rotw"
      buildId="zealot-paladin-sc"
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

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

describe('BuildDetail navigation controls', () => {
  it('disables Previous and enables Next on level 1, with the bottom Next naming Level 2', () => {
    const onNavigate = renderDetail(undefined)
    const { top, bottom } = navigationBars()

    const topPrevious = within(top).getByRole('button', { name: 'Previous level' })
    const topNext = within(top).getByRole('button', { name: 'Next level' })
    expect(topPrevious).toBeDisabled()
    expect(topNext).toBeEnabled()

    expect(within(bottom).getByRole('button', { name: 'Previous level' })).toBeDisabled()
    const bottomNext = within(bottom).getByRole('button', { name: 'Next: Level 2' })
    expect(bottomNext).toBeEnabled()
    expect(bottomNext).toHaveTextContent('Next: Level 2')

    fireEvent.click(bottomNext)
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'zealot-paladin-sc',
      level: 2,
    })
  })

  it('shows adjacent level names in the bottom navigation on a middle level', () => {
    renderDetail(2)
    const { bottom } = navigationBars()

    const previous = within(bottom).getByRole('button', { name: 'Previous: Level 1' })
    const next = within(bottom).getByRole('button', { name: 'Next: Level 3' })
    expect(previous).toHaveTextContent('Previous: Level 1')
    expect(next).toHaveTextContent('Next: Level 3')
  })

  it('navigates from level 75 Next to endgame and labels the bottom control Endgame', () => {
    const onNavigate = renderDetail(75)
    const { top, bottom } = navigationBars()

    expect(within(top).getByRole('button', { name: 'Next level' })).toBeEnabled()
    const bottomNext = within(bottom).getByRole('button', { name: 'Next: Endgame' })
    expect(bottomNext).toBeEnabled()
    expect(bottomNext).toHaveTextContent('Next: Endgame')
    fireEvent.click(bottomNext)

    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'zealot-paladin-sc',
      level: 'endgame',
    })
  })

  it('navigates from endgame Previous to level 75 and disables Next', () => {
    const onNavigate = renderDetail('endgame')
    const { top, bottom } = navigationBars()

    expect(within(top).getByRole('button', { name: 'Next level' })).toBeDisabled()
    expect(within(bottom).getByRole('button', { name: 'Next level' })).toBeDisabled()
    const bottomPrevious = within(bottom).getByRole('button', { name: 'Previous: Level 75' })
    expect(bottomPrevious).toBeEnabled()
    expect(bottomPrevious).toHaveTextContent('Previous: Level 75')
    fireEvent.click(bottomPrevious)

    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'zealot-paladin-sc',
      level: 75,
    })
  })

  it('jumps to a chosen level and to endgame from the level picker', () => {
    const onNavigate = renderDetail(1)
    const picker = screen.getByLabelText('Level') as HTMLSelectElement
    expect(picker.value).toBe('1')
    expect(screen.getAllByRole('option')).toHaveLength(76)

    fireEvent.change(picker, { target: { value: '30' } })
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'zealot-paladin-sc',
      level: 30,
    })

    onNavigate.mockClear()
    fireEvent.change(picker, { target: { value: 'endgame' } })
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'zealot-paladin-sc',
      level: 'endgame',
    })
  })
})

describe('BuildDetail keyboard navigation', () => {
  it('moves to the next and previous level with ArrowRight and ArrowLeft', () => {
    const onNavigate = renderDetail(2)

    fireEvent.keyDown(window, { key: 'ArrowRight' })
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'zealot-paladin-sc',
      level: 3,
    })

    onNavigate.mockClear()
    fireEvent.keyDown(window, { key: 'ArrowLeft' })
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'zealot-paladin-sc',
      level: 1,
    })
  })

  it('does nothing for ArrowLeft on level 1', () => {
    const onNavigate = renderDetail(1)

    fireEvent.keyDown(window, { key: 'ArrowLeft' })

    expect(onNavigate).not.toHaveBeenCalled()
  })

  it('moves from level 75 to endgame and from endgame back to 75', () => {
    const onNavigate = renderDetail(75)
    fireEvent.keyDown(window, { key: 'ArrowRight' })
    expect(onNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'zealot-paladin-sc',
      level: 'endgame',
    })

    cleanup()
    const endgameNavigate = renderDetail('endgame')
    fireEvent.keyDown(window, { key: 'ArrowLeft' })
    expect(endgameNavigate).toHaveBeenCalledWith({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'zealot-paladin-sc',
      level: 75,
    })
  })

  it('does nothing for ArrowRight on the endgame page', () => {
    const onNavigate = renderDetail('endgame')

    fireEvent.keyDown(window, { key: 'ArrowRight' })

    expect(onNavigate).not.toHaveBeenCalled()
  })

  it('ignores arrow keys while a modifier key is held', () => {
    const modifiers = ['altKey', 'ctrlKey', 'metaKey', 'shiftKey'] as const
    for (const modifier of modifiers) {
      for (const key of ['ArrowLeft', 'ArrowRight'] as const) {
        const onNavigate = vi.fn()
        const { unmount } = render(
          <BuildDetail
            version="d2r-rotw"
            buildId="zealot-paladin-sc"
            level={5}
            onNavigate={onNavigate}
          />,
        )
        fireEvent.keyDown(window, { key, [modifier]: true })
        expect(onNavigate, `${key} with ${modifier}`).not.toHaveBeenCalled()
        unmount()
      }
    }
  })

  it('ignores arrow keys when the level select is focused', () => {
    const onNavigate = renderDetail(5)
    const picker = screen.getByLabelText('Level') as HTMLSelectElement
    picker.focus()
    expect(document.activeElement).toBe(picker)

    fireEvent.keyDown(picker, { key: 'ArrowRight' })
    fireEvent.keyDown(window, { key: 'ArrowRight' })
    fireEvent.keyDown(picker, { key: 'ArrowLeft' })

    expect(onNavigate).not.toHaveBeenCalled()
  })
})
