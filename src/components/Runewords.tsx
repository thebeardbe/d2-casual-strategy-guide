import { useState } from 'react'
import {
  CLASS_LABELS,
  CLASS_SHORT_LABELS,
  MERCENARY_SHORT_LABELS,
  classesForRuneword,
  classesForVersion,
} from '../data/runes/classes'
import {
  LEVEL_BANDS,
  RUNEWORD_PAGE_SOURCES,
  matchesUsefulWindow,
  runewordsForVersion,
  runewordStatsFor,
} from '../data/runes/runewords'
import type { ClassId } from '../data/runes/types'
import { versionLabel, type VersionId } from '../lib/version'
import { RunewordLinkedText, RunewordRuneOrder } from './RunewordShared'
import { SourceLinks } from './SourceLinks'

type ViewId = 'shortlist' | 'all'

const VIEWS: { id: ViewId; label: string }[] = [
  { id: 'shortlist', label: 'Most used' },
  { id: 'all', label: 'All runewords' },
]

interface RunewordsProps {
  version: VersionId
}

function statsByItemNote(entries: { item: string }[]): string {
  const items = entries.map((entry) => entry.item)
  const names =
    items.length <= 1 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items.at(-1)}`
  return `Stats differ by base: see the ${names} table.`
}

export function Runewords({ version }: RunewordsProps) {
  const [classFilter, setClassFilter] = useState('')
  const [levelFilter, setLevelFilter] = useState('any')
  const [view, setView] = useState<ViewId>('shortlist')

  const versionRunewords = runewordsForVersion(version)
  const availableClasses = classesForVersion(version)
  const band = LEVEL_BANDS.find((entry) => entry.id === levelFilter) ?? LEVEL_BANDS[0]
  const shortlistWords = versionRunewords.filter((word) => word.shortlist.includes(version))
  const viewWords = view === 'shortlist' ? shortlistWords : versionRunewords
  const activeView = VIEWS.find((entry) => entry.id === view) ?? VIEWS[0]
  const counts: Record<ViewId, number> = {
    shortlist: shortlistWords.length,
    all: versionRunewords.length,
  }

  const filtered = viewWords.filter((word) => {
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

  const sorted = [...filtered].sort(
    (a, b) => a.level - b.level || a.name.localeCompare(b.name),
  )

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
          Class and 'useful until' notes are guidance to help you decide; the rune order, bases,
          stats and level requirements are from the sources below.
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

      <div className="runeword-views" role="group" aria-label="Runeword views">
        {VIEWS.map((entry) => (
          <button
            key={entry.id}
            type="button"
            className={`runeword-view-tab${view === entry.id ? ' runeword-view-tab--active' : ''}`}
            aria-pressed={view === entry.id}
            onClick={() => setView(entry.id)}
          >
            {entry.label} ({counts[entry.id]})
          </button>
        ))}
      </div>
      <p className="runeword-sort-note">Sorted by required level.</p>

      <p className="runeword-count" aria-live="polite">
        Showing {sorted.length} of {viewWords.length} runewords for {versionLabel(version)} in{' '}
        {activeView.label}.
      </p>

      {sorted.length === 0 && (
        <p className="runeword-empty" aria-live="polite">
          No runewords match these filters. Try All classes or a wider level range.
        </p>
      )}

      <div className="runeword-grid runeword-grid--page">
        {sorted.map((word) => {
          const classes = classesForRuneword(word, version)
          const statsView = runewordStatsFor(word, version)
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
              <RunewordRuneOrder word={word} version={version} />
              <p className="runeword-card__base">
                {word.sockets}-socket {word.base}
              </p>
              <p className="runeword-card__why">{word.why}</p>
              {statsView.byItem ? (
                <p className="runeword-card__stats-note">
                  {statsByItemNote(statsView.byItem)}
                </p>
              ) : (
                <ul className="runeword-card__stats">
                  {statsView.stats.map((stat) => (
                    <li key={stat}>{stat}</li>
                  ))}
                </ul>
              )}
              <div className="runeword-card__use-block">
                <p className="runeword-card__use">
                  <span className="runeword-card__use-label">Use:</span>
                </p>
                <p className="runeword-card__level">
                  level {word.level}–{word.useful.untilLevel}: {word.useful.untilLabel}
                </p>
                <p className="runeword-card__replaced">
                  {word.useful.replacedBy ? (
                    <>
                      Replaced by:{' '}
                      <RunewordLinkedText
                        text={word.useful.replacedBy}
                        words={versionRunewords}
                        version={version}
                      />
                    </>
                  ) : (
                    'Stays useful into the endgame.'
                  )}
                </p>
                {classes.length > 0 || word.mercenaries.length > 0 ? (
                  <ul className="runeword-card__classes">
                    {classes.map((classId) => (
                      <li key={classId} className="runeword-card__class-chip">
                        {CLASS_SHORT_LABELS[classId]}
                      </li>
                    ))}
                    {word.mercenaries.map((mercenaryId) => (
                      <li
                        key={mercenaryId}
                        className="runeword-card__class-chip runeword-card__class-chip--merc"
                      >
                        {MERCENARY_SHORT_LABELS[mercenaryId]}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="runeword-card__classes">Mercenary only</p>
                )}
              </div>
              <p className="runeword-card__more">More details</p>
            </article>
          )
        })}
      </div>

      <SourceLinks sources={RUNEWORD_PAGE_SOURCES} />
    </article>
  )
}
