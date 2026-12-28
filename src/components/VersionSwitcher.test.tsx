import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { VersionSwitcher } from './VersionSwitcher'
import { versionLabel } from '../lib/version'

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

function sectionsNav() {
  return screen.getByRole('navigation', { name: 'Guide sections' })
}

describe('VersionSwitcher', () => {
  it('shows the active version label as a pill linking home', () => {
    const onNavigate = vi.fn()
    render(<VersionSwitcher version="d2r-rotw" active={null} onNavigate={onNavigate} />)

    const pill = screen.getByRole('link', { name: versionLabel('d2r-rotw') })
    expect(pill).toHaveAttribute('href', '#/')
    fireEvent.click(pill)

    expect(onNavigate).toHaveBeenCalledWith({ kind: 'home' })
  })

  it('links Maps, Runes and Runewords to the versioned sections', () => {
    render(<VersionSwitcher version="pd2" active={null} onNavigate={() => {}} />)

    const nav = sectionsNav()
    expect(within(nav).getByRole('link', { name: 'Maps' })).toHaveAttribute('href', '#/pd2/act/1')
    expect(within(nav).getByRole('link', { name: 'Runes' })).toHaveAttribute(
      'href',
      '#/pd2/runes',
    )
    expect(within(nav).getByRole('link', { name: 'Runewords' })).toHaveAttribute(
      'href',
      '#/pd2/runewords',
    )
  })

  it('marks the active destination with aria-current', () => {
    render(<VersionSwitcher version="lod" active="runes" onNavigate={() => {}} />)

    const nav = sectionsNav()
    expect(within(nav).getByRole('link', { name: 'Maps' })).not.toHaveAttribute('aria-current')
    expect(within(nav).getByRole('link', { name: 'Runes' })).toHaveAttribute('aria-current', 'page')
    expect(within(nav).getByRole('link', { name: 'Runewords' })).not.toHaveAttribute(
      'aria-current',
    )
  })

  it('navigates to each destination route when clicked', () => {
    const onNavigate = vi.fn()
    render(<VersionSwitcher version="lod" active={null} onNavigate={onNavigate} />)

    const nav = sectionsNav()
    fireEvent.click(within(nav).getByRole('link', { name: 'Maps' }))
    fireEvent.click(within(nav).getByRole('link', { name: 'Runes' }))
    fireEvent.click(within(nav).getByRole('link', { name: 'Runewords' }))

    expect(onNavigate.mock.calls).toEqual([
      [{ kind: 'act', version: 'lod', act: 1 }],
      [{ kind: 'runes', version: 'lod' }],
      [{ kind: 'runewords', version: 'lod' }],
    ])
  })

  it('shows the Builds link only for versions that have builds', () => {
    for (const version of ['d2r', 'd2r-rotw'] as const) {
      const { unmount } = render(
        <VersionSwitcher version={version} active="builds" onNavigate={() => {}} />,
      )
      const link = within(sectionsNav()).getByRole('link', { name: 'Builds' })
      expect(link).toHaveAttribute('href', `#/${version}/builds`)
      expect(link).toHaveAttribute('aria-current', 'page')
      unmount()
    }

    for (const version of ['lod', 'pd2'] as const) {
      const { unmount } = render(
        <VersionSwitcher version={version} active="builds" onNavigate={() => {}} />,
      )
      expect(within(sectionsNav()).queryByRole('link', { name: 'Builds' })).not.toBeInTheDocument()
      unmount()
    }
  })

  it('navigates to the builds route when the Builds link is clicked', () => {
    const onNavigate = vi.fn()
    render(<VersionSwitcher version="d2r-rotw" active={null} onNavigate={onNavigate} />)

    fireEvent.click(within(sectionsNav()).getByRole('link', { name: 'Builds' }))

    expect(onNavigate).toHaveBeenCalledWith({ kind: 'builds', version: 'd2r-rotw' })
  })
})
