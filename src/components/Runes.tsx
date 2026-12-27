import { Fragment } from 'react'
import { formatUpgradeRecipe, runes } from '../data/runes/runes'
import { runewordsUsingRune } from '../data/runes/runewords'
import {
  MAXROLL_RUNES_SOURCE,
  RUNE_PAGE_SOURCES,
  RUNE_UPGRADE_ADVICE_SOURCE,
} from '../data/runes/sources'
import type { RuneBracket } from '../data/runes/types'
import type { VersionId } from '../lib/version'
import { SourceLinks } from './SourceLinks'

const BRACKET_LABELS: Record<RuneBracket, string> = {
  low: 'Low',
  mid: 'Mid',
  high: 'High',
}

interface RunesProps {
  version: VersionId
}

export function Runes({ version }: RunesProps) {
  const wastefulUpgrades = runes.flatMap((rune) =>
    rune.wastefulUpgrade ? [rune.wastefulUpgrade] : [],
  )
  return (
    <article className="page">
      <header className="page__header">
        <h1 className="page__title">Runes</h1>
        <p className="page__lede">
          The 33 runes in order, what each one does in a weapon and in armor or a shield, and how to
          upgrade it in the Horadric Cube. The cube recipes need the Horadric Cube, which you get in
          Act II.
        </p>
      </header>

      <section className="note-box">
        <h2 className="note-box__title">Do not upgrade these</h2>
        <p className="note-box__text">
          Upgrading these wastes value: {wastefulUpgrades.join(', ')}.
        </p>
        <p className="note-box__source">
          Community advice from{' '}
          <a href={RUNE_UPGRADE_ADVICE_SOURCE.url} target="_blank" rel="noreferrer">
            diablo2.io
          </a>
          .
        </p>
      </section>

      <section className="note-box">
        <h2 className="note-box__title">Where runes come from</h2>
        <p className="note-box__text">
          The Countess: Normal El to Ral; Nightmare regular El to Ko, special drop up to Io; Hell
          regular El to Lo, special drop up to Ist. The Hellforge quest drops Normal El to Amn,
          Nightmare Sol to Um and Hell Hel to Gul. Sur and above come from high-level Hell areas at
          high player count.
        </p>
        <p className="note-box__source">
          Source:{' '}
          <a href={MAXROLL_RUNES_SOURCE.url} target="_blank" rel="noreferrer">
            {MAXROLL_RUNES_SOURCE.label}
          </a>
          .
        </p>
      </section>

      <p className="rune-legend">
        Bold runes are used by the runewords on this site (keep them). Plain runes are not used in
        these runewords yet, so cubing them up is usually the better move.
      </p>

      <div className="rune-table-wrap">
        <table className="rune-table">
          <thead>
            <tr>
              <th scope="col">#</th>
              <th scope="col">Rune</th>
              <th scope="col">Bracket</th>
              <th scope="col">Level</th>
              <th scope="col">Weapon</th>
              <th scope="col">Armor / Shield</th>
              <th scope="col">Find from</th>
              <th scope="col">Used in</th>
              <th scope="col">Upgrade</th>
            </tr>
          </thead>
          <tbody>
            {runes.map((rune) => {
              const usedBy = runewordsUsingRune(rune.name)
              return (
                <tr key={rune.id}>
                  <td data-label="Order">{rune.order}</td>
                  <td data-label="Rune">
                    <span
                      className={`rune-badge${usedBy.length > 0 ? ' rune-badge--used' : ''}`}
                    >
                      {rune.name}
                    </span>
                  </td>
                  <td data-label="Bracket">
                    <span className="rune-bracket">{BRACKET_LABELS[rune.bracket]}</span>
                  </td>
                  <td data-label="Level">
                    {rune.levelRequirement === null
                      ? 'no level requirement'
                      : `Level ${rune.levelRequirement}`}
                  </td>
                  <td data-label="Weapon">{rune.weapon}</td>
                  <td data-label="Armor / Shield">{rune.armor}</td>
                  <td data-label="Find from" className="rune-table__find">
                    <strong>{rune.find.difficulty}</strong> {rune.find.source}. {rune.find.detail}
                  </td>
                  <td data-label="Used in" className="rune-table__used">
                    {usedBy.length === 0 ? (
                      'Not used by the runewords in this guide'
                    ) : (
                      <>
                        {usedBy.map((word, index) => (
                          <Fragment key={word.id}>
                            {index > 0 && ', '}
                            <a href={`#/${version}/runewords/${word.id}`}>{word.name}</a>
                          </Fragment>
                        ))}
                      </>
                    )}
                  </td>
                  <td data-label="Upgrade" className="rune-table__recipe">
                    {formatUpgradeRecipe(rune)}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      <SourceLinks sources={RUNE_PAGE_SOURCES} />
    </article>
  )
}
