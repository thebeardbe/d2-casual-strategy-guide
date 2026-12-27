import { MERCENARY_LABELS, runewordClassText } from '../data/runes/classes'
import {
  RUNEWORD_PAGE_SOURCES,
  findRunewordById,
  withTrailingPeriod,
} from '../data/runes/runewords'
import type { RunewordStage } from '../data/runes/types'
import type { VersionId } from '../lib/version'
import { RunewordRuneOrder } from './RunewordShared'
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

  const classText = runewordClassText(word, version)
  const untilText = withTrailingPeriod(word.useful.until)

  return (
    <article className="page runeword-detail">
      <a className="runeword-detail__back" href={backHref}>
        Back to the runewords
      </a>

      <header className="page__header">
        <p className="runeword-detail__stage">{STAGE_LABELS[word.stage]}</p>
        <h1 className="page__title">{word.name}</h1>
        <RunewordRuneOrder word={word} />
        <p className="runeword-card__base">
          {word.sockets}-socket {word.base}
        </p>
        <p className="runeword-card__level">Required level {word.level}</p>
      </header>

      <section className="runeword-detail__section">
        <h2 className="runeword-detail__heading">Useful for</h2>
        <p className="runeword-detail__text">{classText}</p>
        {word.mercenaries.length > 0 && (
          <p className="runeword-detail__text">
            On a mercenary:{' '}
            {word.mercenaries.map((mercenaryId) => MERCENARY_LABELS[mercenaryId]).join(', ')}
          </p>
        )}
      </section>

      <section className="runeword-detail__section">
        <h2 className="runeword-detail__heading">How long it stays useful</h2>
        <p className="runeword-detail__text">
          From level {word.level} to about level {word.useful.untilLevel}.
        </p>
        <p className="runeword-detail__text">{untilText}</p>
        <p className="runeword-detail__text">
          {word.useful.replacedBy
            ? `Replaced by: ${word.useful.replacedBy}`
            : 'It stays useful into the endgame.'}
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

      <SourceLinks sources={RUNEWORD_PAGE_SOURCES} />
    </article>
  )
}
