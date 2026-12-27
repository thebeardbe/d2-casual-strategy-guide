import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { Runewords } from './Runewords'
import { findRunewordById } from '../data/runes/runewords'

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

function cardFor(name: string) {
  const heading = screen.getByRole('heading', { level: 3, name })
  const card = heading.closest('article')
  if (!card) throw new Error(`No card wraps the ${name} heading`)
  return card as HTMLElement
}

function allViewButton() {
  return screen.getByRole('button', { name: /^All runewords \(/ })
}

function cardStatsList(card: HTMLElement) {
  return [...card.querySelectorAll('.runeword-card__stats li')].map(
    (item) => item.textContent ?? '',
  )
}

describe('Runewords card stats display', () => {
  it('shows compact per-base notes instead of merged stats for multi-item words', () => {
    render(<Runewords version="d2r" />)

    const spirit = cardFor('Spirit')
    expect(spirit.querySelector('.runeword-card__stats-note')).toHaveTextContent(
      'Stats differ by base: see the Sword and Shield table.',
    )
    expect(spirit.querySelector('.runeword-card__stats')).toBeNull()
    expect(spirit).not.toHaveTextContent('+55% Faster Hit Recovery')

    const fortitude = cardFor('Fortitude')
    expect(fortitude.querySelector('.runeword-card__stats-note')).toHaveTextContent(
      'Stats differ by base: see the Body armor and Weapon table.',
    )
    expect(fortitude.querySelector('.runeword-card__stats')).toBeNull()

    const hustle = cardFor('Hustle')
    expect(hustle.querySelector('.runeword-card__stats-note')).toHaveTextContent(
      'Stats differ by base: see the Weapon and Body armor table.',
    )
    expect(hustle.querySelector('.runeword-card__stats')).toBeNull()
  })

  it('uses PD2 table notes for Spirit and Fortitude and a flat list for PD2 Hustle', () => {
    render(<Runewords version="pd2" />)
    fireEvent.click(allViewButton())

    const spirit = cardFor('Spirit')
    expect(spirit.querySelector('.runeword-card__stats-note')).toHaveTextContent(
      'Stats differ by base: see the Sword and Shield table.',
    )
    expect(spirit.querySelector('.runeword-card__stats')).toBeNull()

    const fortitude = cardFor('Fortitude')
    expect(fortitude.querySelector('.runeword-card__stats-note')).toHaveTextContent(
      'Stats differ by base: see the Body armor and Weapon table.',
    )
    expect(fortitude.querySelector('.runeword-card__stats')).toBeNull()

    const hustleWord = findRunewordById('hustle')!
    const hustle = cardFor('Hustle')
    expect(hustle.querySelector('.runeword-card__stats-note')).toBeNull()
    expect(cardStatsList(hustle)).toEqual(hustleWord.pd2Stats)
    expect(hustle).toHaveTextContent('Level 6 Burst of Speed when equipped')
    expect(hustle).not.toHaveTextContent('Fanaticism')
  })

  it('shows PD2 table notes for Neophyte and Loyalty in All runewords', () => {
    render(<Runewords version="pd2" />)
    fireEvent.click(allViewButton())

    expect(cardFor('Neophyte').querySelector('.runeword-card__stats-note')).toHaveTextContent(
      'Stats differ by base: see the Staves and Other bases table.',
    )
    expect(cardFor('Neophyte').querySelector('.runeword-card__stats')).toBeNull()

    expect(cardFor('Loyalty').querySelector('.runeword-card__stats-note')).toHaveTextContent(
      'Stats differ by base: see the Spears and Bows and crossbows table.',
    )
    expect(cardFor('Loyalty').querySelector('.runeword-card__stats')).toBeNull()
  })

  it('keeps the full stats list on flat words', () => {
    const { unmount } = render(<Runewords version="lod" />)

    const stealth = cardFor('Stealth')
    expect(stealth.querySelector('.runeword-card__stats-note')).toBeNull()
    expect(cardStatsList(stealth)).toEqual(findRunewordById('stealth')!.stats)

    const insight = cardFor('Insight')
    expect(insight.querySelector('.runeword-card__stats-note')).toBeNull()
    expect(cardStatsList(insight)).toEqual(findRunewordById('insight')!.stats)
    unmount()

    render(<Runewords version="pd2" />)
    fireEvent.click(allViewButton())
    const steel = cardFor('Steel')
    expect(steel.querySelector('.runeword-card__stats-note')).toBeNull()
    expect(cardStatsList(steel)).toEqual(findRunewordById('steel')!.stats)
  })
})
