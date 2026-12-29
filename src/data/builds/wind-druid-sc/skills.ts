import type { SkillPlan, SkillStep, SkillTree, SourceRef } from '../types'
import { SOURCE, src, ts } from './sources'

const leveling = (): SourceRef => src(SOURCE.maxrollLeveling)
const endgame = (): SourceRef => src(SOURCE.maxrollWind)
const fireOpener = (): SourceRef => src(SOURCE.normal, ts(2, 0))
const boulder = (): SourceRef => src(SOURCE.normal, ts(10, 40))
const respecGuide = (): SourceRef => src(SOURCE.nightmare, ts(23, 49))
const respecRotw = (): SourceRef => src(SOURCE.rotwNightmare, ts(84, 36))
const windOrder = (): SourceRef => src(SOURCE.windGuide, ts(1, 30))
const cycloneDuration = (): SourceRef => src(SOURCE.nightmare, ts(25, 12))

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

const fireSources = [leveling(), fireOpener()]
const fissureSources = [leveling()]

export const SKILL_PLAN: SkillPlan = {
  preRespec: [
    ...steps(2, 5, 'Firestorm', 'offensive', { sources: fireSources }),
    {
      level: 5,
      skill: 'Firestorm',
      tree: 'offensive',
      quest: 'den-of-evil',
      derived: true,
      note: 'The Den of Evil point goes into Firestorm so the opener hits harder before level 6.',
      sources: [leveling(), fireOpener()],
    },
    {
      level: 6,
      skill: 'Firestorm',
      tree: 'offensive',
      sources: fireSources,
    },
    ...steps(7, 8, 'Molten Boulder', 'offensive', {
      note: 'One point in Molten Boulder unlocks Fissure and gives knockback.',
      sources: [leveling(), boulder()],
    }),
    ...steps(9, 12, 'Firestorm', 'offensive', { sources: fireSources }),
    ...steps(13, 14, 'Fissure', 'offensive', {
      note: 'Fissure becomes the main leveling skill from level 12.',
      sources: fissureSources,
    }),
    {
      level: 15,
      skill: 'Fissure',
      tree: 'offensive',
      sources: fissureSources,
    },
    {
      level: 15,
      skill: 'Fissure',
      tree: 'offensive',
      quest: 'radament',
      derived: true,
      note: 'The Radament point goes into Fissure as the main fire skill.',
      sources: [leveling()],
    },
    ...steps(16, 20, 'Fissure', 'offensive', { sources: fissureSources }),
    {
      level: 21,
      skill: 'Fissure',
      tree: 'offensive',
      sources: fissureSources,
    },
    {
      level: 21,
      skill: 'Fissure',
      tree: 'offensive',
      quest: 'izual',
      count: 2,
      derived: true,
      note: 'Both Izual points go into Fissure before the respec.',
      sources: [leveling()],
    },
    ...steps(22, 27, 'Fissure', 'offensive', { sources: fissureSources }),
    {
      level: 28,
      skill: 'Firestorm',
      tree: 'offensive',
      note: 'One fire point moves to Firestorm so the pre-respec total lands exactly on 41.',
      derived: true,
      sources: [leveling()],
    },
    ...steps(29, 30, 'Fissure', 'offensive', { sources: fissureSources }),
    ...steps(31, 37, 'Firestorm', 'offensive', { sources: fireSources }),
    {
      level: 38,
      skill: 'Volcano',
      tree: 'offensive',
      note: 'The last fire point unlocks Volcano before the respec replaces the fire tree.',
      derived: true,
      sources: [leveling()],
    },
  ],
  respecLevel: 38,
  postRespec: [
    {
      level: 38,
      skill: 'Arctic Blast',
      tree: 'offensive',
      derived: true,
      note: 'One point is the prerequisite for Cyclone Armor; Maxroll omits it from the printed list.',
      sources: [endgame(), leveling()],
    },
    {
      level: 38,
      skill: 'Cyclone Armor',
      tree: 'offensive',
      count: 10,
      derived: true,
      note: 'Maxroll prints 14; 10 fits the 41-point level 38 budget and still boosts Hurricane duration and Tornado damage.',
      sources: [endgame(), leveling(), cycloneDuration()],
    },
    {
      level: 38,
      skill: 'Twister',
      tree: 'offensive',
      derived: true,
      note: 'One point is the prerequisite for Tornado and a damage synergy for Tornado, Hurricane and Cyclone Armor.',
      sources: [endgame(), leveling()],
    },
    {
      level: 38,
      skill: 'Tornado',
      tree: 'offensive',
      count: 15,
      note: 'Main physical damage skill; keep the printed 15 points at the respec and max it next.',
      sources: [endgame(), leveling(), windOrder()],
    },
    {
      level: 38,
      skill: 'Hurricane',
      tree: 'offensive',
      count: 9,
      note: 'Cold area damage around you; keep the printed 9 points at the respec and max it after Tornado.',
      sources: [endgame(), leveling()],
    },
    {
      level: 38,
      skill: 'Raven',
      tree: 'defensive',
      derived: true,
      note: 'One point is the prerequisite for Summon Spirit Wolf; Maxroll omits it.',
      sources: [endgame(), leveling()],
    },
    {
      level: 38,
      skill: 'Oak Sage',
      tree: 'defensive',
      note: 'One point for the life buff and the prerequisite for Summon Dire Wolf.',
      sources: [endgame(), leveling()],
    },
    {
      level: 38,
      skill: 'Spirit Wolf',
      tree: 'defensive',
      derived: true,
      note: 'One point is the prerequisite for Summon Dire Wolf.',
      sources: [endgame(), leveling()],
    },
    {
      level: 38,
      skill: 'Dire Wolf',
      tree: 'defensive',
      derived: true,
      note: 'One point is the prerequisite for Summon Grizzly.',
      sources: [endgame(), leveling()],
    },
    {
      level: 38,
      skill: 'Grizzly',
      tree: 'defensive',
      note: 'One point gives a bear meat shield for bosses and dangerous packs.',
      sources: [endgame(), leveling()],
    },
    ...steps(39, 43, 'Tornado', 'offensive', {
      sources: [endgame(), leveling(), windOrder()],
    }),
    ...steps(44, 54, 'Hurricane', 'offensive', {
      sources: [endgame(), leveling(), windOrder()],
    }),
    ...steps(55, 64, 'Cyclone Armor', 'offensive', {
      sources: [endgame(), leveling(), cycloneDuration()],
    }),
    ...steps(65, 75, 'Twister', 'offensive', {
      note: 'Twister points raise Tornado damage through its synergy.',
      sources: [endgame(), leveling()],
    }),
  ],
  respecNote:
    "Use Akara's free respec at level 38, before Mephisto in Nightmare. The 41 points are 37 level-up points plus the four Normal quest points from Den of Evil, Radament and Izual. They include the one-point Arctic Blast, Twister, Raven, Oak Sage, Spirit Wolf and Dire Wolf prerequisites that Maxroll's printed list omits, and Cyclone Armor is 10 rather than 14 so the total fits exactly. Maxroll's printed list leaves 5 points unallocated; the game gives no spare points at 38.",
  respecSources: [
    leveling(),
    endgame(),
    respecGuide(),
    respecRotw(),
    src(SOURCE.windGuide, ts(2, 8)),
  ],
}
