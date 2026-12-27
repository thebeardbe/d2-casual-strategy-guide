import { Fragment } from 'react'
import { BASE_GUIDE_POINTS, BASE_GUIDE_SOURCES } from '../data/runes/baseGuide'
import { findRuneByName } from '../data/runes/runes'
import type { Runeword } from '../data/runes/types'
import { linkifyRunewords } from '../lib/linkify'
import type { VersionId } from '../lib/version'

export function RunewordRuneOrder({ word, version }: { word: Runeword; version: VersionId }) {
  return (
    <p className="runeword-card__runes" aria-label={`Runes: ${word.runes.join(' → ')}`}>
      {word.runes.map((rune, index) => {
        const runeEntry = findRuneByName(rune)
        return (
          <Fragment key={`${word.id}-${rune}-${index}`}>
            {index > 0 && <span className="runeword-card__arrow"> → </span>}
            {runeEntry ? (
              <a
                className="rune-badge rune-badge--used rune-badge--link"
                href={`#/${version}/runes/${runeEntry.id}`}
              >
                {rune}
              </a>
            ) : (
              <span className="rune-badge rune-badge--used">{rune}</span>
            )}
          </Fragment>
        )
      })}
    </p>
  )
}

export function BaseGuide() {
  return (
    <section className="note-box base-guide" aria-labelledby="base-guide-heading">
      <h2 id="base-guide-heading" className="note-box__title">
        Getting the base
      </h2>
      <ul className="base-guide__list">
        {BASE_GUIDE_POINTS.map((point) => (
          <li key={point}>{point}</li>
        ))}
      </ul>
      <p className="note-box__source">
        Sources:{' '}
        {BASE_GUIDE_SOURCES.map((source, index) => (
          <Fragment key={source.url}>
            {index > 0 && (index === BASE_GUIDE_SOURCES.length - 1 ? ' and ' : ', ')}
            <a href={source.url} target="_blank" rel="noreferrer">
              {source.label}
            </a>
          </Fragment>
        ))}
        .
      </p>
    </section>
  )
}

export function RunewordLinkedText({
  text,
  words,
  version,
}: {
  text: string
  words: Runeword[]
  version: VersionId
}) {
  const segments = linkifyRunewords(text, words, version)
  return (
    <>
      {segments.map((segment, index) =>
        segment.href ? (
          <a key={`${index}-${segment.text}`} href={segment.href}>
            {segment.text}
          </a>
        ) : (
          <Fragment key={`${index}-${segment.text}`}>{segment.text}</Fragment>
        ),
      )}
    </>
  )
}
