import type { BuildLevelPage, GearMilestone, StatAllocation } from './types'

const STAT_LABELS: Record<keyof StatAllocation, string> = {
  strength: 'Strength',
  dexterity: 'Dexterity',
  vitality: 'Vitality',
  energy: 'Energy',
}

function groupedSkills(steps: BuildLevelPage['skillSteps']): Array<{ skill: string; count: number }> {
  const grouped: Array<{ skill: string; count: number }> = []
  for (const step of steps) {
    const existing = grouped.find((entry) => entry.skill === step.skill)
    if (existing) existing.count += step.count ?? 1
    else grouped.push({ skill: step.skill, count: step.count ?? 1 })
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

function questActions(quests: BuildLevelPage['quests']): string[] {
  return quests.map((quest) => `Complete ${quest.name} in Act ${quest.act}: ${quest.action}`)
}

export function buildActions(
  level: number,
  skill: { respec?: BuildLevelPage['respec']; skillSteps: BuildLevelPage['skillSteps'] },
  stat: { statPoints: BuildLevelPage['statPoints']; statTotals: StatAllocation },
  gear: GearMilestone[],
  quests: BuildLevelPage['quests'],
): string[] {
  const actions: string[] = []
  if (level === 1) {
    actions.push('Create the Paladin on Softcore and Normal, start Act 1 and clear the Den of Evil.')
  }
  actions.push(...skillActions(skill))
  actions.push(...statActions(stat))
  actions.push(...gearActions(gear))
  actions.push(...questActions(quests))
  return actions
}

