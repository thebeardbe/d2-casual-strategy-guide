import type { BuildLevelPage, SkillTree, StatAllocation } from '../data/builds/types'
import type { VersionId } from '../lib/version'
import {
  BuildRunewordLink,
  DifficultyLabel,
  GearSlotLabel,
  SourceRefList,
} from './BuildShared'

const SKILL_TREE_LABELS: Record<SkillTree, string> = {
  combat: 'Combat',
  offensive: 'Offensive',
  defensive: 'Defensive',
}

const STAT_ENTRIES: { key: keyof StatAllocation; label: string }[] = [
  { key: 'strength', label: 'Strength' },
  { key: 'dexterity', label: 'Dexterity' },
  { key: 'vitality', label: 'Vitality' },
  { key: 'energy', label: 'Energy' },
]

interface BuildLevelProps {
  version: VersionId
  page: BuildLevelPage
  lastLevel: number
}

export function BuildLevel({ version, page, lastLevel }: BuildLevelProps) {
  const allocation = STAT_ENTRIES.filter(
    (entry) => page.statPoints.allocation[entry.key] > 0,
  )
  const skillTotals = Object.entries(page.skillTotals)

  return (
    <div className="build-level">
      <header className="build-level__header">
        <h2 className="build-level__title">Level {page.level}</h2>
        <p className="build-level__progress" role="status" aria-live="polite">
          Level {page.level} of {lastLevel}
        </p>
      </header>

      {page.respec && (
        <aside className="build-respec" role="note" aria-label="Respec callout">
          <h3 className="build-respec__title">Respec at level {page.respec.level}</h3>
          <p className="build-respec__points">
            Total points to place: {page.respec.totalPoints}
          </p>
          <p className="build-respec__note">{page.respec.note}</p>
          <SourceRefList sources={page.respec.sources} inline />
        </aside>
      )}

      <section className="build-section">
        <h2 className="build-section__heading">Points at this level</h2>

        <div className="build-points__block">
          <h3 className="build-subheading">Skills</h3>
          {page.respec ? (
            <p className="build-level__line">
              Skill points to place: {page.respec.totalPoints} (respec). Total skill points:{' '}
              {page.skillTotal}.
            </p>
          ) : (
            <p className="build-level__line">
              Skill points this level: {page.skillPoints.newTotal}. Total skill points:{' '}
              {page.skillTotal}.
            </p>
          )}
          <p className="build-entry__note">{page.questPointScope}</p>
          {page.skillSteps.length === 0 ? (
            <p className="build-level__line">No skill points to spend yet.</p>
          ) : (
            <ul className="build-skill-list">
              {page.skillSteps.map((step, index) => {
                const points = step.count ?? 1
                return (
                  <li key={`${step.skill}-${step.level}-${index}`} className="build-skill-step">
                    <p className="build-skill-step__head">
                      <strong>{step.skill}</strong>
                      <span className="build-skill-step__meta">
                        {SKILL_TREE_LABELS[step.tree]}, {points}{' '}
                        {points === 1 ? 'point' : 'points'}
                      </span>
                      {step.derived && <span className="build-flag">(derived)</span>}
                    </p>
                    {step.note && <p className="build-skill-step__note">{step.note}</p>}
                    <SourceRefList sources={step.sources} inline />
                  </li>
                )
              })}
            </ul>
          )}
          <h4 className="build-minor-heading">Cumulative skills</h4>
          {skillTotals.length === 0 ? (
            <p className="build-level__line">No skills learned yet.</p>
          ) : (
            <ul className="build-total-list">
              {skillTotals.map(([skill, points]) => (
                <li key={skill}>
                  {skill} {points}
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="build-points__block">
          <h3 className="build-subheading">Stats</h3>
          {page.level === 1 ? (
            <p className="build-level__line">No points to spend yet at level 1.</p>
          ) : allocation.length === 0 ? (
            <p className="build-level__line">No stat points to spend this level.</p>
          ) : (
            <ul className="build-stat-list">
              {allocation.map((entry) => (
                <li key={entry.key}>
                  {entry.label} +{page.statPoints.allocation[entry.key]}
                </li>
              ))}
            </ul>
          )}
          {page.statPoints.respec && page.statPoints.respecTotal !== undefined && (
            <p className="build-level__line">
              Respec total: {page.statPoints.respecTotal} points.
            </p>
          )}
          <h4 className="build-minor-heading">Cumulative stats</h4>
          <ul className="build-total-list">
            {STAT_ENTRIES.map((entry) => (
              <li key={entry.key}>
                {entry.label} {page.statTotals[entry.key]}
              </li>
            ))}
          </ul>
          {page.statRuleNote && (
            <>
              <h4 className="build-minor-heading">Stat rule</h4>
              <p className="build-level__text">{page.statRuleNote}</p>
            </>
          )}
          <div className="build-reminder">
            <h4 className="build-minor-heading">Requirement reminder</h4>
            <p className="build-level__text">{page.statRequirementReminder}</p>
          </div>
        </div>
      </section>

      {page.gear.length > 0 && (
        <section className="build-section">
          <h2 className="build-section__heading">Gear</h2>
          <ul className="build-gear-list">
            {page.gear.map((item, index) => (
              <li key={`${item.slot}-${item.item}-${index}`} className="build-gear-card">
                <h3 className="build-gear-card__title">
                  <GearSlotLabel slot={item.slot} />
                </h3>
                <p className="build-gear-card__item">
                  <BuildRunewordLink version={version} runewordId={item.runewordId}>
                    {item.item}
                  </BuildRunewordLink>
                  {item.derived && <span className="build-flag"> (derived)</span>}
                </p>
                {item.base && (
                  <p className="build-gear-card__base">Base: {item.base}</p>
                )}
                <p className="build-gear-card__requirement">
                  Requirement: {item.requirement}
                </p>
                {item.note && <p className="build-gear-card__note">{item.note}</p>}
                <SourceRefList sources={item.sources} inline />
              </li>
            ))}
          </ul>
        </section>
      )}

      {page.shops.length > 0 && (
        <details className="build-details" open>
          <summary className="build-details__summary">
            <span role="heading" aria-level={2}>
              Shop
            </span>
          </summary>
          <ul className="build-list">
            {page.shops.map((shop) => (
              <li key={shop.id} className="build-entry">
                <h3 className="build-entry__title">{shop.npc}</h3>
                <dl className="build-facts">
                  <div>
                    <dt>Location</dt>
                    <dd>{shop.location}</dd>
                  </div>
                  <div>
                    <dt>Difficulty</dt>
                    <dd>
                      <DifficultyLabel difficulty={shop.difficulty} />
                    </dd>
                  </div>
                  <div>
                    <dt>Levels</dt>
                    <dd>
                      {shop.fromLevel}-{shop.toLevel}
                    </dd>
                  </div>
                  <div>
                    <dt>What</dt>
                    <dd>{shop.what}</dd>
                  </div>
                </dl>
                {shop.note && <p className="build-entry__note">{shop.note}</p>}
                {shop.derived && <span className="build-flag">(derived)</span>}
                <SourceRefList sources={shop.sources} inline />
              </li>
            ))}
          </ul>
        </details>
      )}

      {page.farms.length > 0 && (
        <details className="build-details" open>
          <summary className="build-details__summary">
            <span role="heading" aria-level={2}>
              Farm
            </span>
          </summary>
          <ul className="build-list">
            {page.farms.map((farm) => (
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
                    <dt>Levels</dt>
                    <dd>
                      {farm.fromLevel}-{farm.toLevel}
                    </dd>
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
        </details>
      )}

      {page.quests.length > 0 && (
        <details className="build-details" open>
          <summary className="build-details__summary">
            <span role="heading" aria-level={2}>
              Quests
            </span>
          </summary>
          <ul className="build-list">
            {page.quests.map((quest) => (
              <li key={quest.id} className="build-entry">
                <h3 className="build-entry__title">{quest.name}</h3>
                <dl className="build-facts">
                  <div>
                    <dt>Act</dt>
                    <dd>Act {quest.act}</dd>
                  </div>
                  <div>
                    <dt>Reward</dt>
                    <dd>{quest.reward}</dd>
                  </div>
                  <div>
                    <dt>Action</dt>
                    <dd>{quest.action}</dd>
                  </div>
                </dl>
                {quest.derived && <span className="build-flag">(derived)</span>}
                <SourceRefList sources={quest.sources} inline />
              </li>
            ))}
          </ul>
        </details>
      )}

      {page.notes.length > 0 && (
        <details className="build-details" open>
          <summary className="build-details__summary">
            <span role="heading" aria-level={2}>
              Notes
            </span>
          </summary>
          <ul className="build-list">
            {page.notes.map((note, index) => (
              <li key={`${note.title}-${index}`} className="build-entry">
                <h3 className="build-entry__title">{note.title}</h3>
                <p className="build-entry__text">{note.text}</p>
                {note.derived && <span className="build-flag">(derived)</span>}
                <SourceRefList sources={note.sources} inline />
              </li>
            ))}
          </ul>
        </details>
      )}

      {page.sources.length > 0 && (
        <footer className="build-level__sources">
          <h2 className="build-section__heading">Sources</h2>
          <SourceRefList sources={page.sources} />
        </footer>
      )}
    </div>
  )
}
