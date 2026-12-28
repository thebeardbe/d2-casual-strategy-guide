import type { VersionId } from '../../lib/version'
import type { CharacterBuild } from './types'
import { zealotPaladinSc } from './zealot-paladin-sc'

export type {
  BuildEndgamePage,
  BuildLevelPage,
  CharacterBuild,
  GearPriority,
  ResolvedBuildOverview,
  ResolvedGearPriority,
} from './types'
export { resolveBuildLevel, resolveBuildPhases } from './resolveLevel'
export { resolveBuildEndgame, resolveBuildOverview } from './resolveEndgame'
export { resolveGearGuide } from './resolveShared'
export { QUEST_POINT_SCOPE } from './questPointScope'
export { ITEM_REQUIREMENTS, D2DATA_SOURCE_URL } from './itemRequirements'
export { CLASS_BASE_STATS } from './classBaseStats'

export const BUILDS: CharacterBuild[] = [zealotPaladinSc]

export function findBuildById(id: string): CharacterBuild | undefined {
  const lower = id.toLowerCase()
  return BUILDS.find((build) => build.id === lower)
}

export function buildsForVersion(version: VersionId): CharacterBuild[] {
  return BUILDS.filter((build) => build.versions.includes(version))
}
