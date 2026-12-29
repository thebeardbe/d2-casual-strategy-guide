import type { SkillPlan, SkillStep, SkillTree, SourceRef } from '../types'
import { SOURCE, src } from './sources'

const endgame = (): SourceRef => src(SOURCE.maxrollPS)
const normal = (at: number): SourceRef => src(SOURCE.scNormal, at)
const nightmare = (at: number): SourceRef => src(SOURCE.scNightmare, at)
const hell = (at: number): SourceRef => src(SOURCE.scHell, at)
const rotwNormal = (at: number): SourceRef => src(SOURCE.rotwNormal, at)
const rotwNightmare = (at: number): SourceRef => src(SOURCE.rotwNightmare, at)
const rotwHell = (at: number): SourceRef => src(SOURCE.rotwHell, at)
const d2data = (): SourceRef => src(SOURCE.d2data)

interface StepOptions {
  count?: number
  quest?: string
  note?: string
  derived?: boolean
  sources: SourceRef[]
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

function steps(
  from: number,
  to: number,
  skill: string,
  tree: SkillTree,
  options: StepOptions,
): SkillStep[] {
  const out: SkillStep[] = []
  for (let level = from; level <= to; level += 1) {
    out.push(step(level, skill, tree, options))
  }
  return out
}

const fofSources = [rotwNormal(233), normal(1103), d2data()]
const bosSources = [rotwNormal(869), rotwNormal(970), d2data()]
const clawSources = [rotwNormal(113), normal(370), d2data()]

export const SKILL_PLAN: SkillPlan = {
  preRespec: [
    step(2, 'Claw Mastery', 'defensive', {
      note: 'Claw Mastery adds attack rating, damage and crit with claws, and unlocks Burst of Speed and Weapon Block.',
      sources: clawSources,
    }),
    step(3, 'Dragon Talon', 'combat', {
      note: 'Dragon Talon is your first finisher and the root of the Dragon Claw, Dragon Tail and Dragon Flight chain.',
      sources: [rotwNormal(100), normal(1210), d2data()],
    }),
    step(4, 'Tiger Strike', 'combat', {
      note: 'One point in Tiger Strike opens the Cobra Strike path toward Phoenix Strike.',
      sources: [normal(525), rotwNormal(376), d2data()],
    }),
    step(5, 'Dragon Talon', 'combat', {
      note: 'An extra kick point before Fists of Fire opens; optional, but it helps early bosses.',
      sources: [rotwNormal(130), d2data()],
    }),
    step(6, 'Fists of Fire', 'combat', {
      note: 'Fists of Fire opens at level 6 and is your main attack through Normal.',
      sources: fofSources,
    }),
    step(6, 'Burst of Speed', 'defensive', {
      quest: 'den-of-evil',
      derived: true,
      note: 'The Den of Evil point goes into Burst of Speed, which raises run speed and attack speed for building and spending charges.',
      sources: [rotwNormal(156), rotwNormal(869), d2data()],
    }),
    step(7, 'Fists of Fire', 'combat', { sources: fofSources }),
    step(8, 'Burst of Speed', 'defensive', { sources: bosSources }),
    step(9, 'Fists of Fire', 'combat', { sources: fofSources }),
    step(10, 'Burst of Speed', 'defensive', {
      note: 'Three points in Burst of Speed is enough early; recast it after each level.',
      sources: [rotwNormal(961), d2data()],
    }),
    step(11, 'Fists of Fire', 'combat', { sources: fofSources }),
    step(12, 'Dragon Claw', 'combat', {
      note: 'Dragon Claw is the dual-claw finisher and spends two charges at once.',
      sources: [normal(1210), d2data()],
    }),
    step(13, 'Fists of Fire', 'combat', { sources: fofSources }),
    step(14, 'Weapon Block', 'defensive', {
      note: 'One point gives dual-claw block; Weapon Block is skill-based, not Dexterity-based.',
      sources: [normal(1969), rotwNormal(2420), d2data()],
    }),
    step(15, 'Fists of Fire', 'combat', { sources: fofSources }),
    step(16, 'Fists of Fire', 'combat', { sources: fofSources }),
    step(17, 'Fists of Fire', 'combat', { sources: fofSources }),
    step(18, 'Claws of Thunder', 'combat', {
      note: 'Claws of Thunder opens at level 18 and adds a second element to alternate charge-ups.',
      sources: [normal(3104), d2data()],
    }),
    step(19, 'Fists of Fire', 'combat', { sources: fofSources }),
    step(20, 'Fists of Fire', 'combat', { sources: fofSources }),
    step(21, 'Fists of Fire', 'combat', { sources: fofSources }),
    step(22, 'Fists of Fire', 'combat', { sources: fofSources }),
    step(23, 'Fists of Fire', 'combat', { sources: fofSources }),
    step(23, 'Fists of Fire', 'combat', {
      quest: 'radament',
      derived: true,
      note: 'The Radament point goes into Fists of Fire for more fire damage through Normal.',
      sources: [d2data()],
    }),
    step(24, 'Blades of Ice', 'combat', {
      note: 'Blades of Ice opens at level 24 and unlocks Phoenix Strike with Claws of Thunder.',
      sources: [d2data()],
    }),
    step(25, 'Cobra Strike', 'combat', {
      note: 'Cobra Strike opens at level 25 and unlocks Phoenix Strike with Blades of Ice.',
      sources: [d2data()],
    }),
    step(26, 'Fists of Fire', 'combat', { sources: fofSources }),
    step(27, 'Fists of Fire', 'combat', { sources: fofSources }),
    step(28, 'Fists of Fire', 'combat', { sources: fofSources }),
    step(29, 'Fists of Fire', 'combat', { sources: fofSources }),
    step(29, 'Dragon Tail', 'combat', {
      quest: 'izual',
      derived: true,
      note: 'One of the two Izual points goes into Dragon Tail; it also opens the path to Dragon Flight.',
      sources: [d2data()],
    }),
    step(29, 'Fists of Fire', 'combat', {
      quest: 'izual',
      derived: true,
      note: 'The second Izual point goes into Fists of Fire; both Izual points are placed before Diablo.',
      sources: [d2data()],
    }),
    step(30, 'Phoenix Strike', 'combat', {
      note: 'Phoenix Strike opens at level 30 and its charge 3 freezes non-unique monsters for crowd control.',
      sources: [normal(9888), rotwNormal(7731), d2data()],
    }),
    step(31, 'Fists of Fire', 'combat', {
      note: 'Fists of Fire caps at 20 here, before Nightmare.',
      sources: [normal(7350), rotwNormal(8808), d2data()],
    }),
    ...steps(32, 41, 'Phoenix Strike', 'combat', {
      note: 'Keep raising Phoenix Strike toward the level 41 respec.',
      sources: [normal(9888), d2data()],
    }),
  ],
  respecLevel: 41,
  postRespec: [
    step(41, 'Claw Mastery', 'defensive', {
      derived: true,
      note: 'One point satisfies the Burst of Speed and Weapon Block prerequisite chain.',
      sources: [nightmare(4834), d2data()],
    }),
    step(41, 'Psychic Hammer', 'defensive', {
      derived: true,
      note: 'One point is the prerequisite for Cloak of Shadows.',
      sources: [nightmare(4834), d2data()],
    }),
    step(41, 'Tiger Strike', 'combat', {
      derived: true,
      note: 'One point is the prerequisite for Cobra Strike and Phoenix Strike.',
      sources: [nightmare(4834), d2data()],
    }),
    step(41, 'Dragon Talon', 'combat', {
      derived: true,
      note: 'One point is the prerequisite for Dragon Claw.',
      sources: [nightmare(4834), d2data()],
    }),
    step(41, 'Dragon Claw', 'combat', {
      derived: true,
      note: 'Kept at one point as the dual-claw finisher; the SC run chose not to pump it.',
      sources: [nightmare(4834), nightmare(4917), d2data()],
    }),
    step(41, 'Fists of Fire', 'combat', {
      derived: true,
      note: 'Kept at one point after the respec; the SC run opted out of pumping it.',
      sources: [nightmare(4834), nightmare(5061), d2data()],
    }),
    step(41, 'Cobra Strike', 'combat', {
      derived: true,
      note: 'One point is the prerequisite for Phoenix Strike.',
      sources: [nightmare(4834), d2data()],
    }),
    step(41, 'Blades of Ice', 'combat', {
      derived: true,
      note: 'One point opens Phoenix Strike and is maxed after Claws of Thunder.',
      sources: [nightmare(4834), d2data()],
    }),
    step(41, 'Weapon Block', 'defensive', {
      derived: true,
      note: 'One point gives dual-claw block and is enough for softcore.',
      sources: [nightmare(4834), d2data()],
    }),
    step(41, 'Cloak of Shadows', 'defensive', {
      note: 'One point blinds packs and lowers enemy defense; one of the SC respec picks.',
      sources: [nightmare(4834), nightmare(4917), endgame()],
    }),
    step(41, 'Mind Blast', 'defensive', {
      note: 'One point stuns and converts packs; one of the SC respec picks.',
      sources: [nightmare(4834), nightmare(4917), endgame()],
    }),
    step(41, 'Fade', 'defensive', {
      derived: true,
      note: 'One point gives resistances and damage reduction and needs Burst of Speed.',
      sources: [nightmare(4834), d2data()],
    }),
    step(41, 'Burst of Speed', 'defensive', {
      count: 4,
      note: 'Four points with 20 gear IAS and Blade Talons gives 9 frames per attack from the SC run IAS check.',
      sources: [nightmare(4834), nightmare(4917), nightmare(4936)],
    }),
    step(41, 'Claws of Thunder', 'combat', {
      count: 8,
      note: 'Eight points at the respec, then maxed next; the SC run maxed Claws of Thunder and Phoenix Strike first.',
      sources: [nightmare(4834), hell(102), endgame()],
    }),
    step(41, 'Phoenix Strike', 'combat', {
      count: 20,
      note: 'Max Phoenix Strike at the respec; it drives Meteor, Chain Lightning and the freezing chaos ice.',
      sources: [nightmare(4834), nightmare(4917), endgame()],
    }),
    ...steps(42, 53, 'Claws of Thunder', 'combat', {
      note: 'Max Claws of Thunder next; it reaches 20 at level 53.',
      sources: [nightmare(4834), hell(102), endgame()],
    }),
    ...steps(54, 72, 'Blades of Ice', 'combat', {
      note: 'Max Blades of Ice next; it reaches 20 at level 72.',
      sources: [rotwHell(364), rotwHell(371), endgame()],
    }),
    ...steps(73, 75, 'Claw Mastery', 'defensive', {
      note: 'Softcore attack rating sink: leftover points go into Claw Mastery so charge-ups land.',
      sources: [rotwHell(12499), rotwHell(12504), endgame()],
    }),
  ],
  respecNote:
    "Use Akara's free respec at the end of Act 1 Nightmare at level 41. The 44 points are 40 level-up points plus the four Normal quest points: Phoenix Strike 20, Claws of Thunder 8, Burst of Speed 4, and one point in Claw Mastery, Psychic Hammer, Tiger Strike, Dragon Talon, Dragon Claw, Fists of Fire, Cobra Strike, Blades of Ice, Weapon Block, Cloak of Shadows, Mind Blast and Fade. The SC video named Phoenix Strike, Claws of Thunder, Burst of Speed 4, Cloak of Shadows and Mind Blast; the prerequisite one-pointers are derived from the game prerequisite chains and rebalanced to hit 44 exactly. Waiting until Act 4 Nightmare like the HC runs is a slower and safer alternative.",
  respecSources: [
    nightmare(4834),
    nightmare(4838),
    nightmare(4917),
    nightmare(5061),
    rotwNightmare(11027),
    endgame(),
    d2data(),
  ],
}
