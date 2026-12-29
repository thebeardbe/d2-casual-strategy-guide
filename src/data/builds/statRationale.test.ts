import { describe, expect, it } from 'vitest'
import { BUILDS, findBuildById, resolveBuildEndgame, resolveBuildLevel } from './index'
import type { CharacterBuild, SourceRef, StatRationale } from './types'

const EXPECTED_STATS = ['Strength', 'Dexterity', 'Vitality', 'Energy'] as const

interface RefLike {
  sourceId: string
  label?: string
  url?: string
  at?: number
  derived?: boolean
  note?: string
}

function requireBuild(id: string): CharacterBuild {
  const build = findBuildById(id)
  if (!build) throw new Error(`Missing build ${id}`)
  return build
}

function rationaleFor(build: CharacterBuild, stat: string): StatRationale {
  const entry = build.statPlan.statRationale.find((item) => item.stat === stat)
  if (!entry) throw new Error(`Missing ${build.id} rationale for ${stat}`)
  return entry
}

function refKey(ref: RefLike): string {
  return `${ref.sourceId}|${ref.at ?? ''}|${ref.derived ? '1' : '0'}|${ref.note ?? ''}`
}

function assertSourceRef(build: CharacterBuild, ref: SourceRef): void {
  const source = build.sources.find((entry) => entry.id === ref.sourceId)
  expect(source, `${build.id} source ${ref.sourceId}`).toBeDefined()
  if (source && ref.at !== undefined) {
    expect(source.kind, `${build.id} ${ref.sourceId} timestamped source`).toBe('video')
  }
}

function assertRationaleSourceRef(build: CharacterBuild, ref: SourceRef): void {
  expect(ref.sourceId.trim(), `${build.id} source id`).not.toBe('')
  assertSourceRef(build, ref)
}

function assertResolvedRationale(
  build: CharacterBuild,
  actual: ReturnType<typeof resolveBuildLevel>['statRationale'],
  expected: StatRationale[],
  context: string,
): void {
  expect(actual, `${context} rationale count`).toHaveLength(4)
  expect(actual.map((item) => item.stat), `${context} stats`).toEqual([...EXPECTED_STATS])
  for (const [index, item] of actual.entries()) {
    const source = expected[index]
    expect(item.stat, `${context} stat`).toBe(source.stat)
    expect(item.why, `${context} ${item.stat} why`).toBe(source.why)
    expect(item.derived, `${context} ${item.stat} derived`).toBe(source.derived)
    expect(item.derived, `${context} ${item.stat} not derived`).not.toBe(true)
    expect(item.sources, `${context} ${item.stat} source count`).toHaveLength(source.sources.length)
    for (const [sourceIndex, ref] of item.sources.entries()) {
      const original = source.sources[sourceIndex]
      expect(ref.sourceId, `${context} ${item.stat} source id`).toBe(original.sourceId)
      expect(
        build.sources.some((entry) => entry.id === ref.sourceId),
        `${context} ${item.stat} source ${ref.sourceId} exists`,
      ).toBe(true)
      expect(ref.at, `${context} ${item.stat} source time`).toBe(original.at)
      expect(ref.derived, `${context} ${item.stat} source derived`).toBe(original.derived)
      expect(ref.note, `${context} ${item.stat} source note`).toBe(original.note)
      expect(ref.label.trim(), `${context} ${item.stat} label`).not.toBe('')
      expect(ref.url, `${context} ${item.stat} url`).toMatch(/^https?:\/\//)
      expect(() => new URL(ref.url), `${context} ${item.stat} url parses`).not.toThrow()
    }
  }
}

describe.each(BUILDS.map((build) => [build.id, build] as const))(
  '%s stat rationale data',
  (_id, build) => {
    it('defines four non-derived rationale entries in stat order with non-empty why text and valid sources', () => {
      expect(build.statPlan.statRationale).toHaveLength(4)
      expect(build.statPlan.statRationale.map((item) => item.stat)).toEqual([
        ...EXPECTED_STATS,
      ])
      for (const item of build.statPlan.statRationale) {
        expect(item.why.trim(), `${build.id} ${item.stat} why`).not.toBe('')
        expect(item.why, `${build.id} ${item.stat} em-dash`).not.toContain('\u2014')
        expect(item.derived, `${build.id} ${item.stat} derived flag`).not.toBe(true)
        expect(item.sources.length, `${build.id} ${item.stat} sources`).toBeGreaterThan(0)
        for (const ref of item.sources) {
          assertRationaleSourceRef(build, ref)
        }
        for (const text of [item.why]) {
          expect(text, `${build.id} ${item.stat} source-gap wording`).not.toMatch(
            /no source mentions it|no Trap Assassin source mentions it/i,
          )
        }
      }
    })

    it('resolves the same statRationale and rationale sources onto every level page including respec', () => {
      const expected = build.statPlan.statRationale
      const firstPage = resolveBuildLevel(build, 1)
      assertResolvedRationale(build, firstPage.statRationale, expected, `${build.id} level 1`)

      for (let level = 1; level <= build.lastLevel; level += 1) {
        const page = resolveBuildLevel(build, level)
        const context = `${build.id} level ${level}`
        expect(page.statRationale, `${context} copies level 1 rationale`).toEqual(
          firstPage.statRationale,
        )
        const pageKeys = new Set(page.sources.map(refKey))
        for (const item of page.statRationale) {
          for (const ref of item.sources) {
            expect(
              pageKeys.has(refKey(ref)),
              `${context} page source for ${item.stat} ${refKey(ref)}`,
            ).toBe(true)
          }
        }
      }

      const respecPage = resolveBuildLevel(build, build.statPlan.respecLevel)
      expect(respecPage.statRationale, `${build.id} respec rationale`).toEqual(
        firstPage.statRationale,
      )
    })
  },
)

describe('trapsin-hc stat rationale facts', () => {
  const build = requireBuild('trapsin-hc')
  const plan = build.statPlan
  const reminder = plan.requirementReminder.join('\n')
  const endgame = resolveBuildEndgame(build).endgame

  it('explains Strength as gear-only with belt, sword, shield and Stormshield thresholds', () => {
    const why = rationaleFor(build, 'Strength').why
    expect(why).toMatch(/Gear requirements only/i)
    expect(why).toMatch(/Strength never increases trap or Fire Blast damage/i)
    expect(why).toMatch(/25 for a 3-row belt/i)
    expect(why).toMatch(/43 for a Crystal Sword/i)
    expect(why).toMatch(/48 for a Broad Sword/i)
    expect(why).toMatch(/47 for a Kite Shield/i)
    expect(why).toMatch(/156 for Stormshield/i)
  })

  it('explains Dexterity for baseline Spirit bases, Long Sword, claws and block paths', () => {
    const why = rationaleFor(build, 'Dexterity').why
    expect(why).toMatch(/base 20 Dexterity covers Crystal Sword, Broad Sword and Kite Shield/i)
    expect(why).toMatch(/Long Sword Spirit base needs 39 Dexterity/i)
    expect(why).toMatch(/claws need equal Strength and Dexterity/i)
    expect(why).toMatch(/50\/50 Blade Talons/i)
    expect(why).toMatch(/79\/79 Greater Talons/i)
    expect(why).toMatch(/Gear and block only, never trap damage/i)
    expect(why).toMatch(/75% block with Stormshield/i)
    expect(why).toMatch(/block chance scales with Dexterity/i)
    expect(why).toMatch(/RotW Hardcore path skips block/i)

    expect(reminder).toMatch(/Greater Talons 79\/79 level 37/)
    expect(reminder).toMatch(/Greater Claws 76\/76 level 33/)
    expect(reminder).toMatch(/Quhab 57\/57 level 21/)
    expect(reminder).toMatch(/Baseline Spirit sword and shield route/)
    expect(reminder).toMatch(/Long Sword Spirit needs 55 Strength and 39 Dexterity/)
    expect(reminder).toMatch(/39 Dexterity costs 19 points over the base 20/)
    expect(reminder).toMatch(/55 Strength costs 7 more than the 48 Strength Broad Sword baseline/)
    expect(reminder).toMatch(/about 26 points total out of Vitality/)
    expect(reminder).toMatch(/lays traps slightly faster/i)
    expect(reminder).toMatch(/Block path: Maxroll Hardcore invests Dexterity to 75% block/)
    expect(reminder).toMatch(/Stormshield at 156 Strength and level 73/)
    expect(reminder).toMatch(/RotW Hardcore runs put nothing beyond gear into Dexterity and do not invest in block/)
    expect(reminder).toMatch(/Strength and Dexterity do not increase trap or Fire Blast damage/)
  })

  it('explains Vitality life scaling and Energy with Maxroll versus Hardcore alternatives', () => {
    const vitality = rationaleFor(build, 'Vitality').why
    expect(vitality).toMatch(/3 life per point/i)
    expect(vitality).toMatch(/main Hardcore defence/i)
    expect(vitality).toMatch(/Mind Blast and Cloak of Shadows/i)

    const energy = rationaleFor(build, 'Energy').why
    expect(energy).toMatch(/Base 25 Energy is enough/i)
    expect(energy).toMatch(/Maxroll puts 10 points into Energy at levels 2-3/i)
    expect(energy).toMatch(/optional boost/i)
    expect(energy).toMatch(/trap kills do not give mana per kill/i)
    expect(energy).toMatch(/Hardcore playthrough put those 10 into Vitality/i)
    expect(energy).toMatch(/No Energy after the respec/i)
  })

  it('updates the stat rule descriptions at levels 11, 22-26, late and respec', () => {
    const level11 = resolveBuildLevel(build, 11)
    expect(level11.statRuleNote).toMatch(/Level 11:/)
    expect(level11.statRuleNote).toMatch(/25 total Strength to wear a 3-row belt/)
    expect(level11.statRuleNote).toMatch(/Strength does not raise trap damage/)
    expect(level11.statRuleNote).not.toMatch(/with the Assassin base, enough for a 3-row belt/)

    for (const level of [22, 23, 24]) {
      const page = resolveBuildLevel(build, level)
      expect(page.statRuleNote, `level ${level}`).toMatch(/Levels 22-24:/)
      expect(page.statRuleNote, `level ${level}`).toMatch(/48 Strength for a Broad Sword Spirit base/)
      expect(page.statRuleNote, `level ${level}`).toMatch(/43 for a Crystal Sword/)
      expect(page.statRuleNote, `level ${level}`).toMatch(/47 for a Kite Shield/)
      expect(page.statRuleNote, `level ${level}`).toMatch(/Strength does not raise trap damage/)
      expect(page.statRuleNote, `level ${level}`).toMatch(/Maxroll gives 18 Strength and 2 Vitality across levels 22-25/)
    }

    const level25 = resolveBuildLevel(build, 25)
    expect(level25.statRuleNote).toMatch(/Level 25:/)
    expect(level25.statRuleNote).toMatch(/three points into Strength and two into Vitality/)
    expect(level25.statRuleNote).toMatch(/48 Strength for a Broad Sword Spirit base and a 47 Strength Kite Shield/)
    expect(level25.statRuleNote).toMatch(/move only as much as the base needs from Vitality/)

    const level26 = resolveBuildLevel(build, 26)
    expect(level26.statRuleNote).toMatch(/Level 26:/)
    expect(level26.statRuleNote).toMatch(/48 Strength total/)
    expect(level26.statRuleNote).toMatch(/47 Strength Kite Shield/)
    expect(level26.statRuleNote).toMatch(/Strength does not raise trap damage/)

    for (const level of [39, 75]) {
      const page = resolveBuildLevel(build, level)
      expect(page.statRuleNote, `level ${level}`).toMatch(/Levels 39-75:/)
      expect(page.statRuleNote, `level ${level}`).toMatch(/3 life each/)
      expect(page.statRuleNote, `level ${level}`).toMatch(/claws need both Strength and Dexterity/)
      expect(page.statRuleNote, `level ${level}`).toMatch(/Stormshield block needs Dexterity/)
      expect(page.statRuleNote, `level ${level}`).toMatch(/taking those points out of Vitality/)
    }

    const level38 = resolveBuildLevel(build, 38)
    expect(level38.statPoints.respec).toBe(true)
    expect(level38.statRuleNote).toMatch(/190 stat points/)
    expect(level38.statRuleNote).toMatch(/28 Strength for 48 total/)
    expect(level38.statRuleNote).toMatch(/47 Strength Kite Shield/)
    expect(level38.statRuleNote).toMatch(/all remaining 162 into Vitality for 182 Vitality total and 3 life per point/)
    expect(level38.statRuleNote).toMatch(/RotW Hardcore runs put nothing beyond gear into Dexterity and skip block/)
    expect(level38.statRuleNote).toMatch(/Maxroll Hardcore adds Dexterity for 75% block with Stormshield/)
    expect(level38.statRuleNote).toMatch(/156 Strength, level 73/)
    expect(level38.statRuleNote).toMatch(/Lam Esen's Tome in Act 3 Normal gives 5 stat points at level 25/)
    expect(level38.statRuleNote).toMatch(/included in the level totals before the respec/)
    expect(level38.statRuleNote).toMatch(/10 Nightmare and Hell Lam Esen points \(5 per difficulty\)/)
    expect(level38.statRuleNote).toMatch(/belong on the Endgame page and go into Vitality/)
    expect(level38.statRuleNote).not.toMatch(/5 extra stat points in each difficulty|not counted in the level totals/)
    expect(level38.statRuleNote).toMatch(/Energy gets no points after the respec/)
    expect(level38.statRuleNote).toMatch(/carry mana potions/)
  })

  it('keeps the Lam Esen reminder clean without internal source-gap wording', () => {
    const lamEsen = plan.requirementReminder.find((line) => /Lam Esen's Tome/.test(line))
    expect(lamEsen, 'Lam Esen reminder').toBeDefined()
    expect(lamEsen).toMatch(/Lam Esen's Tome in Act 3 Normal gives 5 stat points/)
    expect(lamEsen).toMatch(/They are included at level 25 and carried into the level 38 respec/)
    expect(lamEsen).toMatch(/10 Nightmare and Hell Lam Esen points \(5 per difficulty\)/)
    expect(lamEsen).toMatch(/Endgame page and go into Vitality/)
    expect(lamEsen).toMatch(/game quest reward/i)
    expect(lamEsen).not.toMatch(/5 extra stat points in each difficulty|not counted in the level totals/)
    expect(lamEsen).not.toMatch(/no source mentions it|no Trap Assassin source mentions it/i)
    expect(plan.respecNote).not.toMatch(/no source mentions it|no Trap Assassin source mentions it/i)

    const statText = [
      plan.respecNote,
      ...plan.early.map((rule) => rule.description),
      ...plan.late.map((rule) => rule.description),
      ...plan.requirementReminder,
      ...plan.statRationale.map((item) => item.why),
    ].join('\n')
    expect(statText).not.toMatch(/no source mentions it|no Trap Assassin source mentions it/i)
    expect(statText).not.toContain('\u2014')
  })

  it('updates the Trapsin endgame stat targets with gear-only Strength and block-path facts', () => {
    const byStat = new Map(endgame.statTargets.map((target) => [target.stat, target]))
    expect([...byStat.keys()]).toEqual([...EXPECTED_STATS])

    const strength = byStat.get('Strength')
    expect(strength?.target).toBe(
      'Enough for gear only: 48 for a Broad Sword Spirit base and 47 for a Kite Shield.',
    )
    expect(strength?.note).toMatch(/Strength does not increase trap or Fire Blast damage/)
    expect(strength?.note).toMatch(/43 Strength for a Crystal Sword/)
    expect(strength?.note).toMatch(/48 for a Broad Sword/)
    expect(strength?.note).toMatch(/47 for a Kite Shield/)
    expect(strength?.note).toMatch(/156 only for Stormshield/)
    expect(strength?.note).toMatch(/Greater Talons needs 79 Strength and 79 Dexterity/)
    expect(strength?.note).toMatch(/every other point to Vitality/)

    const dexterity = byStat.get('Dexterity')
    expect(dexterity?.target).toBe(
      'Base 20 for the Spirit sword and shield baseline; Dexterity to 75% block with Stormshield if you take that path.',
    )
    expect(dexterity?.note).toMatch(/Dexterity does not increase trap or Fire Blast damage/)
    expect(dexterity?.note).toMatch(/Base 20 covers Crystal Sword, Broad Sword and Kite Shield/)
    expect(dexterity?.note).toMatch(/Long Sword Spirit base needs 39 Dexterity \(19 points from Vitality\)/)
    expect(dexterity?.note).toMatch(/lays traps slightly faster/)
    expect(dexterity?.note).toMatch(/Greater Claws 76\/76 or Greater Talons 79\/79/)
    expect(dexterity?.note).toMatch(/block chance scales with Dexterity/)
    expect(dexterity?.note).toMatch(/RotW Hardcore runs skip block/)
    expect(dexterity?.note).toMatch(/nothing beyond gear into Dexterity/)

    const vitality = byStat.get('Vitality')
    expect(vitality?.target).toBe('All remaining points.')
    expect(vitality?.note).toMatch(/Vitality gives 3 life per point/)
    expect(vitality?.note).toMatch(/main Hardcore defence/)
    expect(vitality?.note).toMatch(/Mind Blast and Cloak of Shadows/)
    expect(vitality?.note).toMatch(/Take Strength or Dexterity points out of Vitality only when a gear base needs them/)
    expect(vitality?.note).toMatch(/1,400 life/)
    expect(vitality?.note).toContain(
      'The 10 Nightmare and Hell Lam Esen stat points (5 in each difficulty) go into Vitality.',
    )

    const energy = byStat.get('Energy')
    expect(energy?.target).toBe('Base 25 is enough; none after the respec.')
    expect(energy?.note).toMatch(/Traps are mana-hungry and trap kills do not give mana per kill/)
    expect(energy?.note).toMatch(/Maxroll puts 10 points into Energy at levels 2-3/)
    expect(energy?.note).toMatch(/Hardcore playthrough put those 10 into Vitality/)
    expect(energy?.note).toMatch(/0 Energy/)
  })
})

describe('zealot-paladin-sc stat rationale facts', () => {
  const build = requireBuild('zealot-paladin-sc')
  const plan = build.statPlan
  const endgame = resolveBuildEndgame(build).endgame

  it('explains gear-only Strength, block Dexterity, Vitality life and no Energy', () => {
    const strength = rationaleFor(build, 'Strength').why
    expect(strength).toMatch(/Only to meet gear base requirements/)
    expect(strength).toMatch(/Base 25 Strength covers early gear/)
    expect(strength).toMatch(/move points from Vitality only when a base needs more Strength/)
    expect(strength).toMatch(/Maxroll notes extra Strength also adds Zeal damage/)
    expect(strength).toMatch(/this plan stops at gear/)

    const dexterity = rationaleFor(build, 'Dexterity').why
    expect(dexterity).toMatch(/Dexterity raises block chance/)
    expect(dexterity).toMatch(/two points per level after the level 30 respec/)
    expect(dexterity).toMatch(/75% block with Holy Shield active/)
    expect(dexterity).toMatch(/Phase Blade at 136 Dexterity/)
    expect(dexterity).toMatch(/check the character screen with Holy Shield on/)

    const vitality = rationaleFor(build, 'Vitality').why
    expect(vitality).toMatch(/Vitality is your life pool/)
    expect(vitality).toMatch(/After meeting Strength gear requirements and 75% block with Holy Shield/)
    expect(vitality).toMatch(/all spare points here/)

    const energy = rationaleFor(build, 'Energy').why
    expect(energy).toMatch(/No points needed/)
    expect(energy).toMatch(/Mana comes from gear and leech/)
    expect(energy).toMatch(/respec plan has 0 Energy/)
  })

  it('updates the Paladin stat rule descriptions and requirement reminders', () => {
    const level2 = resolveBuildLevel(build, 2)
    expect(level2.statRuleNote).toMatch(/21 Dexterity with the base 20/)
    expect(level2.statRuleNote).toMatch(/Vitality for life/)

    const level10 = resolveBuildLevel(build, 10)
    expect(level10.statRuleNote).toMatch(/Levels 3-29:/)
    expect(level10.statRuleNote).toMatch(/Leave Strength alone until a gear base needs it/)
    expect(level10.statRuleNote).toMatch(/Vitality each level for life/)

    const level25 = resolveBuildLevel(build, 25)
    expect(level25.statRuleNote).toMatch(/Put them into Vitality for life/)

    const level30 = resolveBuildLevel(build, 30)
    expect(level30.statRuleNote).toMatch(/take only enough Strength for gear base requirements/)
    expect(level30.statRuleNote).toMatch(/Dexterity for 75% block with Holy Shield on because Dexterity raises block chance/)
    expect(level30.statRuleNote).toMatch(/put the rest into Vitality for life/)
    expect(level30.statRuleNote).toMatch(/No points go into Energy; mana comes from gear and leech/)

    const level75 = resolveBuildLevel(build, 75)
    expect(level75.statRuleNote).toMatch(/Levels 30-75:/)
    expect(level75.statRuleNote).toMatch(/Dexterity raises block chance/)
    expect(level75.statRuleNote).toMatch(/Vitality builds your life pool/)
    expect(level75.statRuleNote).toMatch(/adjust Strength and Dexterity for gear requirements at the milestones/)
    expect(level75.statRuleNote).toMatch(/check the character screen with Holy Shield active/)

    expect(plan.requirementReminder).toContain(
      'Strength is only for gear base requirements: move points from Vitality, or from Dexterity once block is capped, whenever a gear base needs more Strength.',
    )
    expect(plan.requirementReminder.join('\n')).toMatch(
      /Base 20 Dexterity plus the level 2 point gives 21/,
    )
    expect(plan.requirementReminder).toContain(
      'Re-check 75% chance to block with Holy Shield active after every shield or gear change; Dexterity raises block chance.',
    )
    expect(plan.requirementReminder).not.toContain(
      'Move points from Vitality, or from Dexterity once block is capped, whenever a gear base needs more Strength.',
    )
    expect(plan.requirementReminder).not.toContain(
      'Re-check 75% chance to block with Holy Shield active after every shield change.',
    )
  })

  it('updates the Paladin endgame stat targets and notes', () => {
    const byStat = new Map(endgame.statTargets.map((target) => [target.stat, target]))
    expect([...byStat.keys()]).toEqual([...EXPECTED_STATS])

    const strength = byStat.get('Strength')
    expect(strength?.target).toBe('Only enough for gear base requirements.')
    expect(strength?.note).toMatch(/Strength is only for meeting gear base requirements/)
    expect(strength?.note).toMatch(/moving points from Vitality only when a base needs more/)
    expect(strength?.note).toMatch(/Maxroll notes extra Strength also adds Zeal damage/)
    expect(strength?.note).toMatch(/this plan treats Strength as a gear requirement only/)

    const dexterity = byStat.get('Dexterity')
    expect(dexterity?.target).toBe(
      'Enough for 75% chance to block with Holy Shield active, plus gear requirements.',
    )
    expect(dexterity?.note).toMatch(/Dexterity raises block chance/)
    expect(dexterity?.note).toMatch(/two points per level after the respec keeps roughly 75% block with Holy Shield active/)
    expect(dexterity?.note).toMatch(/Phase Blade at 136 Dexterity/)
    expect(dexterity?.note).toMatch(/Check the character screen with Holy Shield on after every shield or gear change/)

    const vitality = byStat.get('Vitality')
    expect(vitality?.target).toBe('All remaining points.')
    expect(vitality?.note).toMatch(/Vitality is your life pool/)
    expect(vitality?.note).toMatch(/75% block with Holy Shield/)
    expect(vitality?.note).toMatch(/put every remaining point here/)

    const energy = byStat.get('Energy')
    expect(energy?.target).toBe('None planned.')
    expect(energy?.note).toMatch(/No points needed; mana comes from gear and leech/)
    expect(energy?.note).toMatch(/respec plan has 0 Energy/)
  })
})
