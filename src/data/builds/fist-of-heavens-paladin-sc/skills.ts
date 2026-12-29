import type { SkillPlan, SkillStep, SkillTree, SourceRef } from '../types'
import { SOURCE, src } from './sources'

const mpE = (): SourceRef => src(SOURCE.maxrollEndgame)
const mpL = (): SourceRef => src(SOURCE.maxrollLeveling)
const d2data = (): SourceRef => src(SOURCE.d2data)
const hcNormal = (at: number): SourceRef => src(SOURCE.hcNormal, at)
const hcNm = (at: number): SourceRef => src(SOURCE.hcNightmare, at)
const scNormal = (at: number): SourceRef => src(SOURCE.scNormal, at)
const rbFoh = (): SourceRef => src(SOURCE.rbFoh)
const rbConviction = (): SourceRef => src(SOURCE.rbConviction)
const rbHolyShield = (): SourceRef => src(SOURCE.rbHolyShield)

interface StepOptions {
  count?: number
  quest?: string
  note?: string
  derived?: boolean
  sources: SourceRef[]
}

function buildStep(level: number, skill: string, tree: SkillTree, options: StepOptions): SkillStep {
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
  for (let level = from; level <= to; level += 1) out.push(buildStep(level, skill, tree, options))
  return out
}

const single = (
  level: number,
  skill: string,
  tree: SkillTree,
  note: string,
  sources: SourceRef[],
  derived = false,
  extra?: Pick<StepOptions, 'count' | 'quest'>,
): SkillStep =>
  buildStep(level, skill, tree, { ...(extra ?? {}), note, ...(derived ? { derived: true } : {}), sources })

export const SKILL_PLAN: SkillPlan = {
  preRespec: [
    single(2, 'Sacrifice', 'combat', 'Sacrifice is your first damage boost and opens Zeal, Vengeance and Conversion.', [hcNormal(157), hcNormal(173), d2data()]),
    single(3, 'Might', 'offensive', 'Might is the first link of the Conviction chain.', [hcNormal(187), d2data()]),
    single(6, 'Holy Bolt', 'combat', 'Holy Bolt unlocks at 6, pierces and hits demons and undead.', [hcNormal(469), hcNormal(472), scNormal(5096), d2data()]),
    single(6, 'Holy Bolt', 'combat', 'The Normal Den of Evil point goes into Holy Bolt.', [hcNormal(469), d2data()], true, { quest: 'den-of-evil' }),
    ...steps(7, 11, 'Holy Bolt', 'combat', { sources: [hcNormal(469), scNormal(5096)] }),
    single(12, 'Smite', 'combat', 'Prerequisite for Charge and Holy Shield in D2.', [d2data()], true),
    single(12, 'Charge', 'combat', 'Charge is your mobility skill and a Holy Shield prerequisite.', [hcNormal(994), d2data()]),
    single(12, 'Zeal', 'combat', 'Prerequisite for Vengeance in D2.', [d2data()], true),
    ...steps(13, 17, 'Holy Bolt', 'combat', { sources: [hcNormal(1838), d2data()] }),
    single(18, 'Vengeance', 'combat', 'Vengeance unlocks at 18 and is the prerequisite for Conversion.', [d2data()], true),
    single(19, 'Blessed Hammer', 'combat', 'Blessed Hammer unlocks at 18 and is a prerequisite for Fist of the Heavens and Holy Shield.', [d2data()], true),
    single(20, 'Holy Bolt', 'combat', 'Keep maxing Holy Bolt.', [hcNormal(469), d2data()]),
    single(20, 'Holy Bolt', 'combat', 'The Normal Radament point goes into Holy Bolt.', [hcNm(31), d2data()], true, { quest: 'radament' }),
    ...steps(21, 24, 'Holy Bolt', 'combat', { sources: [hcNormal(469), d2data()] }),
    single(25, 'Holy Shield', 'combat', 'Holy Shield needs Charge and Blessed Hammer; press it before packs.', [hcNormal(5928), rbHolyShield(), d2data()]),
    ...steps(26, 27, 'Holy Bolt', 'combat', {
      note: 'Holy Bolt reaches 20 at level 27.',
      sources: [hcNormal(8588), d2data()],
    }),
    single(29, 'Conversion', 'combat', 'Conversion unlocks at 24 and is the prerequisite for Fist of the Heavens.', [d2data()], true),
    single(30, 'Holy Fire', 'offensive', 'Prerequisite for Holy Freeze on the way to Conviction.', [d2data()], true),
    single(30, 'Thorns', 'offensive', 'Prerequisite for Sanctuary and Conviction; one Normal Izual point goes here.', [d2data()], true, { quest: 'izual' }),
    single(30, 'Holy Freeze', 'offensive', 'Shared prerequisite for Sanctuary and Holy Shock; the other Normal Izual point goes here.', [d2data()], true, { quest: 'izual' }),
    single(30, 'Salvation', 'defensive', 'One point in Salvation before Nightmare; it is retaken after the level 50 respec.', [hcNormal(3374), d2data()]),
    single(31, 'Sanctuary', 'offensive', 'Sanctuary unlocks at 24 and is the prerequisite for Conviction.', [d2data()], true),
    single(32, 'Conviction', 'offensive', 'Conviction unlocks at 30; keep it on while you cast Fist of the Heavens.', [hcNormal(3403), rbConviction(), d2data()], true),
    ...steps(33, 49, 'Fist of the Heavens', 'combat', {
      note: 'Fist of the Heavens unlocks at 30 and becomes your main skill on packs.',
      sources: [hcNormal(8592), hcNormal(8068), d2data()],
    }),
  ],
  respecLevel: 50,
  postRespec: [
    single(50, 'Sacrifice', 'combat', 'Prerequisite for Zeal, Vengeance and Conversion.', [d2data()], true),
    single(50, 'Zeal', 'combat', 'Prerequisite for Vengeance.', [d2data()], true),
    single(50, 'Smite', 'combat', 'Prerequisite for Charge and Holy Shield.', [d2data()], true),
    single(50, 'Charge', 'combat', 'One point for mobility and a Holy Shield prerequisite.', [mpE(), d2data()], true),
    single(50, 'Vengeance', 'combat', 'Prerequisite for Conversion.', [d2data()], true),
    single(50, 'Conversion', 'combat', 'Prerequisite for Fist of the Heavens.', [d2data()], true),
    single(50, 'Holy Bolt', 'combat', 'Maxed first; it also feeds the Holy Bolts released by Fist of the Heavens.', [hcNm(9296), mpE(), rbFoh(), d2data()], false, { count: 20 }),
    single(50, 'Blessed Hammer', 'combat', 'Prerequisite for Fist of the Heavens and Holy Shield.', [d2data()], true),
    single(50, 'Fist of the Heavens', 'combat', 'Main skill on packs; the last point comes at level 51.', [mpE(), rbFoh(), d2data()], false, { count: 19 }),
    single(50, 'Might', 'offensive', 'Prerequisite for Holy Fire.', [d2data()], true),
    single(50, 'Holy Fire', 'offensive', 'Prerequisite for Holy Freeze.', [d2data()], true),
    single(50, 'Thorns', 'offensive', 'Prerequisite for Sanctuary.', [d2data()], true),
    single(50, 'Holy Freeze', 'offensive', 'Prerequisite for Sanctuary and Holy Shock.', [d2data()], true),
    single(50, 'Sanctuary', 'offensive', 'Prerequisite for Conviction.', [d2data()], true),
    single(50, 'Conviction', 'offensive', 'Primary aura; it only boosts the lightning half of Fist of the Heavens.', [hcNormal(3403), mpE(), rbConviction(), d2data()]),
    single(50, 'Holy Shield', 'combat', 'One point plus Dexterity for block; check block with it active.', [mpE(), rbHolyShield(), d2data()]),
    single(51, 'Fist of the Heavens', 'combat', 'Fist of the Heavens reaches 20 here.', [mpE(), rbFoh(), d2data()]),
    ...steps(52, 67, 'Conviction', 'offensive', {
      note: 'Conviction needs skill level 25 with +skills for the -150% resistance cap; this plan reaches 17 hard points by level 67.',
      sources: [hcNm(8232), hcNm(9241), rbConviction(), mpE()],
    }),
    single(68, 'Salvation', 'defensive', 'Retake Salvation as part of the final one-point chains.', [mpE(), hcNormal(3374), d2data()], true),
    single(69, 'Prayer', 'defensive', 'Prerequisite for Cleansing and Vigor.', [d2data()], true),
    single(70, 'Cleansing', 'defensive', 'Prerequisite for Vigor.', [d2data()], true),
    single(71, 'Defiance', 'defensive', 'Prerequisite for Vigor.', [d2data()], true),
    single(72, 'Vigor', 'defensive', 'One point in Vigor for movement; Maxroll lists it as a one-pointer.', [mpE(), d2data()], true),
    single(73, 'Blessed Aim', 'offensive', 'Prerequisite for Concentration and Fanaticism.', [d2data()], true),
    single(74, 'Concentration', 'offensive', 'Prerequisite for Fanaticism.', [d2data()], true),
    single(75, 'Fanaticism', 'offensive', 'One point in Fanaticism to buff your mercenary against animal lightning immunes.', [mpE(), hcNormal(8601), d2data()], true),
  ],
  respecNote:
    "Use Akara's free respec at level 50 in Nightmare Act 3. The 53 points placed now are 49 level-up points plus the four Normal quest points, and include the twelve prerequisite one-pointers the printed Maxroll list omits. The 2 Nightmare quest points from Den of Evil and Radament are already earned before this respec but are intentionally left unspent (held) for the Endgame page, together with the 2 Nightmare Izual points and 4 Hell quest points, for 8 held points total; spend them on the Endgame page as 3 Conviction and 5 Holy Shock. Holy Bolt is maxed, Fist of the Heavens starts at 19 with the last point at 51, and Conviction and Holy Shield start at one point each.",
  respecSources: [hcNm(3582), hcNm(3596), scNormal(10288), mpE(), mpL(), d2data()],
}
