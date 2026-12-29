import type {
  BuildSource,
  CharacterBuild,
  ResolvedGearGuide,
  ResolvedGearPriority,
  ResolvedSourceRef,
  SourceRef,
  StatAllocation,
  StatPlan,
} from './types'

export function sourceMapFor(build: CharacterBuild): Map<string, BuildSource> {
  return new Map(build.sources.map((source) => [source.id, source]))
}

function sourceUrl(source: BuildSource, at?: number): string {
  if (source.kind !== 'video' || at === undefined) return source.url
  const separator = source.url.includes('?') ? '&' : '?'
  return `${source.url}${separator}t=${at}s`
}

export function resolveRef(
  sources: Map<string, BuildSource>,
  ref: SourceRef,
): ResolvedSourceRef {
  const source = sources.get(ref.sourceId)
  if (!source) throw new Error(`Unknown build source id: ${ref.sourceId}`)
  return {
    sourceId: ref.sourceId,
    label: source.label,
    url: sourceUrl(source, ref.at),
    ...(ref.at !== undefined ? { at: ref.at } : {}),
    ...(ref.derived ? { derived: true } : {}),
    ...(ref.note ? { note: ref.note } : {}),
  }
}

export function resolveRefs(
  sources: Map<string, BuildSource>,
  refs: SourceRef[],
): ResolvedSourceRef[] {
  return refs.map((ref) => resolveRef(sources, ref))
}

export function collectSources(
  target: ResolvedSourceRef[],
  seen: Set<string>,
  refs: ResolvedSourceRef[],
): void {
  for (const ref of refs) {
    const key = `${ref.sourceId}|${ref.at ?? ''}|${ref.derived ? '1' : '0'}|${ref.note ?? ''}`
    if (seen.has(key)) continue
    seen.add(key)
    target.push(ref)
  }
}

export function resolveGearGuide(build: CharacterBuild): {
  gearGuide: ResolvedGearGuide
  gearPriorities: ResolvedGearPriority[]
  scepters: string[]
  scepterSources: ResolvedSourceRef[]
} {
  const sources = sourceMapFor(build)
  const guide = build.gearGuide
  const priorities = guide.priorities.map((item) => ({
    ...item,
    sources: resolveRefs(sources, item.sources),
  }))
  const keepSources = resolveRefs(sources, guide.keepSources)
  const scepters = [...guide.keep]
  return {
    gearGuide: {
      title: guide.title,
      hint: guide.hint,
      intro: guide.intro,
      priorities,
      keepTitle: guide.keepTitle,
      keepIntro: guide.keepIntro,
      keep: [...guide.keep],
      keepSources,
    },
    gearPriorities: priorities,
    scepters,
    scepterSources: keepSources,
  }
}

export function zeroStats(): StatAllocation {
  return { strength: 0, dexterity: 0, vitality: 0, energy: 0 }
}

export function addStats(target: StatAllocation, value: StatAllocation): void {
  target.strength += value.strength
  target.dexterity += value.dexterity
  target.vitality += value.vitality
  target.energy += value.energy
}

export function statsTotal(value: StatAllocation): number {
  return value.strength + value.dexterity + value.vitality + value.energy
}

export function allocationFor(
  rules: StatPlan['early'],
  level: number,
): StatAllocation | undefined {
  const matches = rules.filter((entry) => level >= entry.fromLevel && level <= entry.toLevel)
  if (matches.length === 0) return undefined
  const total = zeroStats()
  for (const entry of matches) addStats(total, entry.allocation)
  return total
}
