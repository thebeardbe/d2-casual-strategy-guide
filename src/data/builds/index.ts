import type { VersionId } from '../../lib/version'
import type { CharacterBuild } from './types'
import { chargedStrikeJavazonSc } from './charged-strike-javazon-sc'
import { elementalBowazonSc } from './elemental-bowazon-sc'
import { javazonSc } from './javazon-sc'
import { bowazonSc } from './bowazon-sc'
import { bladeAssassinSc } from './blade-assassin-sc'
import { kicksinAssassinSc } from './kicksin-assassin-sc'
import { martialArtsAssassinSc } from './martial-arts-assassin-sc'
import { trapsinSc } from './trapsin-sc'
import { trapsinHc } from './trapsin-hc'
import { frenzyBarbarianSc } from './frenzy-barbarian-sc'
import { throwBarbarianSc } from './throw-barbarian-sc'
import { warcryBarbarianSc } from './warcry-barbarian-sc'
import { whirlwindBarbarianSc } from './whirlwind-barbarian-sc'
import { fireDruidSc } from './fire-druid-sc'
import { furyDruidSc } from './fury-druid-sc'
import { summonDruidSc } from './summon-druid-sc'
import { windDruidSc } from './wind-druid-sc'
import { boneNecromancerSc } from './bone-necromancer-sc'
import { mageSummonNecromancerSc } from './mage-summon-necromancer-sc'
import { poisonNovaNecromancerSc } from './poison-nova-necromancer-sc'
import { summonNecromancerSc } from './summon-necromancer-sc'
import { fistOfHeavensPaladinSc } from './fist-of-heavens-paladin-sc'
import { hammerdinPaladinSc } from './hammerdin-paladin-sc'
import { smiterPaladinSc } from './smiter-paladin-sc'
import { zealotPaladinSc } from './zealot-paladin-sc'
import { blizzardSorceressSc } from './blizzard-sorceress-sc'
import { lightningSorceressSc } from './lightning-sorceress-sc'
import { meteorbSorceressSc } from './meteorb-sorceress-sc'
import { novaSorceressSc } from './nova-sorceress-sc'
import { abyssWarlockSc } from './abyss-warlock-sc'
import { bloodBoilWarlockSc } from './blood-boil-warlock-sc'
import { echoingStrikeWarlockSc } from './echoing-strike-warlock-sc'
import { summonerWarlockSc } from './summoner-warlock-sc'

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
  chargedStrikeJavazonSc,
  elementalBowazonSc,
  javazonSc,
  bowazonSc,
  bladeAssassinSc,
  kicksinAssassinSc,
  martialArtsAssassinSc,
  trapsinSc,
  trapsinHc,
  frenzyBarbarianSc,
  throwBarbarianSc,
  warcryBarbarianSc,
  whirlwindBarbarianSc,
  fireDruidSc,
  furyDruidSc,
  summonDruidSc,
  windDruidSc,
  boneNecromancerSc,
  mageSummonNecromancerSc,
  poisonNovaNecromancerSc,
  summonNecromancerSc,
  fistOfHeavensPaladinSc,
  hammerdinPaladinSc,
  smiterPaladinSc,
  zealotPaladinSc,
  blizzardSorceressSc,
  lightningSorceressSc,
  meteorbSorceressSc,
  novaSorceressSc,
  abyssWarlockSc,
  bloodBoilWarlockSc,
  echoingStrikeWarlockSc,
  summonerWarlockSc,
]

export function findBuildById(id: string): CharacterBuild | undefined {
  const lower = id.toLowerCase()
  return BUILDS.find((build) => build.id === lower)
}

export function buildsForVersion(version: VersionId): CharacterBuild[] {
  return BUILDS.filter((build) => build.versions.includes(version))
}
