import type {
  BuildEndgamePage,
  CharacterBuild,
  ResolvedBuildEndgame,
  ResolvedBuildOverview,
  ResolvedSourceRef,
  SourceRef,
} from './types'
import {
  collectSources,
  resolveGearGuide,
  resolveRefs,
  sourceMapFor,
} from './resolveShared'
import { QUEST_POINT_SCOPE } from './questPointScope'

function mapSourced<T extends { sources: SourceRef[] }>(
  sources: ReturnType<typeof sourceMapFor>,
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
  sources: ReturnType<typeof sourceMapFor>,
  slots: CharacterBuild['endgame']['gear'],
) {
  return slots.map((gearSlot) => ({
    ...gearSlot,
    options: mapSourced(sources, gearSlot.options),
  }))
}

export function resolveBuildOverview(build: CharacterBuild): ResolvedBuildOverview {
  const sources = sourceMapFor(build)
  return {
    why: build.overview.why,
    strengths: [...build.overview.strengths],
    goodToKnow: [...build.overview.goodToKnow],
    sources: resolveRefs(sources, build.overview.sources),
  }
}

export function resolveBuildEndgame(build: CharacterBuild): BuildEndgamePage {
  const sources = sourceMapFor(build)
  const gearGuide = resolveGearGuide(build)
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
  collectSources(pageSources, seen, gearGuide.gearPriorities.flatMap((item) => item.sources))
  collectSources(pageSources, seen, gearGuide.scepterSources)

  return {
    buildId: build.id,
    buildName: build.name,
    classId: build.classId,
    mode: build.mode,
    questPointScope: QUEST_POINT_SCOPE,
    endgame: resolved,
    gearPriorities: gearGuide.gearPriorities,
    scepters: gearGuide.scepters,
    scepterSources: gearGuide.scepterSources,
    sources: pageSources,
  }
}
