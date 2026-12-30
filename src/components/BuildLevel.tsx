import type { BuildLevelPage, SkillTree, StatAllocation } from '../data/builds/types'
import { questLabel, questPointStatement, skillPointSummary } from '../data/builds/levelActions'
import { CLASS_LABELS } from '../data/runes/classes'
import type { VersionId } from '../lib/version'
import { BuildRunewordLink, DifficultyLabel, GearSlotLabel, SourceRefList } from './BuildShared'
import { GearGuide } from './GearGuide'

const SKILL_TREE_LABELS: Record<SkillTree, string> = { combat: 'Combat', offensive: 'Offensive', defensive: 'Defensive' }

const STAT_ENTRIES: { key: keyof StatAllocation; label: string }[] = [
  { key: 'strength', label: 'Strength' }, { key: 'dexterity', label: 'Dexterity' },
  { key: 'vitality', label: 'Vitality' }, { key: 'energy', label: 'Energy' },
]

interface BuildLevelProps { version: VersionId; page: BuildLevelPage; lastLevel: number }

interface StatBoxProps {
  title: string
  values: StatAllocation
  onlyNonZero?: boolean
  signed?: boolean
  emptyText?: string
}

function StatBox({ title, values, onlyNonZero = false, signed = false, emptyText }: StatBoxProps) {
  const entries = onlyNonZero
    ? STAT_ENTRIES.filter((entry) => values[entry.key] > 0)
    : STAT_ENTRIES
  return (
    <div className="build-stat-box">
      <h3 className="build-stat-box__label">{title}</h3>
      {entries.length === 0 && emptyText ? (
        <p className="build-level__line">{emptyText}</p>
      ) : (
        <ul className="build-stat-box__list">
          {entries.map((entry) => (
            <li key={entry.key}>
              {entry.label} {signed ? `+${values[entry.key]}` : values[entry.key]}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

function skillStatement(step: BuildLevelPage['skillSteps'][number]): string {
  if (step.quest) return questPointStatement(step.skill, step.quest, step.count ?? 1)
  const points = step.count ?? 1
  return `Put ${points} ${points === 1 ? 'point' : 'points'} into ${step.skill}.`
}

export function BuildLevel({ version, page, lastLevel }: BuildLevelProps) {
  const phase = page.phase
  const skillTotals = Object.entries(page.skillTotals)
  const skillLine = skillPointSummary(page)
  const questPointsTotal = page.skillPoints.questBreakdown.reduce(
    (sum, entry) => sum + entry.count,
    0,
  )
  const questLine = page.skillPoints.questBreakdown.length > 0
    ? `Quest points included so far: ${page.skillPoints.questBreakdown
        .map((entry) => `${entry.count} from ${questLabel(entry.quest)}`)
        .join(', ')}. ${questPointsTotal === 1 ? 'This assumes you have finished that quest. If you have not, for example because you farmed Countess, you have 1 fewer point to spend until you complete it.' : 'These assume you have finished those quests. If you have not finished one yet, such as Radament because you farmed Countess, subtract its points from your total until you complete it.'}`
    : null
  const respecStatText = STAT_ENTRIES.filter((entry) => page.statTotals[entry.key] > 0)
    .map((entry) => `${entry.label} ${page.statTotals[entry.key]}`).join(', ')
  const showStatRule = Boolean(page.statRuleNote) && (page.level === 2 || page.level === 3 || Boolean(page.statPoints.respec))
  const hasGearSection =
    page.gear.length > 0 || page.currentGear.length > 0 || page.nextGear.length > 0
  const hasStretchContent =
    phase.play.length > 0 || phase.wear.length > 0 || phase.lookFor.length > 0

  return (
    <div className="build-level">
      <header className="build-level__header">
        <h2 className="build-level__title">Level {page.level}</h2>
        <p className="build-level__subtitle">{phase.title}</p>
        <p className="build-level__progress" role="status" aria-live="polite">
          Level {page.level} of {lastLevel}
        </p>
      </header>

      <section className="build-actions" aria-label={`Do this at level ${page.level}`}>
        <h2 className="build-section__heading">Do this at level {page.level}</h2>
        <ol className="build-actions__list">
          {page.actions.map((action, index) => (
            <li key={`${action}-${index}`}>{action}</li>
          ))}
        </ol>
        {page.respec && (
          <aside className="build-respec" role="note" aria-label="Respec callout">
            <h3 className="build-respec__title">Respec at level {page.respec.level}</h3>
            <p className="build-respec__points">
              Use Akara's free respec: {page.respec.totalPoints} skill points and{' '}
              {page.statPoints.respecTotal ?? 0} stat points.
            </p>
            <p className="build-respec__note">{page.respec.note}</p>
          </aside>
        )}
      </section>

      <section className="build-section">
        <h2 className="build-section__heading">Skills</h2>
        <p className="build-level__line">{skillLine}</p>
        {questLine && <p className="build-level__line">{questLine}</p>}
        {page.skillSteps.length === 0 ? (
          <p className="build-level__line">No skill points to spend this level.</p>
        ) : (
          <ul className="build-skill-list">
            {page.skillSteps.map((step, index) => (
              <li key={`${step.skill}-${step.level}-${index}`} className="build-skill-step">
                <p className="build-skill-step__statement">
                  {skillStatement(step)}
                  <span className="build-skill-step__meta">
                    {SKILL_TREE_LABELS[step.tree]}
                  </span>
                  {step.derived && <span className="build-flag"> (derived)</span>}
                </p>
                {step.note && <p className="build-skill-step__note">{step.note}</p>}
              </li>
            ))}
          </ul>
        )}
        <h3 className="build-minor-heading">Skills so far</h3>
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
      </section>

      <section className="build-section">
        <h2 className="build-section__heading">Stats</h2>
        {page.statPoints.respec && page.statPoints.respecTotal !== undefined && (
          <p className="build-stat-respec">
            Respec stat plan: {page.statPoints.respecTotal} points total ({respecStatText}).
          </p>
        )}
        <div className="build-stat-boxes">
          {!page.statPoints.respec && (
            <StatBox
              title="Points spent this level"
              values={page.statPoints.allocation}
              onlyNonZero signed
              emptyText={page.level === 1 ? 'No points to spend at level 1.' : 'No stat points this level.'}
            />
          )}
          <StatBox title="Points spent so far" values={page.statTotals} />
          <StatBox title="Character stats" values={page.characterStats} />
        </div>
        <p className="build-level__line">
          Character stats are your {CLASS_LABELS[page.classId]} base stats plus planned points spent so far.
        </p>
        {showStatRule && <p className="build-note">{page.statRuleNote}</p>}
        {page.statRationale.length > 0 && (
          <div className="build-stat-rationale">
            <h3 className="build-minor-heading">Why these stats</h3>
            <ul className="build-stat-rationale__list">
              {page.statRationale.map((item) => (
                <li key={item.stat}>
                  <strong>{item.stat}:</strong> {item.why}
                  {item.derived && <span className="build-flag"> (derived)</span>}
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      {hasGearSection && (
        <section className="build-section">
          <h2 className="build-section__heading">Gear at this level</h2>
          {page.gear.length > 0 && (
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
                  {item.base && <p className="build-gear-card__base">Base: {item.base}</p>}
                  <p className="build-gear-card__requirement">Requirement: {item.requirement}</p>
                  {item.statCheck && (
                    <p className="build-gear-card__stat-check">{item.statCheck}</p>
                  )}
                  {item.note && <p className="build-gear-card__note">{item.note}</p>}
                </li>
              ))}
            </ul>
          )}
          {page.currentGear.length > 0 && (
            <div className="build-wear-block">
              <h3 className="build-minor-heading">Wearing now</h3>
              <ul className="build-wear-list">
                {page.currentGear.map((item, index) => (
                  <li key={`${item.slot}-${item.item}-${index}`}>
                    <GearSlotLabel slot={item.slot} />: {item.item}
                    {item.base ? ` (${item.base})` : ''}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {page.nextGear.length > 0 && (
            <div className="build-wear-block">
              <h3 className="build-minor-heading">Coming up</h3>
              <ul className="build-wear-list">
                {page.nextGear.map((item, index) => (
                  <li key={`${item.slot}-${item.level}-${index}`}>
                    Level {item.level}: {item.item}
                    {item.base ? ` in a ${item.base}` : ''}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
      )}

      {page.shops.length > 0 && (
        <section className="build-section">
          <h2 className="build-section__heading">Shop</h2>
          <ul className="build-list">
            {page.shops.map((shop) => (
              <li key={shop.id} className="build-entry">
                <h3 className="build-entry__title">
                  {shop.npc}
                  {shop.derived && <span className="build-flag"> (derived)</span>}
                </h3>
                <p className="build-entry__lead">
                  <strong>Look for:</strong> {shop.what}
                </p>
                <p className="build-entry__meta">
                  {shop.location} · <DifficultyLabel difficulty={shop.difficulty} /> · Levels{' '}
                  {shop.fromLevel}-{shop.toLevel}
                </p>
                {shop.note && <p className="build-entry__note">{shop.note}</p>}
              </li>
            ))}
          </ul>
        </section>
      )}

      {page.farms.length > 0 && (
        <section className="build-section">
          <h2 className="build-section__heading">Farm</h2>
          <ul className="build-list">
            {page.farms.map((farm) => (
              <li key={farm.id} className="build-entry">
                <h3 className="build-entry__title">
                  {farm.name}
                  {farm.starter && (
                    <span className="build-chip build-chip--small">Starter friendly</span>
                  )}
                  {farm.derived && <span className="build-flag"> (derived)</span>}
                </h3>
                <p className="build-entry__lead">
                  <strong>Do this:</strong> Farm {farm.name} on{' '}
                  <DifficultyLabel difficulty={farm.difficulty} /> Act {farm.act} for {farm.target}
                </p>
                <p className="build-entry__note">{farm.why}</p>
                <p className="build-entry__meta">
                  Levels {farm.fromLevel}-{farm.toLevel}
                  {farm.players ? ` · ${farm.players}` : ''}
                </p>
                {farm.note && <p className="build-entry__note">{farm.note}</p>}
              </li>
            ))}
          </ul>
        </section>
      )}

      {page.quests.length > 0 && (
        <section className="build-section">
          <h2 className="build-section__heading">Quests</h2>
          <ul className="build-list">
            {page.quests.map((quest) => (
              <li key={quest.id} className="build-entry">
                <h3 className="build-entry__title">
                  {quest.name}
                  {quest.derived && <span className="build-flag"> (derived)</span>}
                </h3>
                <p className="build-entry__lead">
                  <strong>Do this:</strong> {quest.action}
                </p>
                <p className="build-entry__meta">
                  Act {quest.act} · Reward: {quest.reward}
                </p>
                {quest.note && <p className="build-entry__note">{quest.note}</p>}
              </li>
            ))}
          </ul>
        </section>
      )}

      {page.notes.length > 0 && (
        <section className="build-section">
          <h2 className="build-section__heading">Notes</h2>
          <ul className="build-list">
            {page.notes.map((note, index) => (
              <li key={`${note.title}-${index}`} className="build-entry">
                <h3 className="build-entry__title">
                  {note.title}
                  {note.derived && <span className="build-flag"> (derived)</span>}
                </h3>
                <p className="build-entry__text">{note.text}</p>
              </li>
            ))}
          </ul>
        </section>
      )}

      <GearGuide gearGuide={page.gearGuide} />

      {hasStretchContent && (
        <details className="build-details build-guide-fold">
          <summary className="build-details__summary">
            <span role="heading" aria-level={2}>
              This stretch: {phase.title} (levels {phase.fromLevel}-{phase.toLevel})
            </span>
          </summary>
          {phase.play.length > 0 && (
            <div className="build-wear-block">
              <h3 className="build-minor-heading">How to play</h3>
              <ul className="build-bullets">
                {phase.play.map((line, index) => (
                  <li key={`${line}-${index}`}>{line}</li>
                ))}
              </ul>
            </div>
          )}
          {(phase.wear.length > 0 || phase.lookFor.length > 0) && (
            <div className="build-wear-grid">
              {phase.wear.length > 0 && (
                <div>
                  <h3 className="build-minor-heading">Wear</h3>
                  <ul className="build-bullets">
                    {phase.wear.map((line, index) => (
                      <li key={`${line}-${index}`}>{line}</li>
                    ))}
                  </ul>
                </div>
              )}
              {phase.lookFor.length > 0 && (
                <div>
                  <h3 className="build-minor-heading">Look out for</h3>
                  <ul className="build-bullets">
                    {phase.lookFor.map((line, index) => (
                      <li key={`${line}-${index}`}>{line}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </details>
      )}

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
        <h3 className="build-minor-heading">Stat requirements for gear</h3>
        <ul className="build-bullets">
          {page.statRequirementReminder.map((line, index) => (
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
              Sources for level {page.level}
            </span>
          </summary>
          <SourceRefList sources={page.sources} />
        </details>
      )}
    </div>
  )
}
