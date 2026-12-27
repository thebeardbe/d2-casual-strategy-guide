import { CLASS_LABELS, MERCENARY_LABELS, classesForRuneword } from '../data/runes/classes'
import {
  RUNEWORD_PAGE_SOURCES,
  findRunewordById,
  runewordsForVersion,
  withTrailingPeriod,
} from '../data/runes/runewords'
import { PD2_WIKI_SOURCE } from '../data/runes/sources'
import type { RunewordStage } from '../data/runes/types'
import { VERSION_LABELS, type VersionId } from '../lib/version'
import { BaseGuide, RunewordLinkedText, RunewordRuneOrder } from './RunewordShared'
import { SourceLinks } from './SourceLinks'

const STAGE_LABELS: Record<RunewordStage, string> = {
  early: 'Early',
  mid: 'Mid',
  endgame: 'Endgame',
}

function worksInLabel(versions: VersionId[]): string {
  const parts: string[] = []
  for (const version of versions) {
    for (const label of VERSION_LABELS[version].split(' · ')) {
      if (!parts.includes(label)) parts.push(label)
    }
  }
  return parts.join(' · ')
}

interface RunewordDetailProps {
  version: VersionId
  runewordId: string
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
          This runeword is not available in {VERSION_LABELS[version]}. Works in:{' '}
          {word.versions.map((versionId) => VERSION_LABELS[versionId]).join(', ')}.
        </p>
      )}

      <header className="page__header">
        <p className="runeword-detail__stage">{STAGE_LABELS[word.stage]}</p>
        <h1 className="page__title">{word.name}</h1>
        <RunewordRuneOrder word={word} version={version} />
        <p className="runeword-card__level">Required level {word.level}</p>
        <p className="runeword-detail__works-in">Works in: {worksInLabel(word.versions)}</p>
      </header>

      {version === 'pd2' && word.pd2Note && (
        <section className="pd2-note" aria-labelledby="pd2-note-heading">
          <h2 id="pd2-note-heading" className="pd2-note__title">
            Project Diablo II
          </h2>
          <p className="pd2-note__text">{word.pd2Note}</p>
          <p className="pd2-note__source">
            Source:{' '}
            <a href={PD2_WIKI_SOURCE.url} target="_blank" rel="noreferrer">
              {PD2_WIKI_SOURCE.label}
            </a>
            .
          </p>
        </section>
      )}

      <section className="runeword-detail__section">
        <h2 className="runeword-detail__heading">Base</h2>
        <p className="runeword-detail__text">
          {word.sockets}-socket {word.base}
        </p>
        <p className="runeword-detail__text">{word.baseDetail}</p>
        {word.baseFind && (
          <p className="runeword-detail__find">
            <span className="runeword-detail__find-label">Where to find it:</span>{' '}
            {word.baseFind}
          </p>
        )}
      </section>

      <BaseGuide />

      <section className="runeword-detail__section">
        <h2 className="runeword-detail__heading">Useful for</h2>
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
      </section>

      <section className="runeword-detail__section">
        <h2 className="runeword-detail__heading">How long it stays useful</h2>
        <p className="runeword-detail__text">
          Use: from level {word.level} to about level {word.useful.untilLevel}.
        </p>
        <p className="runeword-detail__text">
          <RunewordLinkedText text={untilText} words={versionRunewords} version={version} />
        </p>
        <p className="runeword-detail__text">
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
            'It stays useful into the endgame.'
          )}
        </p>
      </section>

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

      <section className="runeword-detail__section">
        <h2 className="runeword-detail__heading">Stats</h2>
        <ul className="runeword-card__stats">
          {word.stats.map((stat) => (
            <li key={stat}>{stat}</li>
          ))}
        </ul>
      </section>

      <section className="runeword-detail__section">
        <h2 className="runeword-detail__heading">Why use it</h2>
        <p className="runeword-card__why">{word.why}</p>
      </section>

      <p className="runeword-detail__placeholder">
        Builds that use this runeword: links coming in a later update.
      </p>

      <SourceLinks sources={sources} />
    </article>
  )
}
