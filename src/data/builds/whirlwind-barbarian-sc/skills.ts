import type { SkillPlan, SkillStep, SkillTree, SourceRef } from '../types'
import { SOURCE, src } from './sources'

const maxroll = (): SourceRef => src(SOURCE.maxrollEndgame)
const leveling = (): SourceRef => src(SOURCE.maxrollLeveling)
const guide = (at: number): SourceRef => src(SOURCE.barbGuide, at)
const scNormal = (at: number): SourceRef => src(SOURCE.scNormal, at)
const scNightmare1 = (at: number): SourceRef => src(SOURCE.scNightmare1, at)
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
      ...(options.count !== undefined ? { count: options.count } : {}),
      ...(options.quest ? { quest: options.quest } : {}),
      ...(options.note ? { note: options.note } : {}),
      ...(options.derived ? { derived: true } : {}),
      sources: options.sources,
    })
  }
  return out
}

function prereq(skill: string, tree: SkillTree, note: string): SkillStep {
  return {
    level: 31,
    skill,
    tree,
    derived: true,
    note,
    sources: [leveling(), guide(180), d2data()],
  }
}

export const SKILL_PLAN: SkillPlan = {
  preRespec: [
    {
      level: 2,
      skill: 'Bash',
      tree: 'combat',
      note: 'Bash is your first attack and the prerequisite for Double Swing and Stun.',
      sources: [leveling(), d2data()],
    },
    {
      level: 3,
      skill: 'Mace Mastery',
      tree: 'defensive',
      note: 'Mace Mastery covers Flails while you level as a Double Swing melee Barbarian.',
      sources: [leveling(), scNormal(10964), d2data()],
    },
    {
      level: 4,
      skill: 'Mace Mastery',
      tree: 'defensive',
      sources: [leveling()],
    },
    {
      level: 4,
      skill: 'Mace Mastery',
      tree: 'defensive',
      quest: 'den-of-evil',
      derived: true,
      note: 'The Normal Den of Evil point goes into Mace Mastery for early Flail damage.',
      sources: [leveling(), d2data()],
    },
    {
      level: 6,
      skill: 'Double Swing',
      tree: 'combat',
      note: 'Double Swing needs Bash and two one-handed weapons; it uses the point saved at level 5.',
      sources: [leveling(), scNormal(1206), d2data()],
    },
    {
      level: 6,
      skill: 'Leap',
      tree: 'combat',
      note: 'One point in Leap for mobility and as the prerequisite for Leap Attack.',
      sources: [leveling(), scNormal(2802), d2data()],
    },
    ...steps(7, 10, 'Double Swing', 'combat', { sources: [leveling(), scNormal(1320)] }),
    {
      level: 11,
      skill: 'Mace Mastery',
      tree: 'defensive',
      sources: [leveling()],
    },
    {
      level: 12,
      skill: 'Stun',
      tree: 'combat',
      note: 'Stun needs Bash and unlocks Concentrate.',
      sources: [leveling(), d2data()],
    },
    ...steps(13, 15, 'Mace Mastery', 'defensive', { sources: [leveling()] }),
    {
      level: 15,
      skill: 'Howl',
      tree: 'offensive',
      quest: 'radament',
      derived: true,
      note: 'The Normal Radament point goes into Howl, which unlocks Taunt and Shout.',
      sources: [leveling(), d2data()],
    },
    {
      level: 16,
      skill: 'Taunt',
      tree: 'offensive',
      note: 'Taunt needs Howl and unlocks Battle Cry.',
      sources: [leveling(), scNormal(2373), d2data()],
    },
    {
      level: 18,
      skill: 'Leap Attack',
      tree: 'combat',
      note: 'Leap Attack needs Leap and becomes your movement skill.',
      sources: [leveling(), scNormal(4479), d2data()],
    },
    {
      level: 18,
      skill: 'Concentrate',
      tree: 'combat',
      note: 'Concentrate needs Stun and unlocks Whirlwind and Berserk.',
      sources: [leveling(), d2data()],
    },
    {
      level: 19,
      skill: 'Battle Cry',
      tree: 'offensive',
      note: 'Battle Cry needs Taunt and lowers monster defense and damage.',
      sources: [leveling(), scNormal(3624), d2data()],
    },
    {
      level: 20,
      skill: 'Increased Stamina',
      tree: 'defensive',
      note: 'Increased Stamina unlocks Increased Speed.',
      sources: [leveling(), d2data()],
    },
    {
      level: 21,
      skill: 'Shout',
      tree: 'offensive',
      note: 'Shout needs Howl and unlocks Battle Orders.',
      sources: [leveling(), scNormal(6284), d2data()],
    },
    {
      level: 22,
      skill: 'Double Throw',
      tree: 'combat',
      note: 'Double Throw needs Double Swing and unlocks Frenzy.',
      sources: [leveling(), scNormal(5866), d2data()],
    },
    {
      level: 24,
      skill: 'Frenzy',
      tree: 'combat',
      quest: 'izual',
      derived: true,
      note: 'Frenzy needs Double Throw; one Izual point funds this point while the level 23 saved point also helps.',
      sources: [leveling(), scNormal(6573), d2data()],
    },
    {
      level: 24,
      skill: 'Battle Orders',
      tree: 'offensive',
      note: 'Battle Orders needs Shout and raises maximum life, mana and stamina.',
      sources: [leveling(), scNightmare1(1514), d2data()],
    },
    {
      level: 24,
      skill: 'Increased Speed',
      tree: 'defensive',
      note: 'Increased Speed needs Increased Stamina and moves you between packs faster.',
      sources: [leveling(), scNormal(7898), d2data()],
    },
    {
      level: 25,
      skill: 'Frenzy',
      tree: 'combat',
      sources: [leveling()],
    },
    {
      level: 25,
      skill: 'Battle Orders',
      tree: 'offensive',
      quest: 'izual',
      derived: true,
      note: 'The second Izual point funds this Battle Orders point; the level 25 placement is derived.',
      sources: [leveling(), scNightmare1(1514), d2data()],
    },
    ...steps(26, 27, 'Mace Mastery', 'defensive', { sources: [leveling()] }),
    {
      level: 29,
      skill: 'Mace Mastery',
      tree: 'defensive',
      sources: [leveling(), scNormal(10964)],
    },
    {
      level: 30,
      skill: 'Whirlwind',
      tree: 'combat',
      note: 'Whirlwind needs Leap Attack and Concentrate and first becomes available at level 30.',
      sources: [scNormal(9793), guide(180), d2data()],
    },
    {
      level: 30,
      skill: 'Battle Command',
      tree: 'offensive',
      note: 'Battle Command needs Battle Orders and adds +1 to all skills while active.',
      sources: [scNightmare1(1514), maxroll(), d2data()],
    },
  ],
  respecLevel: 31,
  postRespec: [
    {
      level: 31,
      skill: 'Whirlwind',
      tree: 'combat',
      count: 2,
      note: 'Two points at the respec; Whirlwind is your main damage skill from here.',
      sources: [scNormal(9793), scNightmare1(1154), maxroll()],
    },
    {
      level: 31,
      skill: 'Blade Mastery',
      tree: 'defensive',
      count: 10,
      note: 'Ten points at the respec; use the mastery for the weapon you wield, Blade for Grief Phase Blade, Pole Arm for Obedience or Insight, Axe for Berserker Axe.',
      sources: [maxroll(), scNormal(10964), scHell(89), d2data()],
    },
    {
      level: 31,
      skill: 'Double Swing',
      tree: 'combat',
      count: 5,
      note: 'Five points carry over from the leveling Double Swing setup.',
      sources: [scNormal(1320), scNormal(10964)],
    },
    {
      level: 31,
      skill: 'Frenzy',
      tree: 'combat',
      count: 2,
      note: 'Two points carry over from leveling for movement and attack speed.',
      sources: [scNormal(6573), scNormal(10964)],
    },
    prereq('Bash', 'combat', 'One point unlocks Stun; the respec list prints only the finished build.'),
    prereq('Stun', 'combat', 'One point unlocks Concentrate.'),
    prereq('Concentrate', 'combat', 'One point unlocks Whirlwind and Berserk.'),
    prereq('Leap', 'combat', 'One point unlocks Leap Attack.'),
    {
      level: 31,
      skill: 'Leap Attack',
      tree: 'combat',
      note: 'One point for mobility and the Whirlwind prerequisite.',
      sources: [leveling(), maxroll(), d2data()],
    },
    prereq('Double Throw', 'combat', 'One point unlocks Frenzy.'),
    prereq('Howl', 'offensive', 'One point unlocks Taunt and Shout.'),
    prereq('Taunt', 'offensive', 'One point unlocks Battle Cry.'),
    {
      level: 31,
      skill: 'Battle Cry',
      tree: 'offensive',
      note: 'One point lowers monster defense and damage on bosses and packs.',
      sources: [scNormal(3624), maxroll()],
    },
    prereq('Shout', 'offensive', 'One point unlocks Battle Orders.'),
    {
      level: 31,
      skill: 'Battle Orders',
      tree: 'offensive',
      count: 2,
      note: 'Two points at the respec; keep Battle Orders up at all times.',
      sources: [scNightmare1(1514), maxroll()],
    },
    {
      level: 31,
      skill: 'Battle Command',
      tree: 'offensive',
      note: 'One point for the +1 all skills buff.',
      sources: [scNightmare1(1514), maxroll()],
    },
    prereq('Increased Stamina', 'defensive', 'One point unlocks Increased Speed.'),
    {
      level: 31,
      skill: 'Increased Speed',
      tree: 'defensive',
      note: 'One point moves you between packs faster.',
      sources: [scNormal(7898), maxroll()],
    },
    {
      level: 32,
      skill: 'Whirlwind',
      tree: 'combat',
      note: 'Max Whirlwind first after the switch.',
      sources: [maxroll(), scNormal(10946)],
    },
    ...steps(33, 48, 'Whirlwind', 'combat', {
      note: 'Max Whirlwind first after the switch.',
      sources: [maxroll(), scNormal(10946)],
    }),
    ...steps(49, 58, 'Blade Mastery', 'defensive', {
      note: 'Max your weapon mastery next; this push reaches 20 at 58.',
      sources: [maxroll(), scNightmare1(7777)],
    }),
    ...steps(59, 71, 'Battle Orders', 'offensive', {
      note: 'Max Battle Orders next; 5 of the 8 Nightmare and Hell quest points finish Battle Orders to 20 on the Endgame page.',
      sources: [maxroll(), scNightmare1(1514), scHell(10450)],
    }),
    {
      level: 72,
      skill: 'Find Potion',
      tree: 'offensive',
      derived: true,
      note: 'One point unlocks Find Item and Grim Ward; the placement is derived so both are legal before the quest points.',
      sources: [maxroll(), d2data()],
    },
    {
      level: 73,
      skill: 'Find Item',
      tree: 'offensive',
      derived: true,
      note: 'Find Potion unlocks Find Item for extra drops from corpses.',
      sources: [maxroll(), guide(150), d2data()],
    },
    {
      level: 74,
      skill: 'Grim Ward',
      tree: 'offensive',
      derived: true,
      note: 'Find Item unlocks Grim Ward, which fears monsters and helps against physical immunes.',
      sources: [maxroll(), d2data()],
    },
    {
      level: 75,
      skill: 'Berserk',
      tree: 'combat',
      derived: true,
      note: 'Concentrate unlocks Berserk, your one-point answer for physical immunes.',
      sources: [guide(160), scHell(15134), d2data()],
    },
  ],
  respecNote:
    "Use Akara's free respec at level 31 to lock in the Whirlwind switch and the endgame weapon mastery. The 34 points are 30 level-up points from levels 2 to 31 plus the 4 Normal quest points from Den of Evil, Radament and Izual, and the derived prerequisite one-pointers (Bash, Stun, Concentrate, Leap, Double Throw, Howl, Taunt, Shout and Increased Stamina) are included. Two respecs remain; the Hell respec for the weapon mastery and stat rebuild is optional on this route.",
  respecSources: [maxroll(), leveling(), guide(180), scNightmare1(1514), scNormal(10946), scHell(10361), d2data()],
}
