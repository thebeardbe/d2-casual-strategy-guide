import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { DestinationMenu } from './DestinationMenu'
import { VERSION_IDS, versionName } from '../lib/version'

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

function destinationLink(title: 'Maps' | 'Runes' | 'Runewords') {
  const heading = screen.getByRole('heading', { level: 2, name: title })
  const link = heading.closest('a')
  if (!link) throw new Error(`No destination link wraps the ${title} heading`)
  return link
}

describe('DestinationMenu', () => {
  it('renders the full version name as the page heading', () => {
    for (const version of VERSION_IDS) {
      const { unmount } = render(<DestinationMenu version={version} onNavigate={() => {}} />)
      expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(versionName(version))
      unmount()
    }
  })

  it('links Maps, Runes and Runewords to their versioned hashes', () => {
    render(<DestinationMenu version="d2r-rotw" onNavigate={() => {}} />)

    expect(destinationLink('Maps')).toHaveAttribute('href', '#/d2r-rotw/act/1')
    expect(destinationLink('Runes')).toHaveAttribute('href', '#/d2r-rotw/runes')
    expect(destinationLink('Runewords')).toHaveAttribute('href', '#/d2r-rotw/runewords')
  })

  it('navigates to the Maps route for the active version', () => {
    const onNavigate = vi.fn()
    render(<DestinationMenu version="pd2" onNavigate={onNavigate} />)

    fireEvent.click(destinationLink('Maps'))

    expect(onNavigate).toHaveBeenCalledWith({ kind: 'act', version: 'pd2', act: 1 })
  })

  it('navigates to the Runes route for the active version', () => {
    const onNavigate = vi.fn()
    render(<DestinationMenu version="pd2" onNavigate={onNavigate} />)

    fireEvent.click(destinationLink('Runes'))

    expect(onNavigate).toHaveBeenCalledWith({ kind: 'runes', version: 'pd2' })
  })

  it('navigates to the Runewords route for the active version', () => {
    const onNavigate = vi.fn()
    render(<DestinationMenu version="lod" onNavigate={onNavigate} />)

    fireEvent.click(destinationLink('Runewords'))

    expect(onNavigate).toHaveBeenCalledWith({ kind: 'runewords', version: 'lod' })
  })

  it('states the active version and that the list shows what you can make in it', () => {
    for (const version of VERSION_IDS) {
      const { unmount } = render(<DestinationMenu version={version} onNavigate={() => {}} />)
      const note = screen.getByText(/You are viewing/)
      expect(note, `${version} active version`).toHaveTextContent(
        `You are viewing ${versionName(version)}.`,
      )
      expect(note, `${version} makeable`).toHaveTextContent(
        'the list shows what you can make in this version',
      )
      expect(document.body.textContent ?? '', `${version} no not covered`).not.toMatch(
        /not covered/i,
      )
      unmount()
    }
  })

  it('offers a change-version link back to the home route', () => {
    const onNavigate = vi.fn()
    render(<DestinationMenu version="d2r" onNavigate={onNavigate} />)

    const change = screen.getByRole('link', { name: 'Change version' })
    expect(change).toHaveAttribute('href', '#/')
    fireEvent.click(change)

    expect(onNavigate).toHaveBeenCalledWith({ kind: 'home' })
  })
})
