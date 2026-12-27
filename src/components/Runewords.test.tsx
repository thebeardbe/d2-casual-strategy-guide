import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen, within } from '@testing-library/react'
import { Runewords } from './Runewords'
import {
  RUNEWORD_PAGE_SOURCES,
  RUNEWORD_STAGES,
  runewords,
} from '../data/runes/runewords'

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

function cardFor(name: string) {
  const heading = screen.getByRole('heading', { level: 3, name })
  const card = heading.closest('article')
  if (!card) throw new Error(`No card wraps the ${name} heading`)
  return card
}

describe('Runewords page', () => {
  it('renders the Runewords heading and the three stage sections with their counts', () => {
    render(<Runewords />)

    expect(screen.getByRole('heading', { level: 1, name: 'Runewords' })).toBeInTheDocument()
    expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(24)
    for (const stage of RUNEWORD_STAGES) {
      const heading = screen.getByRole('heading', { level: 2, name: stage.label })
      const section = heading.closest('section')
      expect(section, `${stage.label} section`).not.toBeNull()
      expect(within(section as HTMLElement).getAllByRole('heading', { level: 3 })).toHaveLength(
        stage.runewords.length,
      )
    }
  })

  it('renders the rune order, base, socket count, level and stats on every card', () => {
    render(<Runewords />)

    for (const word of runewords) {
      const card = cardFor(word.name)
      const text = (card.textContent ?? '').replace(/\s+/g, ' ')
      expect(text, `${word.name} rune order`).toContain(word.runes.join(' → '))
      expect(card, `${word.name} base and sockets`).toHaveTextContent(
        `${word.sockets}-socket ${word.base}`,
      )
      expect(card, `${word.name} level`).toHaveTextContent(`Required level ${word.level}`)
      for (const stat of word.stats) {
        expect(card, `${word.name} stat: ${stat}`).toHaveTextContent(stat)
      }
    }
  })

  it('shows a representative early, mid and endgame card with key stats', () => {
    render(<Runewords />)

    expect(cardFor('Stealth')).toHaveTextContent('Tal → Eth')
    expect(cardFor('Stealth')).toHaveTextContent('Required level 17')
    expect(cardFor('Stealth')).toHaveTextContent('+25% Faster Cast Rate')

    expect(cardFor('Treachery')).toHaveTextContent('Shael → Thul → Lem')
    expect(cardFor('Treachery')).toHaveTextContent('Required level 43')

    expect(cardFor('Enigma')).toHaveTextContent('Jah → Ith → Ber')
    expect(cardFor('Enigma')).toHaveTextContent('Required level 65')
    expect(cardFor('Enigma')).toHaveTextContent('+1 to Teleport')
  })

  it('links to the runeword source pages', () => {
    render(<Runewords />)

    for (const source of RUNEWORD_PAGE_SOURCES) {
      const link = screen.getByRole('link', { name: source.label })
      expect(link).toHaveAttribute('href', source.url)
      expect(source.url).toMatch(/^https?:\/\//)
    }
  })
})
