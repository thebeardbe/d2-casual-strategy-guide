import type { SkillPlan, SkillStep, SkillTree, SourceRef } from '../types'
import { SOURCE, src, ts } from './sources'

const guide = (minutes: number, seconds: number): SourceRef => src(SOURCE.kickGuide, ts(minutes, seconds))
const maxroll = (): SourceRef => src(SOURCE.maxrollKicksin)
const leveling = (): SourceRef => src(SOURCE.maxrollLeveling)
const d2data = (): SourceRef => src(SOURCE.d2data)

interface StepOptions {
  count?: number
  quest?: string
  note?: string
  derived?: boolean
  sources: SourceRef[]
}

function steps(
  from: number,
  to: number,
  skill: string,
  tree: SkillTree,
  options: StepOptions,
): SkillStep[] {
  const out: SkillStep[] = []
  for (let level = from; level <= to; level += 1) {
    out.push({
      level,
      skill,
      tree,
      ...(options.count !== undefined ? { count: options.count } : {}),
      ...(options.quest ? { quest: options.quest } : {}),
      ...(options.note ? { note: options.note } : {}),
      ...(options.derived ? { derived: true } : {}),
      sources: options.sources,
    })
  }
  return out
}

const kickSources = [leveling(), d2data()]
const boomSources = [guide(2, 54), leveling(), d2data()]
const fadeSources = [maxroll(), guide(14, 15), d2data()]
const prereqSources = [maxroll(), d2data()]
const trapSources = [maxroll(), guide(2, 1), d2data()]

export const SKILL_PLAN: SkillPlan = {
  preRespec: [
    {
      level: 2,
      skill: 'Dragon Talon',
      tree: 'combat',
      note: 'Dragon Talon unlocks at level 1 and is your main kick for the whole game.',
      sources: kickSources,
    },
    ...steps(3, 4, 'Dragon Talon', 'combat', { sources: kickSources }),
    {
      level: 5,
      skill: 'Dragon Talon',
      tree: 'combat',
      note: 'Keep raising Dragon Talon; your damage comes from boots.',
      sources: kickSources,
    },
    {
      level: 5,
      skill: 'Dragon Talon',
      tree: 'combat',
      quest: 'den-of-evil',
      derived: true,
      note: 'The Den of Evil point goes into Dragon Talon.',
      sources: [guide(2, 49), d2data()],
    },
    {
      level: 6,
      skill: 'Claw Mastery',
      tree: 'defensive',
      derived: true,
      note: 'One point unlocks Burst of Speed, Fade and Venom through the Shadow tree.',
      sources: prereqSources,
    },
    {
      level: 7,
      skill: 'Burst of Speed',
      tree: 'defensive',
      note: 'Burst of Speed raises run and attack speed while leveling.',
      sources: boomSources,
    },
    ...steps(8, 10, 'Burst of Speed', 'defensive', { sources: boomSources }),
    ...steps(11, 14, 'Dragon Talon', 'combat', { sources: kickSources }),
    {
      level: 14,
      skill: 'Dragon Talon',
      tree: 'combat',
      quest: 'radament',
      derived: true,
      note: 'The Radament point goes into Dragon Talon.',
      sources: [leveling(), d2data()],
    },
    ...steps(15, 19, 'Dragon Talon', 'combat', { sources: kickSources }),
    ...steps(20, 23, 'Dragon Talon', 'combat', { sources: kickSources }),
    {
      level: 24,
      skill: 'Dragon Talon',
      tree: 'combat',
      note: 'Dragon Talon reaches 20 at level 24.',
      sources: kickSources,
    },
    {
      level: 25,
      skill: 'Fade',
      tree: 'defensive',
      note: 'Fade unlocks at 18 and needs Burst of Speed; it gives resistances and damage reduction.',
      sources: fadeSources,
    },
    {
      level: 25,
      skill: 'Fade',
      tree: 'defensive',
      quest: 'izual',
      count: 2,
      derived: true,
      note: 'Both Izual points go into Fade before Diablo.',
      sources: [fadeSources[0], leveling(), d2data()],
    },
    {
      level: 26,
      skill: 'Psychic Hammer',
      tree: 'defensive',
      derived: true,
      note: 'One point unlocks Cloak of Shadows.',
      sources: prereqSources,
    },
    {
      level: 27,
      skill: 'Cloak of Shadows',
      tree: 'defensive',
      note: 'Blind packs and lower their defense; one point is enough.',
      sources: [maxroll(), d2data()],
    },
    {
      level: 28,
      skill: 'Mind Blast',
      tree: 'defensive',
      note: 'Stun or convert packs; one point is your core crowd control.',
      sources: [maxroll(), d2data()],
    },
    {
      level: 29,
      skill: 'Dragon Claw',
      tree: 'combat',
      derived: true,
      note: 'One point unlocks Dragon Tail.',
      sources: prereqSources,
    },
    {
      level: 30,
      skill: 'Dragon Tail',
      tree: 'combat',
      derived: true,
      note: 'One point unlocks Dragon Flight.',
      sources: prereqSources,
    },
    {
      level: 31,
      skill: 'Dragon Flight',
      tree: 'combat',
      note: 'One point gives you a kick that teleports to the target and closes gaps.',
      sources: [guide(3, 17), maxroll(), d2data()],
    },
    ...steps(32, 35, 'Fade', 'defensive', { sources: fadeSources }),
    {
      level: 36,
      skill: 'Fire Blast',
      tree: 'offensive',
      derived: true,
      note: 'One point starts the Death Sentry prerequisite chain.',
      sources: trapSources,
    },
    {
      level: 37,
      skill: 'Shock Web',
      tree: 'offensive',
      derived: true,
      note: 'One point unlocks Charged Bolt Sentry.',
      sources: trapSources,
    },
    {
      level: 38,
      skill: 'Charged Bolt Sentry',
      tree: 'offensive',
      derived: true,
      note: 'One point unlocks Lightning Sentry.',
      sources: trapSources,
    },
    {
      level: 39,
      skill: 'Lightning Sentry',
      tree: 'offensive',
      derived: true,
      note: 'One point unlocks Death Sentry.',
      sources: trapSources,
    },
    {
      level: 40,
      skill: 'Death Sentry',
      tree: 'offensive',
      note: 'Death Sentry is online at 40; let it blow up corpses while you kick.',
      sources: [guide(2, 1), maxroll(), d2data()],
    },
    ...steps(41, 52, 'Fade', 'defensive', { sources: fadeSources }),
    {
      level: 53,
      skill: 'Fade',
      tree: 'defensive',
      note: 'Fade reaches 20 at level 53.',
      sources: fadeSources,
    },
    {
      level: 54,
      skill: 'Venom',
      tree: 'defensive',
      note: 'Venom adds poison damage to kicks; it does not show on the character screen.',
      sources: [guide(1, 39), maxroll(), d2data()],
    },
    ...steps(55, 73, 'Venom', 'defensive', { sources: [guide(1, 39), maxroll(), d2data()] }),
    ...steps(74, 75, 'Death Sentry', 'offensive', { sources: trapSources }),
  ],
  respecLevel: 75,
  postRespec: [
    {
      level: 75,
      skill: 'Dragon Talon',
      tree: 'combat',
      count: 20,
      derived: true,
      note: 'Main kick; maxed first in the Maxroll order.',
      sources: [maxroll(), d2data()],
    },
    {
      level: 75,
      skill: 'Fade',
      tree: 'defensive',
      count: 20,
      derived: true,
      note: 'Second max in the Maxroll order for resistances and damage reduction.',
      sources: [maxroll(), d2data()],
    },
    {
      level: 75,
      skill: 'Venom',
      tree: 'defensive',
      count: 20,
      derived: true,
      note: 'Third max in the Maxroll order; its poison damage is added to kicks.',
      sources: [maxroll(), guide(1, 39), d2data()],
    },
    {
      level: 75,
      skill: 'Death Sentry',
      tree: 'offensive',
      count: 6,
      derived: true,
      note: 'Fourth max; the 8 Nightmare and Hell quest points take this from 6 to 14.',
      sources: [maxroll(), guide(2, 1), d2data()],
    },
    {
      level: 75,
      skill: 'Burst of Speed',
      tree: 'defensive',
      count: 1,
      derived: true,
      note: 'One point stays on the printed list; Fade is the endgame buff.',
      sources: [maxroll(), d2data()],
    },
    {
      level: 75,
      skill: 'Cloak of Shadows',
      tree: 'defensive',
      count: 1,
      derived: true,
      note: 'Blind packs and lower defense; one point is enough.',
      sources: [maxroll(), d2data()],
    },
    {
      level: 75,
      skill: 'Mind Blast',
      tree: 'defensive',
      count: 1,
      derived: true,
      note: 'Stun or convert packs; one point is the crowd control tool.',
      sources: [maxroll(), d2data()],
    },
    {
      level: 75,
      skill: 'Dragon Flight',
      tree: 'combat',
      count: 1,
      derived: true,
      note: 'Kick-teleport to close gaps.',
      sources: [maxroll(), guide(3, 17), d2data()],
    },
    {
      level: 75,
      skill: 'Claw Mastery',
      tree: 'defensive',
      count: 1,
      derived: true,
      note: 'Prerequisite for Burst of Speed and Fade; Maxroll leaves it off the printed list.',
      sources: [maxroll(), d2data()],
    },
    {
      level: 75,
      skill: 'Psychic Hammer',
      tree: 'defensive',
      count: 1,
      derived: true,
      note: 'Prerequisite for Cloak of Shadows and Mind Blast.',
      sources: [maxroll(), d2data()],
    },
    {
      level: 75,
      skill: 'Dragon Claw',
      tree: 'combat',
      count: 1,
      derived: true,
      note: 'Prerequisite for Dragon Tail and Dragon Flight.',
      sources: [maxroll(), d2data()],
    },
    {
      level: 75,
      skill: 'Dragon Tail',
      tree: 'combat',
      count: 1,
      derived: true,
      note: 'Prerequisite for Dragon Flight.',
      sources: [maxroll(), d2data()],
    },
    {
      level: 75,
      skill: 'Fire Blast',
      tree: 'offensive',
      count: 1,
      derived: true,
      note: 'First prerequisite in the Death Sentry trap chain.',
      sources: [maxroll(), d2data()],
    },
    {
      level: 75,
      skill: 'Shock Web',
      tree: 'offensive',
      count: 1,
      derived: true,
      note: 'Second prerequisite in the Death Sentry trap chain.',
      sources: [maxroll(), d2data()],
    },
    {
      level: 75,
      skill: 'Charged Bolt Sentry',
      tree: 'offensive',
      count: 1,
      derived: true,
      note: 'Third prerequisite in the Death Sentry trap chain.',
      sources: [maxroll(), d2data()],
    },
    {
      level: 75,
      skill: 'Lightning Sentry',
      tree: 'offensive',
      count: 1,
      derived: true,
      note: 'Final prerequisite before Death Sentry.',
      sources: [maxroll(), d2data()],
    },
  ],
  respecNote:
    "Optional at level 75: Akara's free respec trims Burst of Speed from 4 to 1 and moves those 3 points into Death Sentry. The 78 points are 74 level-up points plus the 4 Normal quest points, and include the one-point prerequisites Maxroll's printed list leaves out: Claw Mastery, Psychic Hammer, Dragon Claw, Dragon Tail and the four Death Sentry trap prerequisites. Skip the respec and keep the leveling tree if you prefer; both end at 78 points.",
  respecSources: [maxroll(), leveling(), guide(1, 28), d2data()],
}
