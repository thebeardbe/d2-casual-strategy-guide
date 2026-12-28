import { useEffect, useRef } from 'react'
import { findRuneById, formatUpgradeRecipe, runes } from '../data/runes/runes'
import { runewordsUsingRune } from '../data/runes/runewords'
import {
  GAME_DATA_SOURCE,
  MAXROLL_RUNES_SOURCE,
  RUNE_PAGE_SOURCES,
  RUNE_UPGRADE_ADVICE_SOURCE,
} from '../data/runes/sources'
import type { RuneBracket } from '../data/runes/types'
import { versionLabel, type VersionId } from '../lib/version'
import { SourceLinks } from './SourceLinks'

const BRACKET_LABELS: Record<RuneBracket, string> = {
  low: 'Low',
  mid: 'Mid',
  high: 'High',
}

interface RunesProps {
  version: VersionId
  focusedRuneId?: string
}

export function Runes({ version, focusedRuneId }: RunesProps) {
  const focusedRune = focusedRuneId ? findRuneById(focusedRuneId) : undefined
  const focusedRowRef = useRef<HTMLTableRowElement | null>(null)
  const wastefulUpgrades = runes.flatMap((rune) =>
    rune.wastefulUpgrade ? [rune.wastefulUpgrade] : [],
  )

  useEffect(() => {
    const row = focusedRowRef.current
    if (!focusedRune || !row) return
    const scroll = () => {
      if (typeof row.scrollIntoView === 'function') {
        row.scrollIntoView({ block: 'center' })
      }
    }
    scroll()
    const frame =
      typeof window.requestAnimationFrame === 'function' ? window.requestAnimationFrame(scroll) : 0
    return () => {
      if (frame && typeof window.cancelAnimationFrame === 'function') {
        window.cancelAnimationFrame(frame)
      }
    }
  }, [focusedRune])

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

      <p className="rune-legend">
        Bold runes are used by the runewords in this guide for the active version{' '}
        ({versionLabel(version)}). Plain runes are not used by those runewords, so cubing them up
        is usually the better move.
      </p>

      {focusedRune && (
        <div className="rune-focus" aria-live="polite">
          <p className="rune-focus__note">Showing {focusedRune.name}</p>
          <a className="rune-focus__all" href={`#/${version}/runes`}>
            Show all runes
          </a>
        </div>
      )}

      <div className="rune-table-wrap">
        <table className="rune-table">
          <thead>
            <tr>
              <th scope="col">#</th>
              <th scope="col">Rune</th>
              <th scope="col">Level</th>
              <th scope="col">Weapon</th>
              <th scope="col">Armor / Shield</th>
              <th scope="col">Farm from</th>
              <th scope="col">Used in</th>
            </tr>
          </thead>
          <tbody>
            {runes.map((rune) => {
              const usedBy = runewordsUsingRune(rune.name, version)
              const focused = focusedRune?.id === rune.id
              const recipe = formatUpgradeRecipe(rune)
              return (
                <tr
                  key={rune.id}
                  className={focused ? 'rune-row rune-row--focused' : 'rune-row'}
                  ref={focused ? focusedRowRef : undefined}
                >
                  <td data-label="Order">{rune.order}</td>
                  <td data-label="Rune" className="rune-table__rune">
                    <div className="rune-table__rune-line">
                      <span
                        className={`rune-badge${usedBy.length > 0 ? ' rune-badge--used' : ''}`}
                      >
                        {rune.name}
                      </span>
                      <span className="rune-bracket">{BRACKET_LABELS[rune.bracket]}</span>
                    </div>
                    {recipe && <span className="rune-table__recipe">{recipe}</span>}
                  </td>
                  <td data-label="Level">
                    {rune.levelRequirement === null
                      ? 'no level requirement'
                      : `Level ${rune.levelRequirement}`}
                  </td>
                  <td data-label="Weapon">
                    <ul className="rune-table__effects">
                      {rune.weapon.map((effect) => (
                        <li key={effect}>{effect}</li>
                      ))}
                    </ul>
                  </td>
                  <td data-label="Armor / Shield">
                    <ul className="rune-table__effects">
                      {rune.armor.map((effect) => (
                        <li key={effect}>{effect}</li>
                      ))}
                    </ul>
                  </td>
                  <td data-label="Farm from" className="rune-table__find">
                    <span className="rune-table__line rune-table__starts">
                      Found from: {rune.find.startsAt}
                    </span>
                    <span className="rune-table__line rune-table__best">
                      Best farm: {rune.find.source}
                    </span>
                  </td>
                  <td data-label="Used in" className="rune-table__used">
                    {usedBy.length === 0 ? (
                      <span>Not used by the runewords in this guide for this version</span>
                    ) : (
                      <ul className="rune-table__used-list">
                        {usedBy.map((word) => (
                          <li key={word.id}>
                            <a href={`#/${version}/runewords/${word.id}`}>{word.name}</a>
                          </li>
                        ))}
                      </ul>
                    )}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      <footer className="rune-footnotes">
        <section className="rune-footnote">
          <h2 className="rune-footnote__title">Do not upgrade these if you want to trade online</h2>
          <p className="rune-footnote__text">
            In trade these runes are worth more than the rune they cube into: 2 Ist are worth more
            than 1 Gul, 2 Lo more than 1 Sur, 2 Ber more than 1 Jah and 2 Jah more than 1 Cham.
            Cubing them loses value.
          </p>
          <ul className="rune-footnote__list">
            {wastefulUpgrades.map((upgrade) => (
              <li key={upgrade}>{upgrade}</li>
            ))}
          </ul>
          <p className="rune-footnote__source">
            Community advice from{' '}
            <a href={RUNE_UPGRADE_ADVICE_SOURCE.url} target="_blank" rel="noreferrer">
              diablo2.io
            </a>
            .
          </p>
        </section>

        <section className="rune-footnote">
          <h2 className="rune-footnote__title">Where runes come from</h2>
          <ul className="rune-footnote__list">
            <li>
              Normal monsters start dropping runes in Act I Normal and each act opens more: Normal
              tops out at Dol, Nightmare at Ist and Hell goes up to Zod.
            </li>
            <li>
              The Countess in Act I is the reliable early farm by difficulty:
              <ul className="rune-footnote__list">
                <li>Normal: El to Ral.</li>
                <li>Nightmare: regular drops El to Ko, and her special drop goes up to Io.</li>
                <li>Hell: regular drops El to Lo, and her special drop goes up to Ist.</li>
              </ul>
              Low runes can technically drop in Hell, but the chance is far worse, so farm the
              difficulty where the rune is at the top of her table.
            </li>
            <li>
              The Hellforge quest drops El to Amn on Normal, Sol to Um on Nightmare and Hel to Gul
              on Hell.
            </li>
            <li>
              High runes from Sur up come from high-level Hell areas at high player count: Lower
              Kurast chests go to Ber, Travincal to Cham, and Arcane Sanctuary and Chaos Sanctuary
              ghosts to Zod.
            </li>
            <li>
              Quests hand out fixed runes (e.g. Tal, Ort and Ral from the Act V quest in Normal).
            </li>
          </ul>
          <p className="rune-footnote__source">
            Sources:{' '}
            <a href={MAXROLL_RUNES_SOURCE.url} target="_blank" rel="noreferrer">
              {MAXROLL_RUNES_SOURCE.label}
            </a>{' '}
            and{' '}
            <a href={GAME_DATA_SOURCE.url} target="_blank" rel="noreferrer">
              {GAME_DATA_SOURCE.label}
            </a>
            .
          </p>
        </section>
      </footer>

      <SourceLinks sources={RUNE_PAGE_SOURCES} />
    </article>
  )
}
