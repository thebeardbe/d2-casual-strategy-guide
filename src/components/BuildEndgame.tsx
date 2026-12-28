import type { BuildEndgamePage, GearTier } from '../data/builds/types'
import type { VersionId } from '../lib/version'
import {
  BuildRunewordLink,
  DifficultyLabel,
  SourceRefList,
} from './BuildShared'
import { GearGuide } from './GearGuide'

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

function GearSlots({
  version,
  slots,
  openFirst = false,
}: {
  version: VersionId
  slots: EndgameGearSlot[]
  openFirst?: boolean
}) {
  return (
    <div className="build-endgame__slots">
      {slots.map((slot, slotIndex) => (
        <section key={slot.slot} className="build-endgame__slot">
          <details className="build-details build-endgame__slot-details" open={openFirst && slotIndex === 0}>
            <summary className="build-details__summary build-endgame__slot-summary">
              <span role="heading" aria-level={3}>
                {slot.label || slot.slot}
              </span>
            </summary>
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
                </li>
              ))}
            </ul>
          </details>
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
          <p className="build-entry__lead">
            <strong>Do this:</strong> Farm {farm.name} on{' '}
            <DifficultyLabel difficulty={farm.difficulty} /> Act {farm.act} for {farm.target}
          </p>
          <p className="build-entry__note">{farm.why}</p>
          <p className="build-entry__meta">
            Act {farm.act}
            {farm.players ? ` · ${farm.players}` : ''}
          </p>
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

      <p className="build-level__text build-endgame__summary">{endgame.summary}</p>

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
      </section>

      <section className="build-section">
        <h2 className="build-section__heading">Stat targets</h2>
        <ul className="build-list">
          {endgame.statTargets.map((target) => (
            <li key={target.stat} className="build-entry">
              <h3 className="build-entry__title">{target.stat}</h3>
              <p className="build-entry__lead">
                <strong>Target:</strong> {target.target}
              </p>
              <p className="build-entry__note">{target.note}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="build-section">
        <h2 className="build-section__heading">Gear</h2>
        <GearSlots version={version} slots={endgame.gear} openFirst />
      </section>

      <GearGuide gearPriorities={page.gearPriorities} scepters={page.scepters} />

      <section className="build-section">
        <h2 className="build-section__heading">Mercenary</h2>
        <p className="build-entry__lead">{endgame.mercenary.choice}</p>
        <p className="build-entry__note">{endgame.mercenary.note}</p>
        {endgame.mercenary.differenceNote && (
          <p className="build-entry__note">{endgame.mercenary.differenceNote}</p>
        )}
        <GearSlots version={version} slots={endgame.mercenary.gear} openFirst />
      </section>

      <section className="build-section">
        <h2 className="build-section__heading">Breakpoints</h2>
        <ul className="build-list">
          {endgame.breakpoints.map((breakpoint) => (
            <li key={breakpoint.name} className="build-entry">
              <h3 className="build-entry__title">{breakpoint.name}</h3>
              <p className="build-entry__lead">
                <strong>Target:</strong> {breakpoint.target}
              </p>
              <p className="build-entry__note">{breakpoint.note}</p>
            </li>
          ))}
        </ul>
      </section>

      <details className="build-details">
        <summary className="build-details__summary">
          <span role="heading" aria-level={2}>
            Farming spots
          </span>
        </summary>
        <FarmEntries farms={endgame.farmingSpots} />
      </details>

      <details className="build-details">
        <summary className="build-details__summary">
          <span role="heading" aria-level={2}>
            Notes
          </span>
        </summary>
        <ul className="build-list">
          {endgame.notes.map((note, index) => (
            <li key={`${note.title}-${index}`} className="build-entry">
              <h3 className="build-entry__title">{note.title}</h3>
              <p className="build-entry__text">{note.text}</p>
            </li>
          ))}
        </ul>
      </details>

      <details className="build-details build-guide-fold">
        <summary className="build-details__summary">
          <span role="heading" aria-level={2}>
            How this plan works
          </span>
        </summary>
        <ul className="build-bullets">
          {page.howToUse.map((line, index) => (
            <li key={`${line}-${index}`}>{line}</li>
          ))}
        </ul>
        <p className="build-level__text">
          Use the Left and Right arrow keys to move between levels and Escape to return to the
          builds list.
        </p>
      </details>

      {page.sources.length > 0 && (
        <details className="build-details build-guide-fold">
          <summary className="build-details__summary">
            <span role="heading" aria-level={2}>
              Sources
            </span>
          </summary>
          <SourceRefList sources={page.sources} />
        </details>
      )}
    </div>
  )
}
