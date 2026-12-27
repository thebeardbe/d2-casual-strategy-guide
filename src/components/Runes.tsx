import { formatUpgradeRecipe, runes } from '../data/runes/runes'
import { RUNE_PAGE_SOURCES, RUNE_UPGRADE_ADVICE_SOURCE } from '../data/runes/sources'
import { SourceLinks } from './SourceLinks'

export function Runes() {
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

      <div className="rune-table-wrap">
        <table className="rune-table">
          <thead>
            <tr>
              <th scope="col">#</th>
              <th scope="col">Rune</th>
              <th scope="col">Level</th>
              <th scope="col">Weapon</th>
              <th scope="col">Armor / Shield</th>
              <th scope="col">Upgrade</th>
            </tr>
          </thead>
          <tbody>
            {runes.map((rune) => (
              <tr key={rune.id}>
                <td data-label="Order">{rune.order}</td>
                <td data-label="Rune">
                  <span className="rune-badge">{rune.name}</span>
                </td>
                <td data-label="Level">
                  {rune.levelRequirement === null
                    ? 'no level requirement'
                    : `Level ${rune.levelRequirement}`}
                </td>
                <td data-label="Weapon">{rune.weapon}</td>
                <td data-label="Armor / Shield">{rune.armor}</td>
                <td data-label="Upgrade" className="rune-table__recipe">
                  {formatUpgradeRecipe(rune)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <SourceLinks sources={RUNE_PAGE_SOURCES} />
    </article>
  )
}
