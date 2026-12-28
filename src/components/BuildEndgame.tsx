import type { BuildEndgamePage, GearTier } from '../data/builds/types'
import type { VersionId } from '../lib/version'
import {
  BuildRunewordLink,
  DifficultyLabel,
  SourceRefList,
} from './BuildShared'

const TIER_LABELS: Record<GearTier, string> = {
  budget: 'Budget',
  mid: 'Mid',
  best: 'Best',
}

type EndgameGearSlot = BuildEndgamePage['endgame']['gear'][number]
type EndgameFarm = BuildEndgamePage['endgame']['farmingSpots'][number]

interface BuildEndgameProps {
  version: VersionId
  page: BuildEndgamePage
}

function GearSlots({ version, slots }: { version: VersionId; slots: EndgameGearSlot[] }) {
  return (
    <div className="build-endgame__slots">
      {slots.map((slot) => (
        <section key={slot.slot} className="build-endgame__slot">
          <h3 className="build-entry__title">
            {slot.label || slot.slot}
          </h3>
          <ul className="build-gear-list">
            {slot.options.map((option, index) => (
              <li key={`${slot.slot}-${option.item}-${index}`} className="build-gear-card">
                <p className="build-gear-card__item">
                  <span className={`build-tier build-tier--${option.tier}`}>
                    {TIER_LABELS[option.tier]}
                  </span>{' '}
                  <strong>
                    <BuildRunewordLink version={version} runewordId={option.runewordId}>
                      {option.item}
                    </BuildRunewordLink>
                  </strong>
                </p>
                {option.base && (
                  <p className="build-gear-card__base">Base: {option.base}</p>
                )}
                <p className="build-gear-card__note">{option.why}</p>
                <p className="build-gear-card__requirement">
                  Requirement: {option.requirement}
                </p>
                <SourceRefList sources={option.sources} inline />
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}

function FarmEntries({ farms }: { farms: EndgameFarm[] }) {
  return (
    <ul className="build-list">
      {farms.map((farm) => (
        <li key={farm.id} className="build-entry">
          <h3 className="build-entry__title">
            {farm.name}
            {farm.starter && (
              <span className="build-chip build-chip--small">Starter friendly</span>
            )}
          </h3>
          <dl className="build-facts">
            <div>
              <dt>Difficulty</dt>
              <dd>
                <DifficultyLabel difficulty={farm.difficulty} />
              </dd>
            </div>
            <div>
              <dt>Act</dt>
              <dd>Act {farm.act}</dd>
            </div>
            <div>
              <dt>Target</dt>
              <dd>{farm.target}</dd>
            </div>
            <div>
              <dt>Why</dt>
              <dd>{farm.why}</dd>
            </div>
            {farm.players && (
              <div>
                <dt>Players</dt>
                <dd>{farm.players}</dd>
              </div>
            )}
          </dl>
          <SourceRefList sources={farm.sources} inline />
        </li>
      ))}
    </ul>
  )
}

export function BuildEndgame({ version, page }: BuildEndgameProps) {
  const endgame = page.endgame

  return (
    <div className="build-endgame">
      <header className="build-level__header">
        <h2 className="build-level__title">Endgame</h2>
      </header>

      <section className="build-section">
        <h2 className="build-section__heading">Summary</h2>
        <p className="build-level__text">{endgame.summary}</p>
        <SourceRefList sources={endgame.summarySources} inline />
      </section>

      <section className="build-section">
        <h2 className="build-section__heading">Skill plan</h2>
        <dl className="build-facts">
          <div>
            <dt>Current at 75</dt>
            <dd>{endgame.skillPlan.currentAt75}</dd>
          </div>
          <div>
            <dt>Final target</dt>
            <dd>{endgame.skillPlan.finalTarget}</dd>
          </div>
          <div>
            <dt>Remaining</dt>
            <dd>{endgame.skillPlan.remaining}</dd>
          </div>
          {endgame.skillPlan.differenceNote && (
            <div>
              <dt>Difference</dt>
              <dd>{endgame.skillPlan.differenceNote}</dd>
            </div>
          )}
        </dl>
        <p className="build-entry__note">{page.questPointScope}</p>
        <SourceRefList sources={endgame.skillPlan.sources} inline />
      </section>

      <section className="build-section">
        <h2 className="build-section__heading">Stat targets</h2>
        <ul className="build-list">
          {endgame.statTargets.map((target) => (
            <li key={target.stat} className="build-entry">
              <h3 className="build-entry__title">{target.stat}</h3>
              <p className="build-entry__text">{target.target}</p>
              <p className="build-entry__note">{target.note}</p>
              <SourceRefList sources={target.sources} inline />
            </li>
          ))}
        </ul>
      </section>

      <section className="build-section">
        <h2 className="build-section__heading">Gear</h2>
        <GearSlots version={version} slots={endgame.gear} />
      </section>

      <section className="build-section">
        <h2 className="build-section__heading">Mercenary</h2>
        <p className="build-entry__text">{endgame.mercenary.choice}</p>
        <p className="build-entry__note">{endgame.mercenary.note}</p>
        {endgame.mercenary.differenceNote && (
          <p className="build-entry__note">{endgame.mercenary.differenceNote}</p>
        )}
        <SourceRefList sources={endgame.mercenary.sources} inline />
        <GearSlots version={version} slots={endgame.mercenary.gear} />
      </section>

      <section className="build-section">
        <h2 className="build-section__heading">Breakpoints</h2>
        <ul className="build-list">
          {endgame.breakpoints.map((breakpoint) => (
            <li key={breakpoint.name} className="build-entry">
              <h3 className="build-entry__title">{breakpoint.name}</h3>
              <p className="build-entry__text">{breakpoint.target}</p>
              <p className="build-entry__note">{breakpoint.note}</p>
              <SourceRefList sources={breakpoint.sources} inline />
            </li>
          ))}
        </ul>
      </section>

      <details className="build-details" open>
        <summary className="build-details__summary">
          <span role="heading" aria-level={2}>
            Farming spots
          </span>
        </summary>
        <FarmEntries farms={endgame.farmingSpots} />
      </details>

      <section className="build-section">
        <h2 className="build-section__heading">Notes</h2>
        <ul className="build-list">
          {endgame.notes.map((note, index) => (
            <li key={`${note.title}-${index}`} className="build-entry">
              <h3 className="build-entry__title">{note.title}</h3>
              <p className="build-entry__text">{note.text}</p>
              <SourceRefList sources={note.sources} inline />
            </li>
          ))}
        </ul>
      </section>

      {page.sources.length > 0 && (
        <footer className="build-level__sources">
          <h2 className="build-section__heading">Sources</h2>
          <SourceRefList sources={page.sources} />
        </footer>
      )}
    </div>
  )
}
