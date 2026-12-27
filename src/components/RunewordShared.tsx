import { Fragment } from 'react'
import type { Runeword } from '../data/runes/types'

export function RunewordRuneOrder({ word }: { word: Runeword }) {
  return (
    <p className="runeword-card__runes" aria-label={`Runes: ${word.runes.join(' → ')}`}>
      {word.runes.map((rune, index) => (
        <Fragment key={`${word.id}-${rune}-${index}`}>
          {index > 0 && <span className="runeword-card__arrow"> → </span>}
          <span className="rune-badge rune-badge--used">{rune}</span>
        </Fragment>
      ))}
    </p>
  )
}
