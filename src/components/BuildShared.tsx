import type { ReactNode } from 'react'
import type {
  BuildMode,
  Difficulty,
  GearSlot,
  ResolvedSourceRef,
} from '../data/builds/types'
import type { VersionId } from '../lib/version'

const MODE_LABELS: Record<BuildMode, string> = {
  softcore: 'Softcore',
  hardcore: 'Hardcore',
}

const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  normal: 'Normal',
  nightmare: 'Nightmare',
  hell: 'Hell',
}

const GEAR_SLOT_LABELS: Record<GearSlot, string> = {
  weapon: 'Weapon',
  offhand: 'Shield',
  helm: 'Helmet',
  body: 'Body armor',
  gloves: 'Gloves',
  belt: 'Belt',
  boots: 'Boots',
  amulet: 'Amulet',
  ring: 'Rings',
  charms: 'Charms',
  'weapon-swap': 'Weapon swap',
  'merc-weapon': 'Mercenary weapon',
  'merc-armor': 'Mercenary armor',
  'merc-helm': 'Mercenary helmet',
}

function formatTimestamp(seconds: number): string {
  const minutes = Math.floor(seconds / 60)
  const remaining = Math.floor(seconds % 60)
  return `${minutes}:${String(remaining).padStart(2, '0')}`
}

export function ModeBadge({ mode }: { mode: BuildMode }) {
  return (
    <span className={`build-mode-badge build-mode-badge--${mode}`}>
      {MODE_LABELS[mode]}
    </span>
  )
}

export function DifficultyLabel({ difficulty }: { difficulty: Difficulty }) {
  return <>{DIFFICULTY_LABELS[difficulty]}</>
}

export function GearSlotLabel({ slot }: { slot: GearSlot }) {
  return <>{GEAR_SLOT_LABELS[slot]}</>
}

export function SourceRefList({
  sources,
  inline = false,
}: {
  sources: ResolvedSourceRef[]
  inline?: boolean
}) {
  if (sources.length === 0) return null
  return (
    <ul className={`build-sources${inline ? ' build-sources--inline' : ''}`}>
      {sources.map((source, index) => (
        <li key={`${source.sourceId}-${source.at ?? 'na'}-${index}`}>
          <a href={source.url} target="_blank" rel="noreferrer">
            {source.label}
          </a>
          {source.at !== undefined && (
            <span className="build-sources__time"> at {formatTimestamp(source.at)}</span>
          )}
          {source.derived && <span className="build-flag"> (derived)</span>}
          {source.note && <span className="build-sources__note"> {source.note}</span>}
        </li>
      ))}
    </ul>
  )
}

function runewordHref(version: VersionId, runewordId?: string): string | undefined {
  return runewordId ? `#/${version}/runewords/${runewordId}` : undefined
}

export function BuildRunewordLink({
  version,
  runewordId,
  children,
}: {
  version: VersionId
  runewordId?: string
  children: ReactNode
}) {
  const href = runewordHref(version, runewordId)
  if (!href) return <>{children}</>
  return (
    <a className="build-runeword-link" href={href}>
      {children}
    </a>
  )
}
