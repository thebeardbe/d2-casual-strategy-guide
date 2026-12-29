import type { SkillPlan, SkillStep, SkillTree, SourceRef } from '../types'
import { SOURCE, src } from './sources'

const leveling = (): SourceRef => src(SOURCE.maxrollLeveling)
const endgame = (): SourceRef => src(SOURCE.maxrollWarCry)
const guide = (at: number, extra?: { derived?: boolean; note?: string }): SourceRef =>
  src(SOURCE.barbGuide, at, extra)
const scNightmare = (at: number): SourceRef => src(SOURCE.scNightmare, at)
const scHell = (at: number): SourceRef => src(SOURCE.scHell, at)
const rotwNormal = (at: number): SourceRef => src(SOURCE.rotwNormal, at)
const rotwNightmare = (at: number): SourceRef => src(SOURCE.rotwNightmare, at)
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
    sources: [leveling(), d2data()],
  }
}

export const SKILL_PLAN: SkillPlan = {
  preRespec: [
    {
      level: 2,
      skill: 'Bash',
      tree: 'combat',
      note: 'Bash is your first attack and the prerequisite for Double Swing and Stun.',
      sources: [leveling()],
    },
    {
      level: 3,
      skill: 'Mace Mastery',
      tree: 'defensive',
      note: 'Mace Mastery covers Flails, Scepters and Maces while you level as a melee Barbarian.',
      sources: [leveling()],
    },
    {
      level: 4,
      skill: 'Mace Mastery',
      tree: 'defensive',
      sources: [leveling()],
    },
    {
      level: 4,
      skill: 'Bash',
      tree: 'combat',
      quest: 'den-of-evil',
      derived: true,
      note: 'The Den of Evil point goes into Bash as in Maxroll; the level placement follows the guide order.',
      sources: [leveling()],
    },
    {
      level: 6,
      skill: 'Double Swing',
      tree: 'combat',
      note: 'Double Swing needs Bash and two one-handed weapons; it uses the point saved at level 5.',
      sources: [leveling(), rotwNormal(223)],
    },
    {
      level: 6,
      skill: 'Leap',
      tree: 'combat',
      note: 'One point in Leap for mobility and as the prerequisite for Leap Attack.',
      sources: [leveling(), guide(113)],
    },
    ...steps(7, 11, 'Double Swing', 'combat', { sources: [leveling()] }),
    ...steps(12, 15, 'Bash', 'combat', { sources: [leveling()] }),
    {
      level: 15,
      skill: 'Howl',
      tree: 'offensive',
      quest: 'radament',
      derived: true,
      note: 'The Radament point goes into Howl as in Maxroll; the level placement is derived.',
      sources: [leveling()],
    },
    {
      level: 16,
      skill: 'Taunt',
      tree: 'offensive',
      note: 'Taunt needs Howl and unlocks Battle Cry.',
      sources: [leveling()],
    },
    {
      level: 18,
      skill: 'Leap Attack',
      tree: 'combat',
      note: 'Leap Attack needs Leap and becomes your movement skill; it uses the point saved at level 17.',
      sources: [leveling()],
    },
    {
      level: 18,
      skill: 'Battle Cry',
      tree: 'offensive',
      note: 'Battle Cry needs Taunt and lowers monster defense and damage.',
      sources: [leveling()],
    },
    {
      level: 19,
      skill: 'Mace Mastery',
      tree: 'defensive',
      sources: [leveling()],
    },
    {
      level: 20,
      skill: 'Increased Stamina',
      tree: 'defensive',
      note: 'Increased Stamina unlocks Increased Speed.',
      sources: [leveling()],
    },
    {
      level: 21,
      skill: 'Shout',
      tree: 'offensive',
      note: 'Shout needs Howl and unlocks Battle Orders.',
      sources: [leveling()],
    },
    {
      level: 22,
      skill: 'Double Throw',
      tree: 'combat',
      note: 'Double Throw needs Double Swing and unlocks Frenzy.',
      sources: [leveling()],
    },
    {
      level: 24,
      skill: 'Frenzy',
      tree: 'combat',
      quest: 'izual',
      derived: true,
      note: 'One Izual point funds the level 24 Frenzy point and the point saved at level 23 helps pay for this level; the other Izual point funds level 25 Battle Orders.',
      sources: [leveling()],
    },
    {
      level: 24,
      skill: 'Battle Orders',
      tree: 'offensive',
      note: 'Battle Orders needs Shout and raises your maximum life, mana and stamina.',
      sources: [leveling()],
    },
    {
      level: 24,
      skill: 'Increased Speed',
      tree: 'defensive',
      note: 'Increased Speed needs Increased Stamina and moves you between packs faster.',
      sources: [leveling()],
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
      note: 'The second Izual point funds the level 25 Battle Orders point; the placement is derived.',
      sources: [leveling()],
    },
    ...steps(26, 28, 'Bash', 'combat', { sources: [leveling()] }),
    {
      level: 30,
      skill: 'War Cry',
      tree: 'offensive',
      note: 'War Cry needs Battle Cry and Battle Orders and first becomes available at level 30; it uses the point saved at level 29.',
      sources: [leveling(), guide(190)],
    },
    {
      level: 30,
      skill: 'Battle Command',
      tree: 'offensive',
      note: 'Battle Command needs Battle Orders and adds +1 to all skills while active.',
      sources: [leveling(), guide(150)],
    },
  ],
  respecLevel: 31,
  postRespec: [
    {
      level: 31,
      skill: 'Leap',
      tree: 'combat',
      sources: [leveling()],
    },
    {
      level: 31,
      skill: 'Leap Attack',
      tree: 'combat',
      note: 'Needs Leap.',
      sources: [leveling()],
    },
    {
      level: 31,
      skill: 'Concentrate',
      tree: 'combat',
      note: 'One point for the Crushing Blow boss attack and the Whirlwind prerequisite.',
      sources: [leveling(), guide(197)],
    },
    {
      level: 31,
      skill: 'Whirlwind',
      tree: 'combat',
      note: 'Needs Leap Attack and Concentrate.',
      sources: [leveling()],
    },
    prereq('Bash', 'combat', 'Maxroll omits Bash; one point unlocks Stun.'),
    prereq('Stun', 'combat', 'Maxroll omits Stun; one point unlocks Concentrate.'),
    {
      level: 31,
      skill: 'Mace Mastery',
      tree: 'defensive',
      sources: [leveling(), rotwNightmare(700)],
    },
    prereq('Increased Stamina', 'defensive', 'Maxroll omits Increased Stamina; one point unlocks Increased Speed.'),
    {
      level: 31,
      skill: 'Increased Speed',
      tree: 'defensive',
      sources: [leveling()],
    },
    prereq('Iron Skin', 'defensive', 'Maxroll omits Iron Skin; one point unlocks Natural Resistance.'),
    {
      level: 31,
      skill: 'Natural Resistance',
      tree: 'defensive',
      sources: [leveling()],
    },
    prereq('Howl', 'offensive', 'Maxroll omits Howl; one point unlocks Taunt and Shout.'),
    prereq('Taunt', 'offensive', 'Maxroll omits Taunt; one point unlocks Battle Cry.'),
    prereq('Shout', 'offensive', 'Maxroll omits Shout; one point unlocks Battle Orders.'),
    {
      level: 31,
      skill: 'Battle Cry',
      tree: 'offensive',
      count: 9,
      note: 'Nine points at the respec; Battle Cry lowers enemy defense and damage.',
      sources: [leveling()],
    },
    {
      level: 31,
      skill: 'Battle Orders',
      tree: 'offensive',
      count: 8,
      note: 'Eight points at the respec; keep Battle Orders up at all times.',
      sources: [leveling()],
    },
    {
      level: 31,
      skill: 'Battle Command',
      tree: 'offensive',
      note: 'One point for the +1 all skills buff.',
      sources: [leveling(), guide(150)],
    },
    {
      level: 31,
      skill: 'War Cry',
      tree: 'offensive',
      count: 2,
      note: 'Two points at the respec; War Cry is your main damage and stun skill from here.',
      sources: [leveling(), guide(103)],
    },
    ...steps(32, 47, 'War Cry', 'offensive', {
      note: 'Max War Cry first after the respec.',
      sources: [leveling()],
    }),
    ...steps(48, 56, 'Battle Cry', 'offensive', {
      note: 'Max Battle Cry next for War Cry synergy damage and the defense debuff.',
      sources: [leveling(), endgame()],
    }),
    ...steps(57, 72, 'Taunt', 'offensive', {
      note: 'Taunt is a War Cry synergy and pulls ranged monsters into melee range.',
      sources: [leveling(), endgame()],
    }),
    ...steps(73, 75, 'Howl', 'offensive', {
      note: 'Howl adds War Cry synergy damage and scatters trash packs.',
      sources: [leveling(), endgame()],
    }),
  ],
  respecNote:
    "Use Akara's free respec at level 31 after farming Normal Cows for two Crystal Swords. The 34 points are 30 level-up points from levels 2 to 31 plus the four Normal quest points from Den of Evil, Radament and Izual; the seven prerequisite points Maxroll's printed list omits (Bash, Stun, Howl, Taunt, Shout, Iron Skin and Increased Stamina) are included.",
  respecSources: [leveling(), d2data(), guide(190), scNightmare(105), scHell(10890)],
}
