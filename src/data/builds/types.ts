import type { VersionId } from '../../lib/version'
import type { ClassId } from '../runes/types'
import type { GearGuide, GearPriority, ResolvedGearGuide, ResolvedGearPriority } from './gearGuideTypes'
export type { GearGuide, GearPriority, ResolvedGearGuide, ResolvedGearPriority } from './gearGuideTypes'
export type BuildMode = 'softcore' | 'hardcore'
export interface BuildPhase {
  id: string
  fromLevel: number
  toLevel: number
  title: string
  play: string[]
  wear: string[]
  lookFor: string[]
  derived?: boolean
  sources: SourceRef[]
}
export interface BuildOverview {
  why: string
  strengths: string[]
  goodToKnow: string[]
  sources: SourceRef[]
}
export type GearSlot =
  | 'weapon'
  | 'offhand'
  | 'helm'
  | 'body'
  | 'gloves'
  | 'belt'
  | 'boots'
  | 'amulet'
  | 'ring'
  | 'charms'
  | 'weapon-swap'
  | 'merc-weapon'
  | 'merc-armor'
  | 'merc-helm'
export type GearTier = 'budget' | 'mid' | 'best'
export type SkillTree = 'combat' | 'offensive' | 'defensive'
export type Difficulty = 'normal' | 'nightmare' | 'hell'

export interface BuildSource {
  id: string
  label: string
  url: string
  kind: 'video' | 'article'
  author?: string
  updated?: string
}
export interface SourceRef {
  sourceId: string
  /** Seconds into the video, omitted for articles. */
  at?: number
  /** Marks advice inferred from a stated general rule. */
  derived?: boolean
  note?: string
}
export interface ResolvedSourceRef {
  sourceId: string
  label: string
  url: string
  at?: number
  derived?: boolean
  note?: string
}
export interface StatAllocation {
  strength: number
  dexterity: number
  vitality: number
  energy: number
}
export interface SkillStep {
  level: number
  skill: string
  tree: SkillTree
  count?: number
  quest?: string
  note?: string
  derived?: boolean
  sources: SourceRef[]
}

export interface SkillPlan {
  preRespec: SkillStep[]
  respecLevel: number
  postRespec: SkillStep[]
  respecNote: string
  respecSources: SourceRef[]
}

export interface StatRule {
  id: string
  fromLevel: number
  toLevel: number
  allocation: StatAllocation
  description: string
  derived?: boolean
  sources: SourceRef[]
}

export interface StatRationale {
  stat: string
  why: string
  derived?: boolean
  sources: SourceRef[]
}

export interface StatPlan {
  statRationale: StatRationale[]
  early: StatRule[]
  respecLevel: number
  respecAllocation: StatAllocation
  respecNote: string
  respecSources: SourceRef[]
  late: StatRule[]
  requirementReminder: string[]
}

export interface GearMilestone {
  level: number
  slot: GearSlot
  item: string
  base?: string
  runewordId?: string
  runes?: string
  sockets?: number
  requirement: string
  requiredStrength?: number
  requiredDexterity?: number
  statCheck?: string
  optional?: boolean
  action?: string
  note?: string
  derived?: boolean
  sources: SourceRef[]
}

export interface ShopWindow {
  id: string
  fromLevel: number
  toLevel: number
  npc: string
  location: string
  difficulty: Difficulty
  what: string
  note?: string
  derived?: boolean
  sources: SourceRef[]
}

export interface FarmStop {
  id: string
  fromLevel: number
  toLevel: number
  name: string
  difficulty: Difficulty
  act: number
  target: string
  why: string
  players?: string
  starter?: boolean
  derived?: boolean
  note?: string
  sources: SourceRef[]
}

export interface QuestReminder {
  id: string
  level: number
  name: string
  act: number
  reward: string
  action: string
  derived?: boolean
  note?: string
  sources: SourceRef[]
}

export interface LevelNote {
  level: number
  title: string
  text: string
  derived?: boolean
  sources: SourceRef[]
}

export interface BuildMilestones {
  gear: GearMilestone[]
  shops: ShopWindow[]
  farms: FarmStop[]
  quests: QuestReminder[]
  notes: LevelNote[]
}

export interface EndgameGearOption {
  tier: GearTier
  item: string
  base?: string
  runewordId?: string
  sockets?: number
  why: string
  requirement: string
  requiredStrength?: number
  requiredDexterity?: number
  sources: SourceRef[]
}

export interface EndgameGearSlot {
  slot: GearSlot
  label: string
  options: EndgameGearOption[]
}

export interface EndgameSkillSummary {
  currentAt75: string
  finalTarget: string
  remaining: string
  differenceNote?: string
  sources: SourceRef[]
}

export interface EndgameStatTarget {
  stat: string
  target: string
  note: string
  sources: SourceRef[]
}

export interface MercenaryPlan {
  choice: string
  note: string
  differenceNote?: string
  sources: SourceRef[]
  gear: EndgameGearSlot[]
}

export interface Breakpoint {
  name: string
  target: string
  note: string
  sources: SourceRef[]
}

export interface EndgameNote {
  title: string
  text: string
  sources: SourceRef[]
}

export interface BuildEndgame {
  summary: string
  summarySources: SourceRef[]
  skillPlan: EndgameSkillSummary
  statTargets: EndgameStatTarget[]
  gear: EndgameGearSlot[]
  mercenary: MercenaryPlan
  breakpoints: Breakpoint[]
  farmingSpots: FarmStop[]
  notes: EndgameNote[]
}

export interface CharacterBuild {
  id: string
  name: string
  classId: ClassId
  mode: BuildMode
  versions: VersionId[]
  summary: string
  playstyleTags: string[]
  lastLevel: number
  overview: BuildOverview
  howToUse: string[]
  phases: BuildPhase[]
  gearGuide: GearGuide
  gearPriorities: GearPriority[]
  scepters: string[]
  scepterSources: SourceRef[]
  sources: BuildSource[]
  skillPlan: SkillPlan
  statPlan: StatPlan
  milestones: BuildMilestones
  endgame: BuildEndgame
}

export interface ResolvedSkillStep extends Omit<SkillStep, 'sources'> {
  sources: ResolvedSourceRef[]
}

export interface ResolvedGearMilestone extends Omit<GearMilestone, 'sources'> {
  sources: ResolvedSourceRef[]
}

export interface ResolvedShopWindow extends Omit<ShopWindow, 'sources'> {
  sources: ResolvedSourceRef[]
}

export interface ResolvedFarmStop extends Omit<FarmStop, 'sources'> {
  sources: ResolvedSourceRef[]
}

export interface ResolvedQuestReminder extends Omit<QuestReminder, 'sources'> {
  sources: ResolvedSourceRef[]
}

export interface ResolvedLevelNote extends Omit<LevelNote, 'sources'> {
  sources: ResolvedSourceRef[]
}

export interface ResolvedBuildPhase extends Omit<BuildPhase, 'sources'> {
  sources: ResolvedSourceRef[]
}
export interface ResolvedBuildOverview extends Omit<BuildOverview, 'sources'> {
  sources: ResolvedSourceRef[]
}

export interface LevelSkillPoints {
  levelUp: number
  quest: number
  newTotal: number
  questTotal: number
  totalAvailable: number
  questBreakdown: Array<{ quest: string; count: number }>
  respec?: boolean
  respecTotal?: number
}

export interface LevelStatPoints {
  allocation: StatAllocation
  total: number
  respec?: boolean
  respecTotal?: number
}

export interface BuildLevelPage {
  buildId: string
  buildName: string
  classId: ClassId
  mode: BuildMode
  level: number
  summary: string
  phase: ResolvedBuildPhase
  actions: string[]
  howToUse: string[]
  overview: ResolvedBuildOverview
  skillPoints: LevelSkillPoints
  skillSteps: ResolvedSkillStep[]
  skillTotals: Record<string, number>
  skillTotal: number
  statPoints: LevelStatPoints
  /** Stat points spent so far, excluding class base stats. */
  statTotals: StatAllocation
  baseStats: StatAllocation
  /** Class base stats plus stat points spent so far. */
  characterStats: StatAllocation
  statRuleNote?: string
  statRationale: ResolveSources<StatRationale>[]
  statRequirementReminder: string[]
  gear: ResolvedGearMilestone[]
  currentGear: ResolvedGearMilestone[]
  nextGear: ResolvedGearMilestone[]
  shops: ResolvedShopWindow[]
  farms: ResolvedFarmStop[]
  quests: ResolvedQuestReminder[]
  notes: ResolvedLevelNote[]
  gearGuide: ResolvedGearGuide
  gearPriorities: ResolvedGearPriority[]
  scepters: string[]
  scepterSources: ResolvedSourceRef[]
  sources: ResolvedSourceRef[]
  respec?: {
    level: number
    totalPoints: number
    note: string
    sources: ResolvedSourceRef[]
  }
}

type ResolveSources<T> = T extends SourceRef
  ? ResolvedSourceRef
  : T extends (infer U)[]
    ? ResolveSources<U>[]
    : T extends object
      ? { [K in keyof T]: ResolveSources<T[K]> }
      : T

export type ResolvedBuildEndgame = ResolveSources<BuildEndgame>
export interface BuildEndgamePage {
  buildId: string
  buildName: string
  classId: ClassId
  mode: BuildMode
  howToUse: string[]
  endgame: ResolvedBuildEndgame
  gearGuide: ResolvedGearGuide
  gearPriorities: ResolvedGearPriority[]
  scepters: string[]
  scepterSources: ResolvedSourceRef[]
  sources: ResolvedSourceRef[]
}
