import type { SkillPlan, SkillStep, SkillTree, SourceRef } from '../types'
import { SOURCE, src } from './sources'

const maxroll = (): SourceRef => src(SOURCE.maxrollEndgame)
const leveling = (): SourceRef => src(SOURCE.maxrollLeveling)
const guide = (at: number): SourceRef => src(SOURCE.barbGuide, at)
const scNormal = (at: number): SourceRef => src(SOURCE.scNormal, at)
const scNightmare = (at: number): SourceRef => src(SOURCE.scNightmare, at)
const scHell = (at: number): SourceRef => src(SOURCE.scHell, at)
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
      ...(options.quest ? { quest: options.quest } : {}),
      ...(options.note ? { note: options.note } : {}),
      ...(options.derived ? { derived: true } : {}),
      sources: options.sources,
    })
  }
  return out
}

function step(
  level: number,
  skill: string,
  tree: SkillTree,
  options: StepOptions,
): SkillStep {
  return {
    level,
    skill,
    tree,
    ...(options.count !== undefined ? { count: options.count } : {}),
    ...(options.quest ? { quest: options.quest } : {}),
    ...(options.note ? { note: options.note } : {}),
    ...(options.derived ? { derived: true } : {}),
    sources: options.sources,
  }
}

const respecSources = [
  maxroll(),
  leveling(),
  guide(250),
  scNormal(6587),
  scNormal(6642),
  scNormal(1238),
  d2data(),
]

export const SKILL_PLAN: SkillPlan = {
  preRespec: [
    step(2, 'Mace Mastery', 'defensive', {
      note: 'Mace Mastery raises damage and attack rating with the scepters, Morning Stars and Flails you level with.',
      sources: [guide(119), scNormal(1238), d2data()],
    }),
    step(3, 'Bash', 'combat', {
      note: 'Bash is your first single-target attack and the prerequisite for Double Swing.',
      sources: [guide(119), d2data()],
    }),
    step(4, 'Mace Mastery', 'defensive', { sources: [guide(119)] }),
    step(5, 'Mace Mastery', 'defensive', { sources: [guide(119)] }),
    step(5, 'Mace Mastery', 'defensive', {
      quest: 'den-of-evil',
      derived: true,
      note: 'The Normal Den of Evil point goes into Mace Mastery for early Flail damage.',
      sources: [guide(119), scNormal(101), d2data()],
    }),
    step(6, 'Double Swing', 'combat', {
      note: 'Double Swing needs Bash and two one-handed weapons, so it unlocks at level 6.',
      sources: [guide(119), scNormal(372), d2data()],
    }),
    ...steps(7, 12, 'Double Swing', 'combat', {
      note: 'Keep raising Double Swing; each level adds attack rating and lowers its mana cost.',
      sources: [guide(142), scNormal(927)],
    }),
    step(13, 'Bash', 'combat', {
      note: 'Bash is the best damage per point for Double Swing because it adds 10% damage per level.',
      sources: [scNormal(963), d2data()],
    }),
    step(14, 'Leap', 'combat', {
      note: 'One point in Leap for mobility and the prerequisite for Leap Attack.',
      sources: [guide(168), d2data()],
    }),
    step(15, 'Double Swing', 'combat', {
      note: 'This reaches Double Swing 8 before the Flail switch and the level 24 respec.',
      sources: [guide(142), scNormal(1511)],
    }),
    step(16, 'Mace Mastery', 'defensive', { sources: [guide(119)] }),
    step(17, 'Mace Mastery', 'defensive', { sources: [guide(119)] }),
    step(17, 'Mace Mastery', 'defensive', {
      quest: 'radament',
      derived: true,
      note: 'The Normal Radament point goes into Mace Mastery.',
      sources: [guide(119), scNormal(3080), d2data()],
    }),
    step(18, 'Leap Attack', 'combat', {
      note: 'Leap Attack needs Leap and gives you a jump for walls and gaps.',
      sources: [guide(168), scNormal(8508), d2data()],
    }),
    step(19, 'Double Throw', 'combat', {
      note: 'Double Throw needs Double Swing and is the prerequisite for Frenzy.',
      sources: [guide(190), d2data()],
    }),
    step(20, 'Howl', 'offensive', {
      note: 'Howl unlocks Taunt and Shout and scares weak monsters away.',
      sources: [guide(201), d2data()],
    }),
    step(21, 'Shout', 'offensive', {
      note: 'Shout needs Howl and unlocks Battle Orders.',
      sources: [d2data()],
    }),
    step(22, 'Taunt', 'offensive', {
      note: 'Taunt needs Howl and unlocks Battle Cry.',
      sources: [d2data()],
    }),
    step(23, 'Battle Cry', 'offensive', {
      note: 'Battle Cry needs Taunt and lowers monster defense and damage.',
      sources: [d2data()],
    }),
    step(23, 'Mace Mastery', 'defensive', {
      quest: 'izual',
      derived: true,
      note: 'One Normal Izual point goes into Mace Mastery.',
      sources: [guide(119), scNormal(5460), d2data()],
    }),
    step(23, 'Increased Stamina', 'defensive', {
      quest: 'izual',
      derived: true,
      note: 'The second Normal Izual point goes into Increased Stamina, which unlocks Increased Speed and lengthens Frenzy.',
      sources: [d2data()],
    }),
  ],
  respecLevel: 24,
  postRespec: [
    step(24, 'Mace Mastery', 'defensive', {
      count: 10,
      note: 'Ten points at the respec; Mace Mastery carries your Flails and scepters and adds damage, attack rating and critical strike.',
      sources: [scNormal(6786), scNormal(6781), d2data()],
    }),
    step(24, 'Double Swing', 'combat', {
      count: 8,
      note: 'Eight points carry over from leveling and feed Frenzy damage at 8% per level.',
      sources: [scNormal(6781), d2data()],
    }),
    step(24, 'Frenzy', 'combat', {
      note: 'Frenzy unlocks at level 24 and needs Double Throw.',
      sources: [guide(190), scNormal(6587), d2data()],
    }),
    step(24, 'Bash', 'combat', {
      derived: true,
      note: 'Derived prerequisite for Double Swing.',
      sources: [d2data()],
    }),
    step(24, 'Double Throw', 'combat', {
      derived: true,
      note: 'Derived prerequisite for Frenzy.',
      sources: [d2data()],
    }),
    step(24, 'Iron Skin', 'defensive', {
      derived: true,
      note: 'Derived prerequisite for Natural Resistance at level 30.',
      sources: [scNormal(6684), d2data()],
    }),
    step(24, 'Howl', 'offensive', {
      derived: true,
      note: 'Derived prerequisite for Shout and Taunt.',
      sources: [d2data()],
    }),
    step(24, 'Shout', 'offensive', {
      derived: true,
      note: 'Derived prerequisite for Battle Orders.',
      sources: [d2data()],
    }),
    step(24, 'Taunt', 'offensive', {
      derived: true,
      note: 'Derived prerequisite for Battle Cry.',
      sources: [d2data()],
    }),
    step(24, 'Increased Stamina', 'defensive', {
      derived: true,
      note: 'Derived prerequisite for Increased Speed; also lengthens Frenzy stacks.',
      sources: [scNormal(6866), d2data()],
    }),
    step(24, 'Increased Speed', 'defensive', {
      derived: true,
      note: 'Derived one-pointer for faster movement between packs.',
      sources: [d2data()],
    }),
    step(25, 'Battle Orders', 'offensive', {
      note: 'Battle Orders raises life, mana and stamina for you and your mercenary.',
      sources: [scNormal(6587), d2data()],
    }),
    step(26, 'Battle Cry', 'offensive', {
      note: 'Battle Cry lowers boss and pack defense and damage; keep it on bosses.',
      sources: [scNormal(6707), scNightmare(14825), d2data()],
    }),
    ...steps(27, 29, 'Frenzy', 'combat', {
      note: 'Frenzy is your main attack and stack builder.',
      sources: [scNormal(6805), scNormal(7178)],
    }),
    step(30, 'Battle Command', 'offensive', {
      note: 'Battle Command needs Battle Orders and adds +1 to all skills while active.',
      sources: [guide(201), d2data()],
    }),
    step(31, 'Natural Resistance', 'defensive', {
      note: 'Natural Resistance needs Iron Skin and raises all resistances.',
      sources: [scNormal(6684), d2data()],
    }),
    ...steps(32, 46, 'Frenzy', 'combat', {
      note: 'Finish Frenzy first; it reaches 19 on this 78-point plan and the Endgame quest points finish 20.',
      sources: [scNormal(7178), scNightmare(20420), maxroll()],
    }),
    ...steps(47, 55, 'Mace Mastery', 'defensive', {
      note: 'Raise Mace Mastery next for damage, attack rating and critical strike.',
      sources: [scNormal(8491), scNightmare(20420), maxroll()],
    }),
    ...steps(56, 68, 'Battle Orders', 'offensive', {
      note: 'Raise Battle Orders next for a bigger life pool; it reaches 14 here.',
      sources: [scNightmare(20420), scHell(62), maxroll()],
    }),
    ...steps(69, 75, 'Double Swing', 'combat', {
      note: 'Put the last levels into Double Swing, which is both the fast attack and the Frenzy synergy.',
      sources: [scHell(12998), maxroll(), d2data()],
    }),
  ],
  respecNote:
    "Use Akara's free respec at level 24 to switch into Frenzy and lock in the one-point warcries. The 27 points are 23 level-up points from levels 2 to 24 plus the 4 Normal quest points from Den of Evil, Radament and Izual. The respec puts 10 in Mace Mastery, 8 in Double Swing and 1 in Frenzy, and includes the derived prerequisite one-pointers Bash, Double Throw, Iron Skin, Howl, Shout, Taunt, Increased Stamina and Increased Speed. The 8 Nightmare and Hell quest points are saved for the Endgame page, and the level 46 Honour stat target is reached by the level 25 to 46 stat plan or with a second Akara respec.",
  respecSources,
}
