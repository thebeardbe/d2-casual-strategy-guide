import { availableActs, ROMAN_NUMERALS } from '../data/acts'
import type { Area, AreaLevels } from '../types'
import type { AreaDifficulty, AreaLevelFilter, Route } from '../lib/route'
import type { VersionId } from '../lib/version'

const DIFFICULTIES: { id: AreaDifficulty; label: string }[] = [
  { id: 'normal', label: 'Normal' },
  { id: 'nightmare', label: 'Nightmare' },
  { id: 'hell', label: 'Hell' },
]

const LEVELS = Array.from({ length: 99 }, (_, index) => index + 1)

interface AreasByLevelProps {
  version: VersionId
  filter?: AreaLevelFilter
  onNavigate: (route: Route) => void
}

interface AreaRow {
  area: Area
  actNumber: number
  entries: AreaLevels[]
}

function formatLevels(entries: AreaLevels[], difficulty: AreaDifficulty): string {
  if (entries.length === 0) return 'No monsters'
  return entries
    .map((entry) => `${entry.label ? `${entry.label}: ` : ''}${entry[difficulty]}`)
    .join(', ')
}

function allAreaRows(): AreaRow[] {
  return availableActs.flatMap((act) =>
    act.areas.map((area) => ({
      area,
      actNumber: act.number,
      entries: area.areaLevels ?? [],
    })),
  )
}

function sortRows(rows: AreaRow[], difficulty: AreaDifficulty): AreaRow[] {
  return [...rows].sort((a, b) => {
    const aLevel = a.entries.length > 0 ? Math.min(...a.entries.map((entry) => entry[difficulty])) : 999
    const bLevel = b.entries.length > 0 ? Math.min(...b.entries.map((entry) => entry[difficulty])) : 999
    return (
      aLevel - bLevel ||
      a.actNumber - b.actNumber ||
      a.area.name.localeCompare(b.area.name)
    )
  })
}

function matchingEntries(row: AreaRow, filter: AreaLevelFilter): AreaLevels[] {
  return row.entries.filter((entry) => {
    const level = entry[filter.difficulty]
    return level >= filter.min && level <= filter.max
  })
}

function filterRows(rows: AreaRow[], filter: AreaLevelFilter): AreaRow[] {
  return sortRows(
    rows
      .map((row) => ({ ...row, entries: matchingEntries(row, filter) }))
      .filter((row) => row.entries.length > 0),
    filter.difficulty,
  )
}

export function AreasByLevel({ version, filter, onNavigate }: AreasByLevelProps) {
  const allRows = allAreaRows()
  const difficulty = filter?.difficulty ?? 'normal'
  const min = filter?.min ?? 1
  const max = filter?.max ?? 99
  const difficultyLabel =
    DIFFICULTIES.find((entry) => entry.id === difficulty)?.label ?? 'Normal'
  const rows = filter ? filterRows(allRows, filter) : sortRows(allRows, 'normal')

  const updateFilter = (next: Partial<AreaLevelFilter>) => {
    const nextDifficulty = next.difficulty ?? difficulty
    let nextMin = next.min ?? min
    let nextMax = next.max ?? max
    if (nextMin > nextMax) {
      if (next.min !== undefined) nextMax = nextMin
      else nextMin = nextMax
    }
    onNavigate({
      kind: 'areas',
      version,
      filter: { difficulty: nextDifficulty, min: nextMin, max: nextMax },
    })
  }

  return (
    <article className="page areas-page">
      <header className="page__header">
        <h1 className="page__title">Areas by level</h1>
        <p className="page__lede">
          Pick a difficulty and area-level range to find where to farm or socket bases. An item's
          item level is the area level where it dropped from normal monsters.
        </p>
      </header>

      <div className="runeword-filters areas-filters">
        <div className="runeword-filters__field">
          <label htmlFor="areas-difficulty">Difficulty</label>
          <select
            id="areas-difficulty"
            value={difficulty}
            onChange={(event) =>
              updateFilter({ difficulty: event.target.value as AreaDifficulty })
            }
          >
            {DIFFICULTIES.map((entry) => (
              <option key={entry.id} value={entry.id}>
                {entry.label}
              </option>
            ))}
          </select>
        </div>
        <div className="runeword-filters__field">
          <label htmlFor="areas-min">Minimum area level</label>
          <select
            id="areas-min"
            value={min}
            onChange={(event) => updateFilter({ min: Number(event.target.value) })}
          >
            {LEVELS.map((level) => (
              <option key={level} value={level}>
                {level}
              </option>
            ))}
          </select>
        </div>
        <div className="runeword-filters__field">
          <label htmlFor="areas-max">Maximum area level</label>
          <select
            id="areas-max"
            value={max}
            onChange={(event) => updateFilter({ max: Number(event.target.value) })}
          >
            {LEVELS.map((level) => (
              <option key={level} value={level}>
                {level}
              </option>
            ))}
          </select>
        </div>
      </div>

      <p className="runeword-count" aria-live="polite">
        {filter
          ? `Showing ${rows.length} areas in ${difficultyLabel} from area level ${min} to ${max}.`
          : `Showing all ${rows.length} areas in Acts I to IV.`}
      </p>

      <p className="areas-note">Act V areas are not in the map codex yet.</p>

      {rows.length === 0 ? (
        <p className="runeword-empty" aria-live="polite">
          No areas match that level range. Try a wider range.
        </p>
      ) : (
        <div className="rune-table-wrap">
          <table className="rune-table areas-table">
            <thead>
              <tr>
                <th scope="col">Area</th>
                <th scope="col">Act</th>
                {filter ? (
                  <th scope="col">{difficultyLabel} level</th>
                ) : (
                  <>
                    <th scope="col">Normal</th>
                    <th scope="col">Nightmare</th>
                    <th scope="col">Hell</th>
                  </>
                )}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => {
                const { area, actNumber, entries } = row
                return (
                  <tr key={`${actNumber}-${area.id}`}>
                    <td data-label="Area">
                      <a href={`#/${version}/act/${actNumber}/${area.id}`}>{area.name}</a>
                    </td>
                    <td data-label="Act">
                      Act {ROMAN_NUMERALS[actNumber - 1] ?? actNumber}
                    </td>
                    {filter ? (
                      <td data-label={`${difficultyLabel} level`}>
                        {formatLevels(entries, filter.difficulty)}
                      </td>
                    ) : (
                      DIFFICULTIES.map((entry) => (
                        <td key={entry.id} data-label={entry.label}>
                          {formatLevels(entries, entry.id)}
                        </td>
                      ))
                    )}
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </article>
  )
}
