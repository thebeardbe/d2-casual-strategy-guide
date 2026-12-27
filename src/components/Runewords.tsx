import { useState } from 'react'
import {
  CLASS_LABELS,
  MERCENARY_SHORT_LABELS,
  classesForVersion,
  runewordClassText,
} from '../data/runes/classes'
import {
  LEVEL_BANDS,
  RUNEWORD_PAGE_SOURCES,
  RUNEWORD_STAGES,
  matchesUsefulWindow,
  runewords,
  withTrailingPeriod,
} from '../data/runes/runewords'
import { MERCENARY_SOURCE } from '../data/runes/sources'
import type { ClassId } from '../data/runes/types'
import type { VersionId } from '../lib/version'
import { RunewordRuneOrder } from './RunewordShared'
import { SourceLinks } from './SourceLinks'

interface RunewordsProps {
  version: VersionId
}

export function Runewords({ version }: RunewordsProps) {
  const [classFilter, setClassFilter] = useState('')
  const [levelFilter, setLevelFilter] = useState('any')

  const availableClasses = classesForVersion(version)
  const band = LEVEL_BANDS.find((entry) => entry.id === levelFilter) ?? LEVEL_BANDS[0]

  const filtered = runewords.filter((word) => {
    const matchesClass =
      classFilter === ''
        ? true
        : classFilter === 'mercenary'
          ? word.mercenaries.length > 0
          : availableClasses.includes(classFilter as ClassId) &&
            word.classes.includes(classFilter as ClassId)
    const matchesLevel =
      band.id === 'any' ? true : matchesUsefulWindow(word, band.from, band.to)
    return matchesClass && matchesLevel
  })

  const stages = RUNEWORD_STAGES.map((stage) => ({
    ...stage,
    runewords: stage.runewords.filter((word) => filtered.includes(word)),
  })).filter((stage) => stage.runewords.length > 0)

  return (
    <article className="page">
      <header className="page__header">
        <h1 className="page__title">Runewords</h1>
        <p className="page__lede">
          The runewords most builds actually make. Socket the runes in the order shown, in the right
          base with the exact number of sockets. Use white or grey bases only: Magic, Rare, Set and
          Unique bases cannot hold runewords.
        </p>
        <p className="page__lede">This is a curated selection, not every runeword.</p>
        <p className="page__lede">
          Class, mercenary and 'useful until' notes are guidance to help you decide; the rune order,
          bases, stats and level requirements are from the sources below.
        </p>
      </header>

      <div className="runeword-filters">
        <div className="runeword-filters__field">
          <label htmlFor="runeword-class-filter">Class</label>
          <select
            id="runeword-class-filter"
            value={classFilter}
            onChange={(event) => setClassFilter(event.target.value)}
          >
            <option value="">All classes</option>
            {availableClasses.map((classId) => (
              <option key={classId} value={classId}>
                {CLASS_LABELS[classId]}
              </option>
            ))}
            <option value="mercenary">Mercenary</option>
          </select>
        </div>
        <div className="runeword-filters__field">
          <label htmlFor="runeword-level-filter">Character level</label>
          <select
            id="runeword-level-filter"
            value={levelFilter}
            onChange={(event) => setLevelFilter(event.target.value)}
          >
            {LEVEL_BANDS.map((entry) => (
              <option key={entry.id} value={entry.id}>
                {entry.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <p className="runeword-filters__note">
        Act II is the Desert Mercenary from Lut Gholein (polearm or spear). Most builds use one. Act
        I is the Rogue Scout (bow), Act III the Iron Wolf (sword and shield) and Act V the Barbarian
        (sword).{' '}
        <a href={MERCENARY_SOURCE.url} target="_blank" rel="noreferrer">
          {MERCENARY_SOURCE.label} guide
        </a>
        .
      </p>

      <p className="runeword-count" aria-live="polite">
        Showing {filtered.length} of {runewords.length} runewords
      </p>

      {filtered.length === 0 && (
        <p className="runeword-empty" aria-live="polite">
          No runewords match these filters. Try All classes or a wider level range.
        </p>
      )}

      {stages.map((stage) => (
        <section key={stage.id} className="runeword-stage" aria-labelledby={`stage-${stage.id}`}>
          <h2 id={`stage-${stage.id}`} className="runeword-stage__title">
            {stage.label}
          </h2>
          <div className="runeword-grid">
            {stage.runewords.map((word) => {
              const classText = runewordClassText(word, version)
              const mercText = word.mercenaries
                .map((mercenaryId) => MERCENARY_SHORT_LABELS[mercenaryId])
                .join(', ')
              return (
                <article key={word.id} className="runeword-card">
                  <h3 className="runeword-card__name">
                    <a
                      className="runeword-card__name-link"
                      href={`#/${version}/runewords/${word.id}`}
                    >
                      {word.name}
                    </a>
                  </h3>
                  <RunewordRuneOrder word={word} />
                  <p className="runeword-card__base">
                    {word.sockets}-socket {word.base}
                  </p>
                  <p className="runeword-card__level">Required level {word.level}</p>
                  <p className="runeword-card__classes">
                    {classText}
                    {mercText && ` · ${mercText}`}
                  </p>
                  <p className="runeword-card__useful">
                    Useful from level {word.level} until level {word.useful.untilLevel}:{' '}
                    {withTrailingPeriod(word.useful.until)}
                  </p>
                  <ul className="runeword-card__stats">
                    {word.stats.map((stat) => (
                      <li key={stat}>{stat}</li>
                    ))}
                  </ul>
                  <p className="runeword-card__why">{word.why}</p>
                </article>
              )
            })}
          </div>
        </section>
      ))}

      <SourceLinks sources={RUNEWORD_PAGE_SOURCES} />
    </article>
  )
}
