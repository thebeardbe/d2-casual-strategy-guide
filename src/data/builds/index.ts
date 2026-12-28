import type { VersionId } from '../../lib/version'
import type {
  BuildEndgamePage,
  BuildLevelPage,
  BuildSource,
  CharacterBuild,
  LevelSkillPoints,
  LevelStatPoints,
  ResolvedBuildEndgame,
  ResolvedSourceRef,
  SkillStep,
  SourceRef,
  StatAllocation,
  StatPlan,
} from './types'
import { zealotPaladinSc } from './zealot-paladin-sc'

export type { CharacterBuild, BuildLevelPage, BuildEndgamePage } from './types'

export const BUILDS: CharacterBuild[] = [zealotPaladinSc]

export const QUEST_POINT_SCOPE =
  'Level pages assign only the four Normal-difficulty quest skill points (Den of Evil +1, Radament +1, Izual +2). The Nightmare and Hell versions of Den of Evil, Radament and Izual add 4 further skill points, unassigned here and covered in the endgame remaining plan.'

export function findBuildById(id: string): CharacterBuild | undefined {
  const lower = id.toLowerCase()
  return BUILDS.find((build) => build.id === lower)
}

export function buildsForVersion(version: VersionId): CharacterBuild[] {
  return BUILDS.filter((build) => build.versions.includes(version))
}

function sourceMapFor(build: CharacterBuild): Map<string, BuildSource> {
  return new Map(build.sources.map((source) => [source.id, source]))
}

function sourceUrl(source: BuildSource, at?: number): string {
  if (source.kind !== 'video' || at === undefined) return source.url
  const separator = source.url.includes('?') ? '&' : '?'
  return `${source.url}${separator}t=${at}s`
}

function resolveRef(
  sources: Map<string, BuildSource>,
  ref: SourceRef,
): ResolvedSourceRef {
  const source = sources.get(ref.sourceId)
  if (!source) {
    throw new Error(`Unknown build source id: ${ref.sourceId}`)
  }
  return {
    sourceId: ref.sourceId,
    label: source.label,
    url: sourceUrl(source, ref.at),
    ...(ref.at !== undefined ? { at: ref.at } : {}),
    ...(ref.derived ? { derived: true } : {}),
    ...(ref.note ? { note: ref.note } : {}),
  }
}

function resolveRefs(
  sources: Map<string, BuildSource>,
  refs: SourceRef[],
): ResolvedSourceRef[] {
  return refs.map((ref) => resolveRef(sources, ref))
}

function collectSources(target: ResolvedSourceRef[], seen: Set<string>, refs: ResolvedSourceRef[]): void {
  for (const ref of refs) {
    const key = `${ref.sourceId}|${ref.at ?? ''}|${ref.derived ? '1' : '0'}|${ref.note ?? ''}`
    if (seen.has(key)) continue
    seen.add(key)
    target.push(ref)
  }
}

function zeroStats(): StatAllocation {
  return { strength: 0, dexterity: 0, vitality: 0, energy: 0 }
}

function addStats(target: StatAllocation, value: StatAllocation): void {
  target.strength += value.strength
  target.dexterity += value.dexterity
  target.vitality += value.vitality
  target.energy += value.energy
}

function statsTotal(value: StatAllocation): number {
  return value.strength + value.dexterity + value.vitality + value.energy
}

function allocationFor(rules: StatPlan['early'], level: number): StatAllocation | undefined {
  const rule = rules.find((entry) => level >= entry.fromLevel && level <= entry.toLevel)
  return rule?.allocation
}

function cumulativePreRespec(plan: StatPlan, level: number): StatAllocation {
  const total = zeroStats()
  for (let current = 2; current <= level; current += 1) {
    const allocation = allocationFor(plan.early, current)
    if (!allocation) throw new Error(`Missing early stat rule for level ${current}`)
    addStats(total, allocation)
  }
  return total
}

function cumulativePostRespec(plan: StatPlan, level: number): StatAllocation {
  const total = { ...plan.respecAllocation }
  for (let current = plan.respecLevel + 1; current <= level; current += 1) {
    const allocation = allocationFor(plan.late, current)
    if (!allocation) throw new Error(`Missing late stat rule for level ${current}`)
    addStats(total, allocation)
  }
  return total
}

function stepsTotal(steps: SkillStep[]): number {
  return steps.reduce((sum, step) => sum + (step.count ?? 1), 0)
}

function questPoints(steps: SkillStep[]): number {
  return steps
    .filter((step) => step.quest)
    .reduce((sum, step) => sum + (step.count ?? 1), 0)
}

function skillTotalsFrom(steps: SkillStep[]): Record<string, number> {
  const totals: Record<string, number> = {}
  for (const step of steps) {
    totals[step.skill] = (totals[step.skill] ?? 0) + (step.count ?? 1)
  }
  return totals
}

function resolveSkills(build: CharacterBuild, level: number): {
  skillPoints: LevelSkillPoints
  skillSteps: BuildLevelPage['skillSteps']
  skillTotals: Record<string, number>
  skillTotal: number
  respec?: BuildLevelPage['respec']
} {
  const plan = build.skillPlan
  const sources = sourceMapFor(build)
  const respec = level === plan.respecLevel

  if (level < plan.respecLevel) {
    const earnedSteps = plan.preRespec.filter((step) => step.level <= level)
    const newSteps = plan.preRespec.filter((step) => step.level === level)
    const skillTotals = skillTotalsFrom(earnedSteps)
    const skillTotal = Object.values(skillTotals).reduce((sum, value) => sum + value, 0)
    const questTotal = questPoints(earnedSteps)
    const levelUp = level >= 2 ? 1 : 0
    const quest = questPoints(newSteps)
    return {
      skillPoints: {
        levelUp,
        quest,
        newTotal: levelUp + quest,
        questTotal,
        totalAvailable: level - 1 + questTotal,
      },
      skillSteps: newSteps.map((step) => ({
        ...step,
        sources: resolveRefs(sources, step.sources),
      })),
      skillTotals,
      skillTotal,
    }
  }

  const earnedSteps = plan.postRespec.filter((step) => step.level <= level)
  const newSteps = plan.postRespec.filter((step) => step.level === level)
  const skillTotals = skillTotalsFrom(earnedSteps)
  const skillTotal = Object.values(skillTotals).reduce((sum, value) => sum + value, 0)
  const questTotal = questPoints(plan.preRespec)
  const levelUp = level >= 2 ? 1 : 0
  const quest = questPoints(newSteps)
  return {
    skillPoints: {
      levelUp,
      quest,
      newTotal: levelUp + quest,
      questTotal,
      totalAvailable: level - 1 + questTotal,
      ...(respec ? { respec: true, respecTotal: stepsTotal(newSteps) } : {}),
    },
    skillSteps: newSteps.map((step) => ({
      ...step,
      sources: resolveRefs(sources, step.sources),
    })),
    skillTotals,
    skillTotal,
    ...(respec
      ? {
          respec: {
            level: plan.respecLevel,
            totalPoints: stepsTotal(newSteps),
            note: plan.respecNote,
            sources: resolveRefs(sources, plan.respecSources),
          },
        }
      : {}),
  }
}

function resolveStats(build: CharacterBuild, level: number): {
  statPoints: LevelStatPoints
  statTotals: StatAllocation
  statRuleNote?: string
  ruleSources: ResolvedSourceRef[]
} {
  const plan = build.statPlan
  const sources = sourceMapFor(build)
  const respec = level === plan.respecLevel

  if (level < plan.respecLevel) {
    const allocation = level === 1 ? zeroStats() : allocationFor(plan.early, level)
    if (!allocation) throw new Error(`Missing early stat rule for level ${level}`)
    const rule = plan.early.find((entry) => level >= entry.fromLevel && level <= entry.toLevel)
    return {
      statPoints: { allocation, total: statsTotal(allocation) },
      statTotals: cumulativePreRespec(plan, level),
      ...(rule ? { statRuleNote: rule.description } : {}),
      ruleSources: resolveRefs(sources, rule?.sources ?? []),
    }
  }

  if (respec) {
    const allocation = allocationFor(plan.late, level)
    if (!allocation) throw new Error(`Missing late stat rule for respec level ${level}`)
    return {
      statPoints: {
        allocation,
        total: statsTotal(allocation),
        respec: true,
        respecTotal: statsTotal(plan.respecAllocation),
      },
      statTotals: { ...plan.respecAllocation },
      statRuleNote: plan.respecNote,
      ruleSources: [
        ...resolveRefs(sources, plan.respecSources),
        ...resolveRefs(
          sources,
          plan.late.find((entry) => level >= entry.fromLevel && level <= entry.toLevel)?.sources ?? [],
        ),
      ],
    }
  }

  const allocation = allocationFor(plan.late, level)
  if (!allocation) throw new Error(`Missing late stat rule for level ${level}`)
  const rule = plan.late.find((entry) => level >= entry.fromLevel && level <= entry.toLevel)
  return {
    statPoints: { allocation, total: statsTotal(allocation) },
    statTotals: cumulativePostRespec(plan, level),
    ...(rule ? { statRuleNote: rule.description } : {}),
    ruleSources: resolveRefs(sources, rule?.sources ?? []),
  }
}

export function resolveBuildLevel(build: CharacterBuild, level: number): BuildLevelPage {
  if (!Number.isInteger(level) || level < 1 || level > build.lastLevel) {
    throw new RangeError(`Build ${build.id} has no level page for ${level}`)
  }
  const sources = sourceMapFor(build)
  const skill = resolveSkills(build, level)
  const stat = resolveStats(build, level)

  const gear = build.milestones.gear
    .filter((entry) => entry.level === level)
    .map((entry) => ({ ...entry, sources: resolveRefs(sources, entry.sources) }))
  const shops = build.milestones.shops
    .filter((entry) => level >= entry.fromLevel && level <= entry.toLevel)
    .map((entry) => ({ ...entry, sources: resolveRefs(sources, entry.sources) }))
  const farms = build.milestones.farms
    .filter((entry) => level >= entry.fromLevel && level <= entry.toLevel)
    .map((entry) => ({ ...entry, sources: resolveRefs(sources, entry.sources) }))
  const quests = build.milestones.quests
    .filter((entry) => entry.level === level)
    .map((entry) => ({ ...entry, sources: resolveRefs(sources, entry.sources) }))
  const notes = build.milestones.notes
    .filter((entry) => entry.level === level)
    .map((entry) => ({ ...entry, sources: resolveRefs(sources, entry.sources) }))

  const pageSources: ResolvedSourceRef[] = []
  const seen = new Set<string>()
  collectSources(pageSources, seen, stat.ruleSources)
  if (skill.respec) collectSources(pageSources, seen, skill.respec.sources)
  collectSources(pageSources, seen, skill.skillSteps.flatMap((step) => step.sources))
  collectSources(pageSources, seen, gear.flatMap((item) => item.sources))
  collectSources(pageSources, seen, shops.flatMap((item) => item.sources))
  collectSources(pageSources, seen, farms.flatMap((item) => item.sources))
  collectSources(pageSources, seen, quests.flatMap((item) => item.sources))
  collectSources(pageSources, seen, notes.flatMap((item) => item.sources))

  return {
    buildId: build.id,
    buildName: build.name,
    classId: build.classId,
    mode: build.mode,
    level,
    summary: build.summary,
    skillPoints: skill.skillPoints,
    skillSteps: skill.skillSteps,
    skillTotals: skill.skillTotals,
    skillTotal: skill.skillTotal,
    questPointScope: QUEST_POINT_SCOPE,
    statPoints: stat.statPoints,
    statTotals: stat.statTotals,
    ...(stat.statRuleNote ? { statRuleNote: stat.statRuleNote } : {}),
    statRequirementReminder: build.statPlan.requirementReminder,
    gear,
    shops,
    farms,
    quests,
    notes,
    sources: pageSources,
    ...(skill.respec ? { respec: skill.respec } : {}),
  }
}

function mapSourced<T extends { sources: SourceRef[] }>(
  sources: Map<string, BuildSource>,
  items: T[],
): Array<Omit<T, 'sources'> & { sources: ResolvedSourceRef[] }> {
  return items.map((item) => {
    const { sources: refs, ...rest } = item
    return {
      ...rest,
      sources: resolveRefs(sources, refs),
    } as Omit<T, 'sources'> & { sources: ResolvedSourceRef[] }
  })
}

function mapGearSlots(
  sources: Map<string, BuildSource>,
  slots: CharacterBuild['endgame']['gear'],
) {
  return slots.map((gearSlot) => ({
    ...gearSlot,
    options: mapSourced(sources, gearSlot.options),
  }))
}

export function resolveBuildEndgame(build: CharacterBuild): BuildEndgamePage {
  const sources = sourceMapFor(build)
  const endgame = build.endgame
  const resolved: ResolvedBuildEndgame = {
    summary: endgame.summary,
    summarySources: resolveRefs(sources, endgame.summarySources),
    skillPlan: {
      ...endgame.skillPlan,
      sources: resolveRefs(sources, endgame.skillPlan.sources),
    },
    statTargets: mapSourced(sources, endgame.statTargets),
    gear: mapGearSlots(sources, endgame.gear),
    mercenary: {
      ...endgame.mercenary,
      sources: resolveRefs(sources, endgame.mercenary.sources),
      gear: mapGearSlots(sources, endgame.mercenary.gear),
    },
    breakpoints: mapSourced(sources, endgame.breakpoints),
    farmingSpots: mapSourced(sources, endgame.farmingSpots),
    notes: mapSourced(sources, endgame.notes),
  }

  const pageSources: ResolvedSourceRef[] = []
  const seen = new Set<string>()
  collectSources(pageSources, seen, resolved.summarySources)
  collectSources(pageSources, seen, resolved.skillPlan.sources)
  collectSources(pageSources, seen, resolved.statTargets.flatMap((item) => item.sources))
  collectSources(
    pageSources,
    seen,
    resolved.gear.flatMap((item) => item.options.flatMap((option) => option.sources)),
  )
  collectSources(pageSources, seen, resolved.mercenary.sources)
  collectSources(
    pageSources,
    seen,
    resolved.mercenary.gear.flatMap((item) => item.options.flatMap((option) => option.sources)),
  )
  collectSources(pageSources, seen, resolved.breakpoints.flatMap((item) => item.sources))
  collectSources(pageSources, seen, resolved.farmingSpots.flatMap((item) => item.sources))
  collectSources(pageSources, seen, resolved.notes.flatMap((item) => item.sources))

  return {
    buildId: build.id,
    buildName: build.name,
    classId: build.classId,
    mode: build.mode,
    questPointScope: QUEST_POINT_SCOPE,
    endgame: resolved,
    sources: pageSources,
  }
}
