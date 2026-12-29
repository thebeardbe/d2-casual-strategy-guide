import type { VersionId } from '../../lib/version'
import type { CharacterBuild } from './types'
import { javazonSc } from './javazon-sc'
import { trapsinSc } from './trapsin-sc'
import { trapsinHc } from './trapsin-hc'
import { warcryBarbarianSc } from './warcry-barbarian-sc'
import { windDruidSc } from './wind-druid-sc'
import { summonNecromancerSc } from './summon-necromancer-sc'
import { zealotPaladinSc } from './zealot-paladin-sc'
import { blizzardSorceressSc } from './blizzard-sorceress-sc'
import { abyssWarlockSc } from './abyss-warlock-sc'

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
export { ITEM_REQUIREMENTS, D2DATA_SOURCE_URL } from './itemRequirements'
export { CLASS_BASE_STATS } from './classBaseStats'

export const BUILDS: CharacterBuild[] = [
  javazonSc,
  trapsinSc,
  trapsinHc,
  warcryBarbarianSc,
  windDruidSc,
  summonNecromancerSc,
  zealotPaladinSc,
  blizzardSorceressSc,
  abyssWarlockSc,
]

export function findBuildById(id: string): CharacterBuild | undefined {
  const lower = id.toLowerCase()
  return BUILDS.find((build) => build.id === lower)
}

export function buildsForVersion(version: VersionId): CharacterBuild[] {
  return BUILDS.filter((build) => build.versions.includes(version))
}
