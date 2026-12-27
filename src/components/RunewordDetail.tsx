import { CLASS_LABELS, MERCENARY_LABELS, classesForRuneword } from '../data/runes/classes'
import {
  RUNEWORD_PAGE_SOURCES,
  findRunewordById,
  runewordsForVersion,
  withTrailingPeriod,
} from '../data/runes/runewords'
import {
  SOCKET_CUBE_RECIPES,
  SOCKET_GUIDE_SOURCES,
  SOCKET_RULES,
  socketExamplesFor,
} from '../data/runes/socketGuide'
import type { RunewordStage } from '../data/runes/types'
import { VERSION_LABELS, type VersionId } from '../lib/version'
import { RunewordLinkedText, RunewordRuneOrder } from './RunewordShared'
import { SourceLinks } from './SourceLinks'

const STAGE_LABELS: Record<RunewordStage, string> = {
  early: 'Early',
  mid: 'Mid',
  endgame: 'Endgame',
}

interface RunewordDetailProps {
  version: VersionId
  runewordId: string
}

function SocketingGuide({
  word,
  version,
}: {
  word: NonNullable<ReturnType<typeof findRunewordById>>
  version: VersionId
}) {
  const examples = socketExamplesFor(word).filter(
    (example) => example.text !== SOCKET_RULES.larzuk,
  )
  return (
    <>
      <h3 className="runeword-detail__subheading">Socketing it</h3>
      <p className="runeword-detail__text">{SOCKET_RULES.larzuk}</p>
      <p className="runeword-detail__text">{SOCKET_RULES.itemLevel}</p>
      {examples.length > 0 && (
        <ul className="runeword-detail__list">
          {examples.map((example) => (
            <li key={example.text}>
              {example.text}
              {example.areas && (
                <>
                  {' '}
                  <a
                    href={`#/${version}/areas/${example.areas.difficulty}/${example.areas.min}-${example.areas.max}`}
                  >
                    Show {example.areas.difficulty.charAt(0).toUpperCase()}
                    {example.areas.difficulty.slice(1)} areas level {example.areas.min}–
                    {example.areas.max}
                  </a>
                </>
              )}
            </li>
          ))}
        </ul>
      )}
      <p className="runeword-detail__text">
        <strong>Horadric Cube socket recipes:</strong>
      </p>
      <ul className="runeword-detail__list">
        {SOCKET_CUBE_RECIPES.map((recipe) => (
          <li key={recipe}>{recipe}</li>
        ))}
      </ul>
      <p className="runeword-detail__text">{SOCKET_RULES.cubeNote}</p>
      <p className="runeword-detail__text">{SOCKET_RULES.onlyWhiteOrGrey}</p>
      <p className="runeword-detail__source">
        Sources:{' '}
        {SOCKET_GUIDE_SOURCES.map((source, index) => (
          <span key={source.url}>
            {index > 0 && (index === SOCKET_GUIDE_SOURCES.length - 1 ? ' and ' : ', ')}
            <a href={source.url} target="_blank" rel="noreferrer">
              {source.label}
            </a>
          </span>
        ))}
        .
      </p>
    </>
  )
}

export function RunewordDetail({ version, runewordId }: RunewordDetailProps) {
  const word = findRunewordById(runewordId)
  const backHref = `#/${version}/runewords`

  if (!word) {
    return (
      <article className="page">
        <a className="runeword-detail__back" href={backHref}>
          Back to the runewords
        </a>
        <p className="page__lede">That runeword is not in this guide.</p>
      </article>
    )
  }

  const classes = classesForRuneword(word, version)
  const stats = version === 'pd2' ? (word.pd2Stats ?? word.stats) : word.stats
  const untilText = withTrailingPeriod(word.useful.until)
  const versionRunewords = runewordsForVersion(version)
  const sources = [...word.sources]
  for (const source of RUNEWORD_PAGE_SOURCES) {
    if (!sources.some((entry) => entry.url === source.url)) sources.push(source)
  }

  return (
    <article className="page runeword-detail">
      <a className="runeword-detail__back" href={backHref}>
        Back to the runewords
      </a>

      {!word.versions.includes(version) && (
        <p className="runeword-detail__notice" role="note">
          This runeword is not available in {VERSION_LABELS[version]}. Available in:{' '}
          {word.versions.map((versionId) => VERSION_LABELS[versionId]).join(', ')}.
        </p>
      )}

      <header className="page__header">
        <h1 className="page__title">{word.name}</h1>
        <p className="runeword-detail__meta">
          <span className="runeword-detail__stage">{STAGE_LABELS[word.stage]}</span>
          <span className="runeword-card__level">Required level {word.level}</span>
        </p>
      </header>

      <div className="runeword-detail__runes">
        <RunewordRuneOrder word={word} version={version} />
      </div>

      <section className="runeword-detail__section">
        <h2 className="runeword-detail__heading">Why use it</h2>
        <p className="runeword-detail__lede">{word.why}</p>
      </section>

      <details className="runeword-detail__details">
        <summary className="runeword-detail__summary">
          Useful for: level {word.level}–{word.useful.untilLevel}, {word.useful.untilLabel}
        </summary>
        <div className="runeword-detail__details-body">
          <p className="runeword-detail__text">
            Use from level {word.level} to about level {word.useful.untilLevel}.{' '}
            <RunewordLinkedText text={untilText} words={versionRunewords} version={version} />
          </p>
          {word.useful.replacedBy ? (
            <p className="runeword-detail__text">
              Replaced by:{' '}
              <RunewordLinkedText
                text={word.useful.replacedBy}
                words={versionRunewords}
                version={version}
              />
            </p>
          ) : (
            <p className="runeword-detail__text">Stays useful into the endgame.</p>
          )}
          <h3 className="runeword-detail__subheading">Useful for</h3>
          {classes.length > 0 ? (
            <ul className="runeword-detail__list">
              {classes.map((classId) => (
                <li key={classId}>{CLASS_LABELS[classId]}</li>
              ))}
            </ul>
          ) : (
            <p className="runeword-detail__text">Mercenary item</p>
          )}
          {word.mercenaries.length > 0 && (
            <>
              <h3 className="runeword-detail__subheading">On a mercenary</h3>
              <ul className="runeword-detail__list">
                {word.mercenaries.map((mercenaryId) => (
                  <li key={mercenaryId}>{MERCENARY_LABELS[mercenaryId]}</li>
                ))}
              </ul>
            </>
          )}
        </div>
      </details>

      <section className="runeword-detail__section">
        <h2 className="runeword-detail__heading">Stats</h2>
        <ul className="runeword-card__stats">
          {stats.map((stat) => (
            <li key={stat}>{stat}</li>
          ))}
        </ul>
      </section>

      <details className="runeword-detail__details">
        <summary className="runeword-detail__summary">
          Base: {word.sockets}-socket {word.base}
        </summary>
        <div className="runeword-detail__details-body">
          <p className="runeword-detail__base-short">
            {word.sockets}-socket {word.base}
          </p>
          <ul className="runeword-detail__list">
            {word.baseExamples.map((example) => (
              <li key={example}>{example}</li>
            ))}
          </ul>
          {word.baseNote && <p className="runeword-detail__text">{word.baseNote}</p>}
          {word.baseFind && (
            <p className="runeword-detail__find">
              <span className="runeword-detail__find-label">Where to get it:</span> {word.baseFind}
            </p>
          )}
          {word.vendor && (
            <section className="note-box runeword-vendor">
              <dl className="runeword-vendor__list">
                <div className="runeword-vendor__row">
                  <dt>Where to buy</dt>
                  <dd>
                    {word.vendor.npc}, {word.vendor.where}
                  </dd>
                </div>
                <div className="runeword-vendor__row">
                  <dt>What to buy</dt>
                  <dd>{word.vendor.what}</dd>
                </div>
                <div className="runeword-vendor__row">
                  <dt>Difficulty</dt>
                  <dd>{word.vendor.difficulty}</dd>
                </div>
              </dl>
            </section>
          )}
          <SocketingGuide word={word} version={version} />
        </div>
      </details>

      <p className="runeword-detail__placeholder">
        Builds that use this runeword: links coming in a later update.
      </p>

      <SourceLinks sources={sources} />
    </article>
  )
}
