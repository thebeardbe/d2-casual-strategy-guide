import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { VersionHome } from './VersionHome'

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

function versionButton(name: 'LoD' | 'D2R' | 'PD2') {
  return screen.getByRole('button', { name: new RegExp(`^${name}`) })
}

describe('VersionHome', () => {
  it('renders the home heading and the three version cards', () => {
    render(<VersionHome onChoose={() => {}} />)

    expect(
      screen.getByRole('heading', { level: 1, name: 'Diablo II Casual Player Strategy Guide' }),
    ).toBeInTheDocument()
    expect(versionButton('LoD')).toBeInTheDocument()
    expect(versionButton('D2R')).toBeInTheDocument()
    expect(versionButton('PD2')).toBeInTheDocument()
  })

  it('checks the Reign of the Warlock toggle by default', () => {
    render(<VersionHome onChoose={() => {}} />)

    expect(screen.getByRole('checkbox', { name: 'Reign of the Warlock' })).toBeChecked()
  })

  it('chooses lod when the LoD card is clicked', () => {
    const onChoose = vi.fn()
    render(<VersionHome onChoose={onChoose} />)

    fireEvent.click(versionButton('LoD'))

    expect(onChoose).toHaveBeenCalledTimes(1)
    expect(onChoose).toHaveBeenCalledWith('lod')
  })

  it('chooses pd2 when the PD2 card is clicked', () => {
    const onChoose = vi.fn()
    render(<VersionHome onChoose={onChoose} />)

    fireEvent.click(versionButton('PD2'))

    expect(onChoose).toHaveBeenCalledTimes(1)
    expect(onChoose).toHaveBeenCalledWith('pd2')
  })

  it('chooses d2r-rotw when the D2R card is clicked with the toggle checked', () => {
    const onChoose = vi.fn()
    render(<VersionHome onChoose={onChoose} />)

    fireEvent.click(versionButton('D2R'))

    expect(onChoose).toHaveBeenCalledTimes(1)
    expect(onChoose).toHaveBeenCalledWith('d2r-rotw')
  })

  it('chooses d2r when the Reign of the Warlock toggle is unchecked first', () => {
    const onChoose = vi.fn()
    render(<VersionHome onChoose={onChoose} />)

    const toggle = screen.getByRole('checkbox', { name: 'Reign of the Warlock' })
    fireEvent.click(toggle)
    expect(toggle).not.toBeChecked()
    fireEvent.click(versionButton('D2R'))

    expect(onChoose).toHaveBeenCalledTimes(1)
    expect(onChoose).toHaveBeenCalledWith('d2r')
  })
})
