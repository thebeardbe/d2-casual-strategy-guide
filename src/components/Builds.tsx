import { useState } from 'react'
import { buildsForVersion } from '../data/builds'
import type { BuildMode } from '../data/builds/types'
import { CLASS_LABELS } from '../data/runes/classes'
import { versionLabel, type VersionId } from '../lib/version'
import { ModeBadge } from './BuildShared'

type ModeFilter = 'all' | BuildMode

const MODE_FILTERS: { id: ModeFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'softcore', label: 'Softcore' },
  { id: 'hardcore', label: 'Hardcore' },
]

interface BuildsProps {
  version: VersionId
}

export function Builds({ version }: BuildsProps) {
  const [modeFilter, setModeFilter] = useState<ModeFilter>('all')
  const [classFilter, setClassFilter] = useState('all')
  const builds = buildsForVersion(version)
  const classes = Array.from(new Set(builds.map((build) => build.classId)))
  const filtered = builds.filter((build) => {
    const matchesMode = modeFilter === 'all' || build.mode === modeFilter
    const matchesClass = classFilter === 'all' || build.classId === classFilter
    return matchesMode && matchesClass
  })

  return (
    <article className="page builds">
      <header className="page__header">
        <h1 className="page__title">Character Planner</h1>
        <h2 className="builds__subheading">Builds</h2>
        <p className="page__lede">
          Pick a build and follow it level by level. Each page shows where to put your skill and
          stat points, what gear to wear, and where to shop or farm next. Only builds for the
          selected game version are listed here.
        </p>
      </header>

      {builds.length === 0 ? (
        <p className="builds__empty" aria-live="polite">
          No builds are available for {versionLabel(version)} yet.
        </p>
      ) : (
        <>
          <div className="builds__filters">
            <div className="builds__filter-group" role="group" aria-label="Filter by mode">
              <span className="builds__filter-label">Mode</span>
              <div className="builds__chips">
                {MODE_FILTERS.map((entry) => (
                  <button
                    key={entry.id}
                    type="button"
                    className={`build-chip${modeFilter === entry.id ? ' build-chip--active' : ''}`}
                    aria-pressed={modeFilter === entry.id}
                    onClick={() => setModeFilter(entry.id)}
                  >
                    {entry.label}
                  </button>
                ))}
              </div>
            </div>
            {classes.length > 1 && (
              <div className="builds__filter-group" role="group" aria-label="Filter by class">
                <span className="builds__filter-label">Class</span>
                <div className="builds__chips">
                  <button
                    type="button"
                    className={`build-chip${classFilter === 'all' ? ' build-chip--active' : ''}`}
                    aria-pressed={classFilter === 'all'}
                    onClick={() => setClassFilter('all')}
                  >
                    All classes
                  </button>
                  {classes.map((classId) => (
                    <button
                      key={classId}
                      type="button"
                      className={`build-chip${classFilter === classId ? ' build-chip--active' : ''}`}
                      aria-pressed={classFilter === classId}
                      onClick={() => setClassFilter(classId)}
                    >
                      {CLASS_LABELS[classId]}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <p className="builds__count" aria-live="polite">
            Showing {filtered.length} of {builds.length} builds for {versionLabel(version)}.
          </p>

          {filtered.length === 0 ? (
            <p className="builds__empty" aria-live="polite">
              No builds match these filters.
            </p>
          ) : (
            <div className="builds__grid">
              {filtered.map((build) => (
                <article key={build.id} className="build-card">
                  <h3 className="build-card__name">
                    <a
                      className="build-card__name-link"
                      href={`#/${version}/builds/${build.id}`}
                    >
                      {build.name}
                    </a>
                  </h3>
                  <p className="build-card__meta">
                    <span className="build-card__class">{CLASS_LABELS[build.classId]}</span>
                    <ModeBadge mode={build.mode} />
                  </p>
                  <p className="build-card__summary">{build.summary}</p>
                  <ul className="build-card__tags">
                    {build.playstyleTags.map((tag) => (
                      <li key={tag} className="build-card__tag">
                        {tag}
                      </li>
                    ))}
                  </ul>
                  <p className="build-card__more">More details</p>
                </article>
              ))}
            </div>
          )}
        </>
      )}
    </article>
  )
}
