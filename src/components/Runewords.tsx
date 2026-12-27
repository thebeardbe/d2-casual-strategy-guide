import { Fragment } from 'react'
import { RUNEWORD_PAGE_SOURCES, RUNEWORD_STAGES } from '../data/runes/runewords'
import { SourceLinks } from './SourceLinks'

export function Runewords() {
  return (
    <article className="page">
      <header className="page__header">
        <h1 className="page__title">Runewords</h1>
        <p className="page__lede">
          The runewords most builds actually make. Socket the runes in the order shown, in the right
          base with the exact number of sockets. Use white or grey bases only: Magic, Rare, Set and
          Unique bases cannot hold runewords.
        </p>
        <p className="page__lede">
          This is a curated selection, not every runeword.
        </p>
      </header>

      {RUNEWORD_STAGES.map((stage) => (
        <section key={stage.id} className="runeword-stage" aria-labelledby={`stage-${stage.id}`}>
          <h2 id={`stage-${stage.id}`} className="runeword-stage__title">
            {stage.label}
          </h2>
          <div className="runeword-grid">
            {stage.runewords.map((word) => (
              <article key={word.id} className="runeword-card">
                <h3 className="runeword-card__name">{word.name}</h3>
                <p className="runeword-card__runes" aria-label={`Runes: ${word.runes.join(' → ')}`}>
                  {word.runes.map((rune, index) => (
                    <Fragment key={`${word.id}-${rune}-${index}`}>
                      {index > 0 && <span className="runeword-card__arrow"> → </span>}
                      <span className="rune-badge">{rune}</span>
                    </Fragment>
                  ))}
                </p>
                <p className="runeword-card__base">
                  {word.sockets}-socket {word.base}
                </p>
                <p className="runeword-card__level">Required level {word.level}</p>
                <ul className="runeword-card__stats">
                  {word.stats.map((stat) => (
                    <li key={stat}>{stat}</li>
                  ))}
                </ul>
                <p className="runeword-card__why">{word.why}</p>
              </article>
            ))}
          </div>
        </section>
      ))}

      <SourceLinks sources={RUNEWORD_PAGE_SOURCES} />
    </article>
  )
}
