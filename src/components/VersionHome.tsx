import { useState } from 'react'
import type { VersionId } from '../lib/version'

interface VersionHomeProps {
  onChoose: (version: VersionId) => void
}

export function VersionHome({ onChoose }: VersionHomeProps) {
  const [includeRotw, setIncludeRotw] = useState(true)

  return (
    <section className="home">
      <header className="home__header">
        <h1 className="home__title">Diablo II Casual Player Strategy Guide</h1>
        <p className="home__intro">
          Pick the game you are playing. This guide keeps that choice in your links and in this
          browser.
        </p>
      </header>

      <div className="home__cards">
        <article className="version-card">
          <button type="button" className="version-card__button" onClick={() => onChoose('lod')}>
            <span className="version-card__name">LoD</span>
            <span className="version-card__description">
              The classic Lord of Destruction. Old-school Diablo II with the original maps, runes and
              runewords.
            </span>
          </button>
        </article>

        <article className="version-card">
          <button
            type="button"
            className="version-card__button"
            onClick={() => onChoose(includeRotw ? 'd2r-rotw' : 'd2r')}
          >
            <span className="version-card__name">D2R</span>
            <span className="version-card__description">
              Resurrected, the modern remaster. Same world to explore with updated graphics and the
              classic rune and runeword tables.
            </span>
          </button>
          <label className="version-card__toggle">
            <input
              type="checkbox"
              checked={includeRotw}
              onChange={(event) => setIncludeRotw(event.target.checked)}
            />
            <span>Reign of the Warlock</span>
          </label>
        </article>

        <article className="version-card">
          <button type="button" className="version-card__button" onClick={() => onChoose('pd2')}>
            <span className="version-card__name">PD2</span>
            <span className="version-card__description">
              Project Diablo II, the community mod. The same world to travel through, with its own
              balance and seasonal changes.
            </span>
          </button>
        </article>
      </div>

      <p className="home__honesty">
        This is general reference for playing the game, not ladder-specific build rankings or
        patch-by-patch tier lists.
      </p>
    </section>
  )
}
