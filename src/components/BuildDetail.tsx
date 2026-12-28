import { useEffect } from 'react'
import { findBuildById, resolveBuildEndgame, resolveBuildLevel } from '../data/builds'
import { CLASS_LABELS } from '../data/runes/classes'
import type { Route } from '../lib/route'
import { versionLabel, type VersionId } from '../lib/version'
import { BuildEndgame } from './BuildEndgame'
import { BuildLevel } from './BuildLevel'
import { ModeBadge } from './BuildShared'

interface BuildDetailProps {
  version: VersionId
  buildId: string
  level: number | 'endgame' | undefined
  onNavigate: (route: Route) => void
}

function isFormElement(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false
  const tag = target.tagName
  return (
    tag === 'INPUT' ||
    tag === 'SELECT' ||
    tag === 'TEXTAREA' ||
    tag === 'BUTTON' ||
    target.isContentEditable
  )
}

export function BuildDetail({ version, buildId, level, onNavigate }: BuildDetailProps) {
  const build = findBuildById(buildId)
  const available = build && build.versions.includes(version) ? build : undefined
  const currentLevel: number | 'endgame' = available
    ? level === 'endgame'
      ? 'endgame'
      : typeof level === 'number' &&
          Number.isInteger(level) &&
          level >= 1 &&
          level <= available.lastLevel
        ? level
        : 1
    : 1

  useEffect(() => {
    if (!available) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
      if (isFormElement(event.target) || isFormElement(document.activeElement)) return
      if (event.key === 'ArrowLeft') {
        const previous =
          currentLevel === 'endgame'
            ? available.lastLevel
            : currentLevel > 1
              ? currentLevel - 1
              : undefined
        if (previous === undefined) return
        onNavigate({
          kind: 'build',
          version,
          buildId: available.id,
          level: previous,
        })
        return
      }
      if (currentLevel === 'endgame') return
      const next = currentLevel === available.lastLevel ? 'endgame' : currentLevel + 1
      onNavigate({ kind: 'build', version, buildId: available.id, level: next })
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [available, currentLevel, onNavigate, version])

  const backHref = `#/${version}/builds`

  if (!available) {
    return (
      <article className="page build-detail">
        <a
          className="build-detail__back"
          href={backHref}
          onClick={(event) => {
            event.preventDefault()
            onNavigate({ kind: 'builds', version })
          }}
        >
          Back to builds
        </a>
        <p className="page__lede">
          {build
            ? `This build is not available in ${versionLabel(version)}.`
            : 'That build is not in this guide.'}
        </p>
      </article>
    )
  }

  const backLink = (
    <a
      className="build-detail__back"
      href={backHref}
      onClick={(event) => {
        event.preventDefault()
        onNavigate({ kind: 'builds', version })
      }}
    >
      Back to builds
    </a>
  )

  const goTo = (target: number | 'endgame') =>
    onNavigate({ kind: 'build', version, buildId: available.id, level: target })

  const prevLevel =
    currentLevel === 'endgame'
      ? available.lastLevel
      : currentLevel > 1
        ? currentLevel - 1
        : undefined
  const nextLevel =
    currentLevel === 'endgame'
      ? undefined
      : currentLevel === available.lastLevel
        ? 'endgame'
        : currentLevel + 1
  const levels = Array.from({ length: available.lastLevel }, (_, index) => index + 1)
  const selectValue = currentLevel === 'endgame' ? 'endgame' : String(currentLevel)

  const prevButton = (
    <button
      type="button"
      className="build-nav__button"
      aria-label="Previous level"
      disabled={prevLevel === undefined}
      onClick={() => prevLevel !== undefined && goTo(prevLevel)}
    >
      <span aria-hidden="true">←</span> Previous
    </button>
  )

  const nextButton = (
    <button
      type="button"
      className="build-nav__button"
      aria-label="Next level"
      disabled={nextLevel === undefined}
      onClick={() => nextLevel !== undefined && goTo(nextLevel)}
    >
      Next <span aria-hidden="true">→</span>
    </button>
  )

  const page =
    currentLevel === 'endgame'
      ? resolveBuildEndgame(available)
      : resolveBuildLevel(available, currentLevel)

  return (
    <article className="page build-detail">
      {backLink}

      <header className="page__header build-detail__header">
        <h1 className="page__title">{available.name}</h1>
        <p className="build-detail__meta">
          <span className="build-detail__class">{CLASS_LABELS[available.classId]}</span>
          <ModeBadge mode={available.mode} />
          <span className="build-detail__version">{versionLabel(version)}</span>
        </p>
        <p className="page__lede">{available.summary}</p>
        <ul className="build-detail__tags">
          {available.playstyleTags.map((tag) => (
            <li key={tag} className="build-card__tag">
              {tag}
            </li>
          ))}
        </ul>
      </header>

      {currentLevel === 'endgame' && (
        <p className="build-detail__status" role="status" aria-live="polite">
          Endgame · Level {available.lastLevel}+
        </p>
      )}

      <nav className="build-nav build-nav--top" aria-label="Level navigation">
        {prevButton}
        <div className="build-nav__picker">
          <label htmlFor="build-level-picker">Level</label>
          <select
            id="build-level-picker"
            value={selectValue}
            onChange={(event) => {
              const value = event.target.value
              if (value === 'endgame') {
                goTo('endgame')
                return
              }
              const next = Number(value)
              if (Number.isInteger(next) && next >= 1 && next <= available.lastLevel) {
                goTo(next)
              }
            }}
          >
            {levels.map((levelNumber) => (
              <option key={levelNumber} value={String(levelNumber)}>
                Level {levelNumber}
              </option>
            ))}
            <option value="endgame">Endgame</option>
          </select>
        </div>
        {nextButton}
      </nav>

      {currentLevel === 'endgame' ? (
        <BuildEndgame version={version} page={page as ReturnType<typeof resolveBuildEndgame>} />
      ) : (
        <BuildLevel
          version={version}
          page={page as ReturnType<typeof resolveBuildLevel>}
          lastLevel={available.lastLevel}
        />
      )}

      <nav className="build-nav build-nav--bottom" aria-label="Level navigation">
        {prevButton}
        {nextButton}
      </nav>
    </article>
  )
}
