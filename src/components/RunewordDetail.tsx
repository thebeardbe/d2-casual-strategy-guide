import { CLASS_LABELS, MERCENARY_LABELS, classesForRuneword } from '../data/runes/classes'
import {
  RUNEWORD_PAGE_SOURCES,
  findRunewordById,
  runewordsForVersion,
  runewordStatsFor,
  withTrailingPeriod,
} from '../data/runes/runewords'
import {
  SOCKET_GUIDE_SOURCES,
  areaLinkLabel,
  cubeGuidesFor,
  itemGuidesFor,
  itemKindsFor,
} from '../data/runes/socketGuide'
import type { CubeGuideLine, ItemGuide } from '../data/runes/socketGuide'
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

function baseWithArticle(base: string): string {
  if (!base.includes(' or ')) return base
  return base
    .split(' or ')
    .map((part) => {
      const trimmed = part.trim()
      if (trimmed === 'body armor' || trimmed.endsWith('s')) return trimmed
      return `a ${trimmed}`
    })
    .join(' or ')
}

function cubeHeading(word: { id: string; base: string; itemKinds?: string[] }): string {
  const kinds = word.itemKinds ?? itemKindsFor(word.id, word.base)
  if (kinds.length === 1) return `white normal ${kinds[0]}, not Superior`
  return 'white normal base, not Superior'
}

function GuideList({ guides, version }: { guides: ItemGuide[]; version: VersionId }) {
  return (
    <ul className="runeword-detail__list">
      {guides.map((guide) => (
        <li key={guide.name}>
          <strong>{guide.name}</strong>
          <ul className="runeword-detail__list runeword-detail__list--nested">
            {guide.larzuk && (
              <li>
                <strong>Larzuk:</strong> {guide.larzuk}
              </li>
            )}
            {guide.find && (
              <li>
                <strong>Find:</strong> {guide.find}
                {guide.findAreas?.map((area) => (
                  <span key={`${area.difficulty}-${area.min}-${area.max}`}>
                    {' '}
                    <a href={`#/${version}/areas/${area.difficulty}/${area.min}-${area.max}`}>
                      {areaLinkLabel(area)}
                    </a>
                  </span>
                ))}
              </li>
            )}
            <li>
              <strong>Buy:</strong> {guide.buy}
            </li>
          </ul>
        </li>
      ))}
    </ul>
  )
}

function CubeList({ lines }: { lines: CubeGuideLine[] }) {
  return (
    <ul className="runeword-detail__list">
      {lines.map((line) =>
        lines.length === 1 && line.notes.length === 1 ? (
          <li key={line.recipe}>
            {line.recipe} → {line.notes[0]}
          </li>
        ) : (
          <li key={line.recipe}>
            {line.recipe}
            <ul className="runeword-detail__list runeword-detail__list--nested">
              {line.notes.map((note) => (
                <li key={note}>{note}</li>
              ))}
            </ul>
          </li>
        ),
      )}
    </ul>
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
  const statsView = runewordStatsFor(word, version)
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
        {statsView.byItem ? (
          <table className="runeword-stats-table">
            <thead>
              <tr>
                {statsView.byItem.map((entry) => (
                  <th scope="col" key={entry.item}>
                    {entry.item}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr>
                {statsView.byItem.map((entry) => (
                  <td key={entry.item}>
                    <ul className="runeword-card__stats">
                      {entry.stats.map((stat) => (
                        <li key={stat}>{stat}</li>
                      ))}
                    </ul>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        ) : (
          <ul className="runeword-card__stats">
            {statsView.stats.map((stat) => (
              <li key={stat}>{stat}</li>
            ))}
          </ul>
        )}
      </section>

      <details className="runeword-detail__details">
        <summary className="runeword-detail__summary">
          Base: {word.sockets}-socket {word.base}
        </summary>
        <div className="runeword-detail__details-body">
          <p className="runeword-detail__base-short">
            What you need: {word.sockets} sockets in {baseWithArticle(word.base)}.
          </p>
          {word.baseNote && <p className="runeword-detail__text">{word.baseNote}</p>}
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
          <h3 className="runeword-detail__subheading">Where to get it</h3>
          <p className="runeword-detail__text">
            Item level is the area level where the item dropped.
          </p>
          <GuideList guides={itemGuidesFor(word)} version={version} />
          <h3 className="runeword-detail__subheading">
            Cube instead ({cubeHeading(word)}):
          </h3>
          <CubeList lines={cubeGuidesFor(word)} />
          <p className="runeword-detail__base-short">
            Base: white normal or superior only, exactly {word.sockets} sockets.
          </p>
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
        </div>
      </details>

      <p className="runeword-detail__placeholder">
        Builds that use this runeword: links coming in a later update.
      </p>

      <SourceLinks sources={sources} />
    </article>
  )
}
