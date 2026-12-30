import type {
  BuildLevelPage,
  CharacterBuild,
  GearMilestone,
  LevelSkillPoints,
  LevelStatPoints,
  ResolvedBuildPhase,
  ResolvedGearMilestone,
  ResolvedSourceRef,
  SkillStep,
  StatAllocation,
  StatPlan,
} from './types'
import {
  addStats,
  allocationFor,
  collectSources,
  resolveGearGuide,
  resolveRefs,
  sourceMapFor,
  statsTotal,
  zeroStats,
} from './resolveShared'
import { baseStatsFor } from './classBaseStats'
import { buildActions } from './levelActions'
import { statCheckFor } from './gearStatCheck'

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

function statPointsAt(build: CharacterBuild, level: number): StatAllocation {
  const plan = build.statPlan
  if (level < plan.respecLevel) return cumulativePreRespec(plan, level)
  if (level === plan.respecLevel) return { ...plan.respecAllocation }
  return cumulativePostRespec(plan, level)
}

function characterStatsAt(build: CharacterBuild, level: number): StatAllocation {
  const total = baseStatsFor(build.classId)
  addStats(total, statPointsAt(build, level))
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

function questBreakdownFrom(steps: SkillStep[]): Array<{ quest: string; count: number }> {
  const grouped: Array<{ quest: string; count: number }> = []
  for (const step of steps) {
    if (!step.quest) continue
    const count = step.count ?? 1
    const existing = grouped.find((entry) => entry.quest === step.quest)
    if (existing) existing.count += count
    else grouped.push({ quest: step.quest, count })
  }
  return grouped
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
    const questBreakdown = questBreakdownFrom(earnedSteps)
    const levelUp = level >= 2 ? 1 : 0
    const quest = questPoints(newSteps)
    return {
      skillPoints: {
        levelUp,
        quest,
        newTotal: levelUp + quest,
        questTotal,
        totalAvailable: level - 1 + questTotal,
        questBreakdown,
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
  const preQuestSteps = plan.preRespec.filter((step) => step.quest)
  const preQuestIds = new Set(preQuestSteps.map((step) => step.quest))
  const postQuestSteps = earnedSteps.filter(
    (step) => step.quest && !preQuestIds.has(step.quest),
  )
  const questTotal = questPoints(preQuestSteps) + questPoints(postQuestSteps)
  const questBreakdown = questBreakdownFrom([...preQuestSteps, ...postQuestSteps])
  const levelUp = level >= 2 ? 1 : 0
  const quest = questPoints(newSteps)
  return {
    skillPoints: {
      levelUp,
      quest,
      newTotal: levelUp + quest,
      questTotal,
      totalAvailable: level - 1 + questTotal,
      questBreakdown,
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
    const rules = plan.early.filter((entry) => level >= entry.fromLevel && level <= entry.toLevel)
    const ruleNote = rules.map((entry) => entry.description).join(' ')
    return {
      statPoints: { allocation, total: statsTotal(allocation) },
      statTotals: cumulativePreRespec(plan, level),
      ...(ruleNote ? { statRuleNote: ruleNote } : {}),
      ruleSources: resolveRefs(sources, rules.flatMap((entry) => entry.sources)),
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

function resolveGearEntry(
  build: CharacterBuild,
  entry: GearMilestone,
  sources: ReturnType<typeof sourceMapFor>,
): ResolvedGearMilestone {
  const stats = characterStatsAt(build, entry.level)
  return {
    ...entry,
    sources: resolveRefs(sources, entry.sources),
    statCheck: entry.statCheck ?? statCheckFor(entry, entry.level, stats),
  }
}

function resolvePhase(build: CharacterBuild, level: number, sources: ReturnType<typeof sourceMapFor>): ResolvedBuildPhase {
  const phase = build.phases.find((entry) => level >= entry.fromLevel && level <= entry.toLevel)
  if (!phase) throw new Error(`No phase covers level ${level} of ${build.id}`)
  return { ...phase, sources: resolveRefs(sources, phase.sources) }
}

export function resolveBuildPhases(build: CharacterBuild): ResolvedBuildPhase[] {
  const sources = sourceMapFor(build)
  return build.phases.map((phase) => ({
    ...phase,
    sources: resolveRefs(sources, phase.sources),
  }))
}

function collectPageGear(
  build: CharacterBuild,
  level: number,
  sources: ReturnType<typeof sourceMapFor>,
): { gear: ResolvedGearMilestone[]; currentGear: ResolvedGearMilestone[]; nextGear: ResolvedGearMilestone[] } {
  const sorted = [...build.milestones.gear].sort((a, b) => a.level - b.level)
  const gear = sorted
    .filter((entry) => entry.level === level)
    .map((entry) => resolveGearEntry(build, entry, sources))
  const latestBySlot = new Map<string, GearMilestone>()
  for (const entry of sorted) {
    if (entry.level <= level) latestBySlot.set(entry.slot, entry)
  }
  const currentGear = [...latestBySlot.values()].map((entry) =>
    resolveGearEntry(build, entry, sources),
  )
  const nextGear = sorted
    .filter((entry) => entry.level > level)
    .slice(0, 2)
    .map((entry) => resolveGearEntry(build, entry, sources))
  return { gear, currentGear, nextGear }
}

export function resolveBuildLevel(build: CharacterBuild, level: number): BuildLevelPage {
  if (!Number.isInteger(level) || level < 1 || level > build.lastLevel) {
    throw new RangeError(`Build ${build.id} has no level page for ${level}`)
  }
  const sources = sourceMapFor(build)
  const skill = resolveSkills(build, level)
  const stat = resolveStats(build, level)
  const gearSet = collectPageGear(build, level, sources)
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
  const phase = resolvePhase(build, level, sources)
  const gearGuide = resolveGearGuide(build)
  const overview = {
    ...build.overview,
    sources: resolveRefs(sources, build.overview.sources),
  }
  const statRationale = build.statPlan.statRationale.map((item) => ({
    ...item,
    sources: resolveRefs(sources, item.sources),
  }))
  const baseStats = baseStatsFor(build.classId)
  const characterStats = { ...baseStats }
  addStats(characterStats, stat.statTotals)
  const actions = buildActions(
    level,
    skill,
    stat,
    build.milestones.gear.filter((entry) => entry.level === level),
    quests,
    { classId: build.classId, mode: build.mode },
  )

  const pageSources: ResolvedSourceRef[] = []
  const seen = new Set<string>()
  collectSources(pageSources, seen, overview.sources)
  collectSources(pageSources, seen, phase.sources)
  collectSources(pageSources, seen, stat.ruleSources)
  collectSources(pageSources, seen, statRationale.flatMap((item) => item.sources))
  if (skill.respec) collectSources(pageSources, seen, skill.respec.sources)
  collectSources(pageSources, seen, skill.skillSteps.flatMap((step) => step.sources))
  collectSources(pageSources, seen, gearSet.gear.flatMap((item) => item.sources))
  collectSources(pageSources, seen, gearSet.currentGear.flatMap((item) => item.sources))
  collectSources(pageSources, seen, gearSet.nextGear.flatMap((item) => item.sources))
  collectSources(pageSources, seen, shops.flatMap((item) => item.sources))
  collectSources(pageSources, seen, farms.flatMap((item) => item.sources))
  collectSources(pageSources, seen, quests.flatMap((item) => item.sources))
  collectSources(pageSources, seen, notes.flatMap((item) => item.sources))
  collectSources(pageSources, seen, gearGuide.gearGuide.priorities.flatMap((item) => item.sources))
  collectSources(pageSources, seen, gearGuide.gearGuide.keepSources)

  return {
    buildId: build.id,
    buildName: build.name,
    classId: build.classId,
    mode: build.mode,
    level,
    summary: build.summary,
    phase,
    actions,
    howToUse: [...build.howToUse],
    overview,
    skillPoints: skill.skillPoints,
    skillSteps: skill.skillSteps,
    skillTotals: skill.skillTotals,
    skillTotal: skill.skillTotal,
    statPoints: stat.statPoints,
    statTotals: stat.statTotals,
    baseStats,
    characterStats,
    ...(stat.statRuleNote ? { statRuleNote: stat.statRuleNote } : {}),
    statRationale,
    statRequirementReminder: [...build.statPlan.requirementReminder],
    gear: gearSet.gear,
    currentGear: gearSet.currentGear,
    nextGear: gearSet.nextGear,
    shops,
    farms,
    quests,
    notes,
    gearGuide: gearGuide.gearGuide,
    gearPriorities: gearGuide.gearPriorities,
    scepters: gearGuide.scepters,
    scepterSources: gearGuide.scepterSources,
    sources: pageSources,
    ...(skill.respec ? { respec: skill.respec } : {}),
  }
}
