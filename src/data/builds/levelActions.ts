import type { BuildLevelPage, BuildMode, GearMilestone, StatAllocation } from './types'
import type { ClassId } from '../runes/types'
import { CLASS_LABELS } from '../runes/classes'

const STAT_LABELS: Record<keyof StatAllocation, string> = {
  strength: 'Strength',
  dexterity: 'Dexterity',
  vitality: 'Vitality',
  energy: 'Energy',
}

const QUEST_LABELS: Record<string, string> = {
  'den-of-evil': 'Den of Evil',
  radament: 'Radament',
  izual: 'Izual',
}

interface GroupedSkill {
  skill: string
  count: number
  quest?: string
}

export function questLabel(quest: string): string {
  return QUEST_LABELS[quest] ?? quest
}

export function questPointStatement(skill: string, quest: string, count = 1): string {
  const label = questLabel(quest)
  if (count === 2) return `Put both ${label} quest points into ${skill}.`
  if (count > 1) return `Put ${count} ${label} quest points into ${skill}.`
  return `Put the ${label} quest point into ${skill}.`
}

function questBreakdown(steps: BuildLevelPage['skillSteps']): string {
  const grouped: Array<{ label: string; count: number }> = []
  for (const step of steps) {
    if (!step.quest) continue
    const label = questLabel(step.quest)
    const count = step.count ?? 1
    const existing = grouped.find((entry) => entry.label === label)
    if (existing) existing.count += count
    else grouped.push({ label, count })
  }
  return grouped.map((entry) => `${entry.count} from ${entry.label}`).join(' and ')
}

export function skillPointSummary(
  page: Pick<BuildLevelPage, 'respec' | 'skillPoints' | 'skillSteps' | 'skillTotal' | 'level'>,
): string {
  if (page.respec) {
    return `${page.respec.totalPoints} skill points at the level ${page.respec.level} respec, ${page.skillTotal} spent so far.`
  }
  const total = page.skillPoints.newTotal
  if (total === 0) return `No skill points at level ${page.level} yet.`
  const pointWord = total === 1 ? 'point' : 'points'
  if (page.skillPoints.quest > 0) {
    const parts: string[] = []
    if (page.skillPoints.levelUp > 0) {
      const levelUp = page.skillPoints.levelUp
      parts.push(`${levelUp} level-up ${levelUp === 1 ? 'point' : 'points'}`)
    }
    parts.push(questBreakdown(page.skillSteps))
    return `${total} skill ${pointWord} this level: ${parts.join(' and ')}. ${page.skillTotal} spent so far.`
  }
  return `${total} skill ${pointWord} this level, ${page.skillTotal} spent so far.`
}

function groupedSkills(steps: BuildLevelPage['skillSteps']): GroupedSkill[] {
  const grouped: GroupedSkill[] = []
  for (const step of steps) {
    const count = step.count ?? 1
    const existing = grouped.find(
      (entry) => entry.skill === step.skill && entry.quest === step.quest,
    )
    if (existing) existing.count += count
    else {
      grouped.push({
        skill: step.skill,
        count,
        ...(step.quest ? { quest: step.quest } : {}),
      })
    }
  }
  return grouped
}

function formatAllocation(allocation: StatAllocation): string {
  const entries = (Object.keys(STAT_LABELS) as Array<keyof StatAllocation>)
    .map((key) => ({ key, value: allocation[key], label: STAT_LABELS[key] }))
    .filter((entry) => entry.value > 0)
    .sort((a, b) => b.value - a.value)
  if (entries.length === 0) return 'no points'
  return entries.map((entry, index) => {
    const suffix = index === 0 ? ' points into ' : ' into '
    return `${entry.value}${suffix}${entry.label}`
  }).join(' and ')
}

function skillActions(skill: { respec?: BuildLevelPage['respec']; skillSteps: BuildLevelPage['skillSteps'] }): string[] {
  if (skill.respec) {
    const grouped = groupedSkills(skill.skillSteps)
    const summary = grouped.map((entry) => `${entry.skill} ${entry.count}`).join(', ')
    return [`Use the free Akara respec to reallocate ${skill.respec.totalPoints} skill points: ${summary}.`]
  }
  return groupedSkills(skill.skillSteps).map((entry) => {
    if (entry.quest) return questPointStatement(entry.skill, entry.quest, entry.count)
    const pointWord = entry.count === 1 ? 'point' : 'points'
    return `Put ${entry.count} skill ${pointWord} into ${entry.skill}.`
  })
}

function statActions(stat: { statPoints: BuildLevelPage['statPoints']; statTotals: StatAllocation }): string[] {
  if (stat.statPoints.respec && stat.statPoints.respecTotal !== undefined) {
    return [
      `Use the free respec to reallocate ${stat.statPoints.respecTotal} stat points: ${formatAllocation(stat.statTotals)}.`,
    ]
  }
  const entries = (Object.keys(STAT_LABELS) as Array<keyof StatAllocation>)
    .map((key) => ({ value: stat.statPoints.allocation[key], label: STAT_LABELS[key] }))
    .filter((entry) => entry.value > 0)
    .sort((a, b) => b.value - a.value)
  if (entries.length === 0) return []
  if (entries.length === 1) {
    const entry = entries[0]
    if (entry.value === 5) return [`Put all 5 stat points into ${entry.label}.`]
    return [`Put ${entry.value} stat ${entry.value === 1 ? 'point' : 'points'} into ${entry.label}.`]
  }
  const text = entries
    .map((entry, index) => `${entry.value}${index === 0 ? ' points into ' : ' into '}${entry.label}`)
    .join(' and ')
  return [`Put ${text}.`]
}

function alternativeItemText(item: string): string | undefined {
  if (!/\(or\b|\bor\b/i.test(item)) return undefined
  return item
    .replace(/\s*\(or\s+(.+?)\)$/i, ' or $1')
    .replace(/\s+Paladin shield$/i, '')
    .trim()
}

function gearAction(entry: GearMilestone): string {
  const alternative = alternativeItemText(entry.item)
  let text: string
  if (entry.action) {
    text = entry.action
  } else if (alternative) {
    if (/paladin shield/i.test(entry.base ?? '') && /shield/i.test(entry.item)) {
      text = `Get ${alternative} in a Paladin shield and equip it.`
    } else {
      text = `Get ${alternative}${alternative.endsWith('.') ? '' : '.'}`
    }
  } else if (entry.runewordId) {
    const runes = entry.runes ? ` (${entry.runes})` : ''
    text = `Make ${entry.item} in a ${entry.base ?? 'base'}${runes} and equip it.`
  } else if (entry.base) {
    text = `Equip ${entry.item} in a ${entry.base}.`
  } else {
    text = `Equip ${entry.item}.`
  }
  return entry.optional ? `Optional: ${text}` : text
}

function gearActions(gear: GearMilestone[]): string[] {
  return gear.map(gearAction)
}

function isAkaraRespecQuest(quest: BuildLevelPage['quests'][number]): boolean {
  return /akara[-_\s]?respec/i.test(quest.id) || /akara\s+respec/i.test(quest.name)
}

function questActions(
  quests: BuildLevelPage['quests'],
  skillSteps: BuildLevelPage['skillSteps'],
  hasRespec: boolean,
): string[] {
  return quests
    .filter(
      (quest) =>
        !(hasRespec && isAkaraRespecQuest(quest)) &&
        !skillSteps.some(
          (step) =>
            step.quest && (step.quest === quest.id || quest.id.endsWith(`-${step.quest}`)),
        ),
    )
    .map((quest) => `Complete ${quest.name} in Act ${quest.act}: ${quest.action}`)
}

const MODE_LABELS: Record<BuildMode, string> = {
  softcore: 'Softcore',
  hardcore: 'Hardcore',
}

export function buildActions(
  level: number,
  skill: { respec?: BuildLevelPage['respec']; skillSteps: BuildLevelPage['skillSteps'] },
  stat: { statPoints: BuildLevelPage['statPoints']; statTotals: StatAllocation },
  gear: GearMilestone[],
  quests: BuildLevelPage['quests'],
  build: { classId: ClassId; mode: BuildMode } = { classId: 'paladin', mode: 'softcore' },
): string[] {
  const actions: string[] = []
  if (level === 1) {
    actions.push(
      `Create the ${CLASS_LABELS[build.classId]} on ${MODE_LABELS[build.mode]} and Normal, start Act 1 and clear the Den of Evil.`,
    )
  }
  actions.push(...skillActions(skill))
  actions.push(...statActions(stat))
  actions.push(...gearActions(gear))
  actions.push(...questActions(quests, skill.skillSteps, Boolean(skill.respec)))
  return actions
}

