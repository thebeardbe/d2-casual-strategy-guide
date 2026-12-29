import type { SkillPlan, SkillStep, SkillTree, SourceRef } from '../types'
import { SOURCE, src } from './sources'

const guide = (at: number, extra?: { derived?: boolean; note?: string }): SourceRef =>
  src(SOURCE.guide, at, extra)
const endgame = (): SourceRef => src(SOURCE.maxrollEndgame)
const d2data = (): SourceRef => src(SOURCE.d2data)
const normal = (at: number): SourceRef => src(SOURCE.scNormal, at)
const nightmare1 = (at: number): SourceRef => src(SOURCE.scNightmare1, at)
const hell2 = (at: number): SourceRef => src(SOURCE.scHell2, at)
const rotwNormal = (at: number): SourceRef => src(SOURCE.rotwNormal, at)
const rotwHell = (at: number): SourceRef => src(SOURCE.rotwHell, at)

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

const respecSources = [nightmare1(1403), endgame(), d2data()]

export const SKILL_PLAN: SkillPlan = {
  preRespec: [
    {
      level: 2,
      skill: 'Bash',
      tree: 'combat',
      note: 'Bash is your first attack and the prerequisite for Double Swing.',
      sources: [guide(86), normal(376), d2data()],
    },
    {
      level: 5,
      skill: 'Howl',
      tree: 'offensive',
      quest: 'den-of-evil',
      derived: true,
      note: 'The Normal Den of Evil point goes into Howl for early crowd control and to unlock Shout.',
      sources: [normal(376), d2data()],
    },
    {
      level: 6,
      skill: 'Throwing Mastery',
      tree: 'defensive',
      count: 2,
      derived: true,
      note: 'The points saved from levels 3 to 5 go into Throwing Mastery at 6; Throwing Mastery adds damage, attack rating, pierce and quantity sustain.',
      sources: [guide(86), normal(1782), d2data()],
    },
    {
      level: 6,
      skill: 'Double Swing',
      tree: 'combat',
      derived: true,
      note: 'Double Swing needs Bash and is the prerequisite for Double Throw.',
      sources: [guide(86), d2data()],
    },
    {
      level: 6,
      skill: 'Leap',
      tree: 'combat',
      derived: true,
      note: 'One point in Leap for mobility over walls and gaps before Enigma.',
      sources: [guide(182), normal(4482), d2data()],
    },
    ...steps(7, 11, 'Throwing Mastery', 'defensive', {
      note: 'Keep raising Throwing Mastery; it is the main ranged damage and attack rating passive.',
      sources: [guide(86), normal(1782)],
    }),
    {
      level: 12,
      skill: 'Double Throw',
      tree: 'combat',
      note: 'Double Throw unlocks at level 12 and becomes your main ranged attack.',
      sources: [guide(151), normal(1433), d2data()],
    },
    ...steps(13, 15, 'Throwing Mastery', 'defensive', { sources: [guide(86), normal(1782)] }),
    {
      level: 16,
      skill: 'Shout',
      tree: 'offensive',
      note: 'Shout needs Howl and is the prerequisite for Battle Orders.',
      sources: [guide(86), d2data()],
    },
    {
      level: 17,
      skill: 'Increased Stamina',
      tree: 'defensive',
      note: 'Increased Stamina unlocks Increased Speed and lengthens Frenzy.',
      sources: [d2data()],
    },
    {
      level: 18,
      skill: 'Iron Skin',
      tree: 'defensive',
      note: 'Iron Skin unlocks Natural Resistance at level 30.',
      sources: [d2data()],
    },
    {
      level: 19,
      skill: 'Throwing Mastery',
      tree: 'defensive',
      note: 'Continue raising Throwing Mastery while you push through Act 2.',
      sources: [guide(86)],
    },
    {
      level: 19,
      skill: 'Double Throw',
      tree: 'combat',
      quest: 'radament',
      derived: true,
      note: 'The Normal Radament point goes into Double Throw for more ranged damage.',
      sources: [guide(151), d2data()],
    },
    ...steps(20, 23, 'Throwing Mastery', 'defensive', { sources: [guide(86)] }),
    {
      level: 24,
      skill: 'Increased Speed',
      tree: 'defensive',
      note: 'Increased Speed needs Increased Stamina and moves you between packs faster.',
      sources: [d2data()],
    },
    {
      level: 24,
      skill: 'Battle Orders',
      tree: 'offensive',
      quest: 'izual',
      count: 2,
      derived: true,
      note: 'Both Izual points go into Battle Orders for more life, mana and stamina.',
      sources: [guide(106), nightmare1(1478), d2data()],
    },
    ...steps(25, 29, 'Throwing Mastery', 'defensive', {
      note: 'Throwing Mastery reaches 20 at level 29 before the optional respec.',
      sources: [guide(86), normal(1782)],
    }),
  ],
  respecLevel: 30,
  postRespec: [
    {
      level: 30,
      skill: 'Bash',
      tree: 'combat',
      derived: true,
      note: 'Derived prerequisite kept at one point for Double Swing.',
      sources: respecSources,
    },
    {
      level: 30,
      skill: 'Double Swing',
      tree: 'combat',
      note: 'One point carries the prerequisite and starts the Double Throw damage synergy.',
      sources: respecSources,
    },
    {
      level: 30,
      skill: 'Double Throw',
      tree: 'combat',
      count: 8,
      note: 'The rest of the points go into Double Throw after Throwing Mastery; Double Throw raises attack rating and its damage scales with Double Swing.',
      sources: [nightmare1(1403), nightmare1(1492), endgame(), d2data()],
    },
    {
      level: 30,
      skill: 'Howl',
      tree: 'offensive',
      derived: true,
      note: 'Derived prerequisite kept at one point for Shout and Battle Orders.',
      sources: respecSources,
    },
    {
      level: 30,
      skill: 'Shout',
      tree: 'offensive',
      derived: true,
      note: 'Derived prerequisite kept at one point for Battle Orders.',
      sources: respecSources,
    },
    {
      level: 30,
      skill: 'Battle Orders',
      tree: 'offensive',
      count: 3,
      note: 'Three points gets Battle Orders to about a minute before plus skills; keep it up at all times.',
      sources: [nightmare1(1403), nightmare1(1478), d2data()],
    },
    {
      level: 30,
      skill: 'Battle Command',
      tree: 'offensive',
      note: 'One point in Battle Command adds +1 to all skills while active.',
      sources: [nightmare1(1403), endgame()],
    },
    {
      level: 30,
      skill: 'Iron Skin',
      tree: 'defensive',
      derived: true,
      note: 'Derived prerequisite kept at one point for Natural Resistance.',
      sources: respecSources,
    },
    {
      level: 30,
      skill: 'Natural Resistance',
      tree: 'defensive',
      note: 'One point in Natural Resistance raises all resistances.',
      sources: [nightmare1(1403), endgame(), d2data()],
    },
    {
      level: 30,
      skill: 'Increased Stamina',
      tree: 'defensive',
      derived: true,
      note: 'Derived prerequisite kept at one point for Increased Speed.',
      sources: respecSources,
    },
    {
      level: 30,
      skill: 'Increased Speed',
      tree: 'defensive',
      note: 'One point in Increased Speed moves you between packs faster.',
      sources: [nightmare1(1403), d2data()],
    },
    {
      level: 30,
      skill: 'Leap',
      tree: 'combat',
      note: 'One point in Leap for mobility over walls and gaps.',
      sources: [nightmare1(1403), normal(4482), d2data()],
    },
    {
      level: 30,
      skill: 'Throwing Mastery',
      tree: 'defensive',
      count: 12,
      note: 'Throwing Mastery gets the largest share at the respec because it adds damage, attack rating, pierce, no-consume and replenish on crit.',
      sources: [nightmare1(1403), guide(86), endgame()],
    },
    ...steps(31, 38, 'Throwing Mastery', 'defensive', {
      note: 'Max Throwing Mastery first after the respec.',
      sources: [endgame(), rotwNormal(3421)],
    }),
    ...steps(39, 50, 'Double Throw', 'combat', {
      note: 'Max Double Throw next; it reaches 20 at level 50.',
      sources: [endgame(), nightmare1(8331)],
    }),
    ...steps(51, 68, 'Double Swing', 'combat', {
      note: 'Raise Double Swing next because it is the Double Throw damage synergy; it reaches 19 here and the Endgame quest points finish it.',
      sources: [endgame(), guide(86), rotwHell(14870)],
    }),
    ...steps(69, 75, 'Battle Orders', 'offensive', {
      note: 'Finish Battle Orders to 10 by level 75 for a bigger life, mana and stamina pool.',
      sources: [endgame(), nightmare1(1478), hell2(3327)],
    }),
  ],
  respecNote:
    "Optional Akara respec at level 30. The 33 points are 29 level-up points from levels 2 to 30 plus the four Normal quest points from Den of Evil, Radament and Izual. Ranks are worked out from the skills named in the playthrough: 12 Throwing Mastery, 8 Double Throw, 3 Battle Orders, one point in Bash, Double Swing, Howl, Shout, Battle Command, Iron Skin, Natural Resistance, Increased Stamina, Increased Speed and Leap. You can skip the respec because Double Throw is available from level 12 and the prerequisites are the same points you buy anyway; two respecs stay banked for Nightmare and Hell.",
  respecSources: [
    nightmare1(1403),
    nightmare1(1492),
    normal(8494),
    hell2(14110),
    guide(151),
    d2data(),
  ],
}
