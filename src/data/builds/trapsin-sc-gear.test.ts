import { describe, expect, it } from 'vitest'
import {
  ITEM_REQUIREMENTS,
  findBuildById,
  resolveBuildEndgame,
  resolveBuildLevel,
  resolveGearGuide,
} from './index'
import { runewordsForVersion } from '../runes/runewords'
import type { CharacterBuild } from './types'

interface ResolvedRefLike {
  sourceId: string
  label: string
  url: string
  at?: number
  derived?: boolean
  note?: string
}

function requireTrapsinSc(): CharacterBuild {
  const build = findBuildById('trapsin-sc')
  if (!build) throw new Error('Missing trapsin-sc build')
  return build
}

function collectRefs(value: unknown): ResolvedRefLike[] {
  if (Array.isArray(value)) return value.flatMap(collectRefs)
  if (value && typeof value === 'object') {
    const record = value as Record<string, unknown>
    if (
      typeof record.sourceId === 'string' &&
      typeof record.label === 'string' &&
      typeof record.url === 'string'
    ) {
      return [record as unknown as ResolvedRefLike]
    }
    return Object.values(record).flatMap(collectRefs)
  }
  return []
}

function refKey(ref: ResolvedRefLike): string {
  return `${ref.sourceId}|${ref.at ?? ''}|${ref.derived ? '1' : '0'}|${ref.note ?? ''}`
}

function gearRunewordIds(build: CharacterBuild): string[] {
  const ids: string[] = []
  for (const milestone of build.milestones.gear) {
    if (milestone.runewordId) ids.push(milestone.runewordId)
  }
  for (const slot of build.endgame.gear) {
    for (const option of slot.options) {
      if (option.runewordId) ids.push(option.runewordId)
    }
  }
  for (const slot of build.endgame.mercenary.gear) {
    for (const option of slot.options) {
      if (option.runewordId) ids.push(option.runewordId)
    }
  }
  return ids
}

const ZERO_REQUIREMENT = /no\s+(?:strength|str)\b/i

const build = requireTrapsinSc()
const pages = Array.from({ length: build.lastLevel }, (_, index) =>
  resolveBuildLevel(build, index + 1),
)
const endgamePage = resolveBuildEndgame(build)
const sourceById = new Map(build.sources.map((source) => [source.id, source]))

function endgameOption(slotId: string, item: string) {
  const slots = [...endgamePage.endgame.gear, ...endgamePage.endgame.mercenary.gear]
  return slots
    .find((slot) => slot.slot === slotId)
    ?.options.find((option) => option.item === item)
}

describe('trapsin-sc quests and gear milestones', () => {
  it('includes the required quest reminders with concrete rewards and sources', () => {
    const quests = build.milestones.quests
    const byId = new Map(quests.map((quest) => [quest.id, quest]))
    const expectedIds = [
      'early-den-of-evil',
      'early-radament',
      'early-izual',
      'early-lam-esen',
      'early-larzuk-socket',
      'early-anya',
      'mid-akara-respec',
      'late-charsi-imbue',
    ]
    for (const id of expectedIds) {
      const quest = byId.get(id)
      expect(quest, `quest ${id}`).toBeDefined()
      if (!quest) continue
      expect(quest.action.trim(), `${id} action`).not.toBe('')
      expect(quest.reward.trim(), `${id} reward`).not.toBe('')
      expect(quest.sources.length, `${id} sources`).toBeGreaterThan(0)
      expect(quest.level, `${id} level`).toBeGreaterThanOrEqual(1)
      expect(quest.level, `${id} level`).toBeLessThanOrEqual(build.lastLevel)
      expect(quest.act, `${id} act`).toBeGreaterThanOrEqual(1)
      expect(quest.act, `${id} act`).toBeLessThanOrEqual(5)
      expect(quest.action, `${id} em-dash`).not.toContain('\u2014')
      for (const ref of quest.sources) {
        expect(sourceById.has(ref.sourceId), `${id} source ${ref.sourceId}`).toBe(true)
      }
      expect(
        pages[quest.level - 1].quests.some((pageQuest) => pageQuest.id === id),
        `${id} appears on level ${quest.level}`,
      ).toBe(true)
    }

    const den = byId.get('early-den-of-evil')
    expect(den?.level).toBe(5)
    expect(`${den?.reward} ${den?.action}`).toMatch(/\+1 skill point/i)
    expect(`${den?.reward} ${den?.action}`).toMatch(/Den of Evil/i)

    const radament = byId.get('early-radament')
    expect(radament?.level).toBe(14)
    expect(radament?.reward).toBe('+1 skill point.')
    expect(`${radament?.reward} ${radament?.action}`).not.toMatch(/vendor|discount/i)
    expect(`${radament?.action}`).toMatch(/Radament/i)
    expect(`${radament?.action}`).toMatch(/counts this reward once/i)

    const izual = byId.get('early-izual')
    expect(izual?.level).toBe(25)
    expect(`${izual?.reward} ${izual?.action}`).toMatch(/\+2 skill points/i)
    expect(`${izual?.action}`).toMatch(/Izual/i)
    expect(`${izual?.action}`).toMatch(/before the level 38 respec/i)

    const lamEsen = byId.get('early-lam-esen')
    expect(lamEsen?.level).toBe(25)
    expect(lamEsen?.reward).toMatch(/\+5 stat points/i)
    expect(lamEsen?.reward).toMatch(/Vitality/)
    expect(lamEsen?.action).toMatch(/Talk to Alkor/)
    expect(lamEsen?.action).toMatch(/Ruined Temple in Kurast Bazaar/)
    expect(lamEsen?.action).toMatch(/return it to Alkor for 5 stat points/)
    expect(`${lamEsen?.reward} ${lamEsen?.action}`).toMatch(/5 stat points/i)
    expect(`${lamEsen?.reward} ${lamEsen?.action}`).toMatch(/Vitality/i)
    expect(`${lamEsen?.reward} ${lamEsen?.action}`).not.toMatch(/\+5 attribute points/i)
    expect(`${lamEsen?.reward} ${lamEsen?.action}`).not.toMatch(/Jade Figurine/i)
    expect(`${lamEsen?.reward} ${lamEsen?.action}`).not.toMatch(/Sewers/i)

    const larzuk = byId.get('early-larzuk-socket')
    expect(larzuk?.level).toBe(26)
    expect(`${larzuk?.reward} ${larzuk?.action}`).toMatch(/socket/i)
    expect(`${larzuk?.action}`).toMatch(/Crystal or Broad Sword/i)
    expect(`${larzuk?.action}`).toMatch(/Cow Level/i)

    const anya = byId.get('early-anya')
    expect(anya?.level).toBe(31)
    expect(`${anya?.reward} ${anya?.action}`).toMatch(/\+10%?.*resistance/i)
    expect(`${anya?.action}`).toMatch(/Frozen River/i)

    const akara = byId.get('mid-akara-respec')
    expect(akara?.level).toBe(38)
    expect(`${akara?.reward} ${akara?.action}`).toMatch(/respec/i)
    expect(`${akara?.action}`).toMatch(/Lightning Sentry, Death Sentry/i)
    expect(`${akara?.action}`).toMatch(/one-point prerequisites/i)

    const charsi = byId.get('late-charsi-imbue')
    expect(charsi?.level).toBe(66)
    expect(`${charsi?.reward} ${charsi?.action}`).toMatch(/imbue/i)
    expect(`${charsi?.action}`).toMatch(/boots, gloves or a helm/i)
  })

  it('gives every gear milestone concrete numeric requirements and stat checks', () => {
    expect(build.milestones.gear.length).toBeGreaterThan(0)
    for (const milestone of build.milestones.gear) {
      const page = pages[milestone.level - 1]
      const resolved = page.gear.find(
        (item) => item.item === milestone.item && item.slot === milestone.slot,
      )
      expect(resolved, `level ${milestone.level} ${milestone.item}`).toBeDefined()
      if (!resolved) continue
      const context = `level ${milestone.level} ${milestone.item}`
      expect(resolved.requirement.trim(), `${context} requirement`).not.toBe('')
      expect(resolved.requirement, `${context} placeholder`).not.toMatch(
        /check the item tooltip/i,
      )
      expect(resolved.requirement, `${context} unpinned placeholder`).not.toMatch(
        /No single base is pinned/i,
      )
      expect(resolved.requirement, `${context} em-dash`).not.toContain('\u2014')
      expect(resolved.statCheck?.trim(), `${context} statCheck`).not.toBe('')
      expect(resolved.statCheck, `${context} statCheck placeholder`).not.toMatch(
        /check the item tooltip/i,
      )
      expect(resolved.sources.length, `${context} sources`).toBeGreaterThan(0)
      for (const ref of resolved.sources) {
        expect(sourceById.has(ref.sourceId), `${context} source ${ref.sourceId}`).toBe(true)
      }
      if (!ZERO_REQUIREMENT.test(resolved.requirement)) {
        expect(resolved.requirement, `${context} numeric requirement`).toMatch(/\d/)
      }
      if (resolved.requiredStrength !== undefined && resolved.requiredStrength > 0) {
        expect(resolved.requirement, `${context} required Strength`).toContain(
          String(resolved.requiredStrength),
        )
      }
      if (resolved.requiredDexterity !== undefined && resolved.requiredDexterity > 0) {
        expect(resolved.requirement, `${context} required Dexterity`).toContain(
          String(resolved.requiredDexterity),
        )
      }
    }
  })

  it('resolves the key gear milestones from the d2data base values', () => {
    expect(ITEM_REQUIREMENTS['Crystal Sword'].reqstr).toBe(43)
    expect(ITEM_REQUIREMENTS['Broad Sword'].reqstr).toBe(48)
    expect(ITEM_REQUIREMENTS['Long Sword']).toEqual({ reqstr: 55, reqdex: 39, levelreq: 0 })
    expect(ITEM_REQUIREMENTS['Kite Shield'].reqstr).toBe(47)
    expect(ITEM_REQUIREMENTS['Greater Talons']).toEqual({ reqstr: 79, reqdex: 79, levelreq: 37 })
    expect(ITEM_REQUIREMENTS['Greater Claws']).toEqual({ reqstr: 76, reqdex: 76, levelreq: 33 })
    expect(ITEM_REQUIREMENTS['Quhab']).toEqual({ reqstr: 57, reqdex: 57, levelreq: 21 })
    expect(ITEM_REQUIREMENTS['Suwayyah']).toEqual({ reqstr: 99, reqdex: 99, levelreq: 44 })
    expect(ITEM_REQUIREMENTS['Phase Blade']).toEqual({ reqstr: 25, reqdex: 136, levelreq: 54 })
    expect(ITEM_REQUIREMENTS['Monarch'].reqstr).toBe(156)
    expect(ITEM_REQUIREMENTS['Thresher']).toEqual({ reqstr: 152, reqdex: 118, levelreq: 53 })
    expect(ITEM_REQUIREMENTS['Bill']).toEqual({ reqstr: 95, reqdex: 0, levelreq: 25 })

    const level2 = pages[1]
    expect(level2.gear.find((item) => item.item === 'Dagger')?.requirement).toBe(
      'No Strength or Dexterity requirement.',
    )

    const level11 = pages[10]
    const belt = level11.gear.find((item) => item.item === '3-row belt')
    expect(belt?.requirement).toBe('Belt base: 25 Str / level 0')
    expect(belt?.requiredStrength).toBe(25)

    const level17 = pages[16]
    const stealth = level17.gear.find((item) => item.item === 'Stealth')
    expect(stealth?.runewordId).toBe('stealth')
    expect(stealth?.requirement).toContain('Quilted 12')
    expect(stealth?.requirement).toContain('Studded 27')

    const level19 = pages[18]
    const leaf = level19.gear.find((item) => item.item === 'Leaf')
    expect(leaf?.base).toBe('Short Staff')
    expect(leaf?.runewordId).toBe('leaf')
    expect(leaf?.requirement).toBe('No Str or Dex requirement')

    const level24 = pages[23]
    const teleport = level24.gear.find((item) => item.item === 'Staff of Teleportation')
    expect(teleport?.requirement).toContain('shop staves need level 24')
    expect(teleport?.note).toContain('Teleport charges')

    const level26 = pages[25]
    const spirit = level26.gear.find((item) => item.item === 'Spirit')
    expect(spirit?.requirement).toBe('43 Str')
    expect(spirit?.requiredStrength).toBe(43)
    expect(spirit?.runes).toBe('Tal + Thul + Ort + Amn')
    expect(spirit?.action).toMatch(/Larzuk/i)
    const pledge = level26.gear.find((item) => item.item === "Ancient's Pledge")
    expect(pledge?.requirement).toBe('47 Str')
    expect(pledge?.requiredStrength).toBe(47)

    const level27 = pages[26]
    const lore = level27.gear.find((item) => item.item === 'Lore')
    expect(lore?.requirement).toContain('Cap 0')
    expect(lore?.requirement).toContain('Full Helm 41')
    expect(lore?.runewordId).toBe('lore')

    const level29 = pages[28]
    const rhyme = level29.gear.find((item) => item.item === 'Rhyme')
    expect(rhyme?.optional).toBe(true)
    expect(rhyme?.requirement).toBe('25 Str')

    const level30 = pages[29]
    const wand = level30.gear.find((item) => item.item === 'Wand of Lower Resistance')
    expect(wand?.derived).toBe(true)
    expect(wand?.base).toBe('Bone Wand')
    expect(wand?.requirement).toBe('No Str or Dex requirement')
    expect(wand?.action).toMatch(/Akara or Drognan/i)
    expect(wand?.action).toMatch(/30 and 35/)
    expect(wand?.action).toMatch(/charges/i)
    expect(wand?.note).toMatch(/not a \+2 Lower Resist wand/i)

    const level42 = pages[41]
    const insight = level42.gear.find((item) => item.item === 'Insight')
    expect(insight?.slot).toBe('merc-weapon')
    expect(insight?.requirement).toBe('Bill 95 Str / level 25; Insight requires level 27')
    expect(insight?.requiredStrength).toBe(95)
    expect(insight?.statCheck).toContain('Mercenary item')

    const level45 = pages[44]
    const bulwark = level45.gear.find((item) => item.item === 'Bulwark')
    expect(bulwark?.slot).toBe('merc-helm')
    expect(bulwark?.requirement).toBe('115 Str / level 25')
    expect(bulwark?.requiredStrength).toBe(115)
    expect(bulwark?.statCheck).toContain('Mercenary item')
    const smoke = level45.gear.find((item) => item.item === 'Smoke')
    expect(smoke?.optional).toBe(true)
    expect(smoke?.derived).toBe(true)
    expect(smoke?.requirement).toContain('Quilted 12')

    const level66 = pages[65]
    const amulet = level66.gear.find((item) => item.item === 'Prismatic Amulet (crafted)')
    expect(amulet?.slot).toBe('amulet')
    expect(amulet?.derived).toBe(true)
    expect(amulet?.requirement).toBe('Crafted item: no Strength or Dexterity requirement.')
    expect(amulet?.statCheck).toBe('Crafted item: no Strength or Dexterity requirement.')
    expect(amulet?.action).toMatch(/Craft a Prismatic Amulet/i)
    const ring = level66.gear.find((item) => item.item === 'Cobalt Ring (crafted)')
    expect(ring?.slot).toBe('ring')
    expect(ring?.derived).toBe(true)
    expect(ring?.requirement).toBe('Crafted item: no Strength or Dexterity requirement.')
    expect(ring?.action).toMatch(/Craft a Cobalt Ring/i)
  })

  it('only references runewords that exist in both supported versions', () => {
    const ids = gearRunewordIds(build)
    expect(ids.length).toBeGreaterThan(0)
    const d2rIds = new Set(runewordsForVersion('d2r').map((word) => word.id))
    const rotwIds = new Set(runewordsForVersion('d2r-rotw').map((word) => word.id))
    for (const id of ids) {
      expect(d2rIds.has(id), `${id} exists in d2r`).toBe(true)
      expect(rotwIds.has(id), `${id} exists in d2r-rotw`).toBe(true)
    }
    for (const id of [
      'stealth',
      'leaf',
      'spirit',
      'ancients-pledge',
      'lore',
      'rhyme',
      'insight',
      'bulwark',
      'smoke',
      'enigma',
      'heart-of-the-oak',
      'call-to-arms',
      'infinity',
      'duress',
      'treachery',
    ]) {
      expect(ids, `runeword ${id} referenced`).toContain(id)
    }
  })
})

describe('trapsin-sc gear guide config', () => {
  it('uses the claw and gear keep guide with valid priorities, keep list and sources', () => {
    const guide = build.gearGuide
    expect(guide.title.trim()).not.toBe('')
    expect(guide.hint.trim()).not.toBe('')
    expect(guide.intro.trim()).not.toBe('')
    expect(guide.keepTitle).toBe('Which claws and gear to keep')
    expect(guide.keepIntro.trim()).not.toBe('')
    expect(guide.priorities.length).toBeGreaterThan(0)
    expect(guide.keep.length).toBeGreaterThan(0)
    expect(guide.keepSources.length).toBeGreaterThan(0)

    for (const priority of guide.priorities) {
      expect(priority.name.trim(), 'priority name').not.toBe('')
      expect(priority.why.trim(), `${priority.name} why`).not.toBe('')
      expect(priority.sources.length, `${priority.name} sources`).toBeGreaterThan(0)
      for (const ref of priority.sources) {
        expect(sourceById.has(ref.sourceId), `${priority.name} source ${ref.sourceId}`).toBe(true)
      }
    }
    expect(guide.priorities.some((priority) => priority.derived === true)).toBe(true)

    for (const line of guide.keep) {
      expect(line.trim(), 'keep line').not.toBe('')
      expect(line, `em-dash in keep line ${line}`).not.toContain('\u2014')
      expect(line, `keep placeholder ${line}`).not.toMatch(/check the item tooltip/i)
    }
    for (const ref of guide.keepSources) {
      expect(sourceById.has(ref.sourceId), `keep source ${ref.sourceId}`).toBe(true)
    }

    const keepText = guide.keep.join('\n')
    expect(keepText).toMatch(
      /Greater Talons \(79 Strength and 79 Dexterity, level 37, speed -30, 3 sockets\)/,
    )
    expect(keepText).toMatch(/Greater Claws \(76\/76, level 33, speed -20, 3 sockets\)/)
    expect(keepText).toMatch(/Quhab \(57\/57, level 21\)/)
    expect(keepText).toMatch(/Runic Talons \(115\/115, level 60, speed -30\)/)
    expect(keepText).toMatch(
      /Crystal Sword \(43 Strength\), Broad Sword \(48 Strength\) and Long Sword \(55 Strength, 39 Dexterity/,
    )
    expect(keepText).toMatch(
      /Phase Blade \(25 Strength, 136 Dexterity, level 54\)/,
    )
    expect(keepText).toMatch(/4-socket Monarch \(156 Strength, level 54\)/)
    expect(keepText).toMatch(/3-socket Kite Shield \(47 Strength, no movement penalty\)/)
    expect(keepText).toMatch(/2-socket Bone Shield \(25 Strength\)/)
    expect(keepText).toMatch(
      /Circlet level 16, Coronet level 39, Tiara level 52, Diadem level 64, 0 Strength/,
    )
    expect(keepText).toMatch(
      /Bill \(95 Strength, level 25\), Partizan \(113 Strength and 67 Dexterity, level 23\) and Thresher \(152 Strength and 118 Dexterity, level 53\)/,
    )

    const resolved = resolveGearGuide(build)
    expect(resolved.gearGuide.title).toBe(guide.title)
    expect(resolved.gearGuide.hint).toBe(guide.hint)
    expect(resolved.gearGuide.intro).toBe(guide.intro)
    expect(resolved.gearGuide.keepTitle).toBe(guide.keepTitle)
    expect(resolved.gearGuide.keepIntro).toBe(guide.keepIntro)
    expect(resolved.gearGuide.keep).toEqual(guide.keep)
    expect(resolved.gearGuide.priorities.map((item) => item.name)).toEqual(
      guide.priorities.map((item) => item.name),
    )
    for (const priority of resolved.gearGuide.priorities) {
      expect(priority.sources.length, `${priority.name} resolved sources`).toBeGreaterThan(0)
      for (const ref of priority.sources) {
        expect(sourceById.has(ref.sourceId), `${priority.name} source ${ref.sourceId}`).toBe(true)
        expect(ref.label.trim()).not.toBe('')
        expect(ref.url).toMatch(/^https?:\/\//)
        expect(() => new URL(ref.url)).not.toThrow()
      }
    }
    for (const ref of resolved.gearGuide.keepSources) {
      expect(sourceById.has(ref.sourceId), `resolved keep source ${ref.sourceId}`).toBe(true)
      expect(ref.label.trim()).not.toBe('')
      expect(ref.url).toMatch(/^https?:\/\//)
    }

    for (const page of pages) {
      expect(page.gearGuide.title).toBe(guide.title)
      expect(page.gearGuide.keepTitle).toBe(guide.keepTitle)
      expect(page.gearGuide.keep).toEqual(guide.keep)
    }
    expect(endgamePage.gearGuide.title).toBe(guide.title)
    expect(endgamePage.gearGuide.keepTitle).toBe(guide.keepTitle)
    expect(endgamePage.gearGuide.keep).toEqual(guide.keep)
  })
})

describe('trapsin-sc endgame completeness', () => {
  it('fills the skill plan, stat targets, mercenary, breakpoints, farming spots and notes', () => {
    const endgame = endgamePage.endgame
    expect(endgame.summary.trim()).not.toBe('')
    expect(endgame.summary).toMatch(/Softcore/)
    expect(endgame.summarySources.length).toBeGreaterThan(0)
    for (const ref of endgame.summarySources) {
      expect(sourceById.has(ref.sourceId), `summary source ${ref.sourceId}`).toBe(true)
    }

    expect(endgame.skillPlan.currentAt75.trim()).not.toBe('')
    expect(endgame.skillPlan.currentAt75).toContain('78 points spent')
    for (const phrase of [
      '20 Lightning Sentry',
      '20 Charged Bolt Sentry',
      '20 Shock Web',
      '9 Death Sentry',
      '2 Fire Blast',
      '3 Burst of Speed',
      '1 Cloak of Shadows',
      '1 Mind Blast',
      '1 Claw Mastery',
      '1 Psychic Hammer',
    ]) {
      expect(endgame.skillPlan.currentAt75, `currentAt75 ${phrase}`).toContain(phrase)
    }
    expect(endgame.skillPlan.finalTarget.trim()).not.toBe('')
    expect(endgame.skillPlan.finalTarget).toMatch(
      /Maxroll endgame maxes Lightning Sentry, Shock Web, Charged Bolt Sentry, Death Sentry and Fire Blast/,
    )
    expect(endgame.skillPlan.finalTarget).toMatch(
      /one point each in Burst of Speed, Fade, Cloak of Shadows, Mind Blast and Weapon Block/,
    )
    expect(endgame.skillPlan.remaining).toContain('8 Nightmare and Hell quest skill points')
    expect(endgame.skillPlan.remaining).toContain('Den of Evil, Radament and Izual')
    expect(endgame.skillPlan.remaining).toMatch(/4 per difficulty/)
    expect(endgame.skillPlan.remaining).toMatch(
      /Nightmare and Hell Lam Esen's Tome adds 10 more stat points for Vitality/,
    )
    expect(endgame.skillPlan.remaining).toMatch(/86-point core/)
    expect(endgame.skillPlan.remaining).toMatch(/Without a respec/)
    expect(endgame.skillPlan.remaining).toMatch(/6 Death Sentry \(9 to 15\)/)
    expect(endgame.skillPlan.remaining).toMatch(/Fade 1 and Weapon Block 1/)
    expect(endgame.skillPlan.differenceNote?.trim()).not.toBe('')
    expect(endgame.skillPlan.differenceNote).toMatch(/SC Hell run preferred maxing Fire Blast earlier/)
    expect(endgame.skillPlan.sources.length).toBeGreaterThan(0)
    for (const ref of endgame.skillPlan.sources) {
      expect(sourceById.has(ref.sourceId), `skill plan source ${ref.sourceId}`).toBe(true)
    }

    expect(endgame.statTargets).toHaveLength(4)
    expect(endgame.statTargets.map((target) => target.stat)).toEqual([
      'Strength',
      'Dexterity',
      'Vitality',
      'Energy',
    ])
    for (const target of endgame.statTargets) {
      expect(target.target.trim(), `${target.stat} target`).not.toBe('')
      expect(target.note.trim(), `${target.stat} note`).not.toBe('')
      expect(target.target, `${target.stat} em-dash`).not.toContain('\u2014')
      expect(target.note, `${target.stat} em-dash`).not.toContain('\u2014')
      expect(target.sources.length, `${target.stat} sources`).toBeGreaterThan(0)
      for (const ref of target.sources) {
        expect(sourceById.has(ref.sourceId), `${target.stat} source ${ref.sourceId}`).toBe(true)
      }
    }
    const statText = new Map(
      endgame.statTargets.map((target) => [target.stat, `${target.target} ${target.note}`]),
    )
    expect(statText.get('Strength')).toMatch(/48 for a Broad Sword Spirit base and a 47 Strength Kite Shield/)
    expect(statText.get('Strength')).toMatch(/79 with 79 Dexterity for dual Greater Talons/)
    expect(statText.get('Strength')).toMatch(/156 only for a Monarch/)
    expect(statText.get('Strength')).toMatch(/Strength does not increase trap or Fire Blast damage/)
    expect(statText.get('Strength')).toMatch(/The level 75 plan has 28 Strength points for 48 total/)
    expect(statText.get('Dexterity')).toMatch(/Base 20 for the Spirit sword and shield path/)
    expect(statText.get('Dexterity')).toMatch(/79 for dual Greater Talons/)
    expect(statText.get('Dexterity')).toMatch(/136 for a Phase Blade Crescent Moon/)
    expect(statText.get('Dexterity')).toMatch(/Softcore has no block target/)
    expect(statText.get('Dexterity')).toMatch(/Base 20 covers Crystal Sword, Broad Sword and Kite Shield/)
    expect(statText.get('Dexterity')).toMatch(/Maxroll Hardcore invests Dexterity to 75% block with Stormshield/)
    expect(statText.get('Dexterity')).toMatch(/Softcore puts nothing beyond gear into Dexterity/)
    expect(statText.get('Vitality')).toMatch(/All remaining points; 347 points at level 75 in this plan/)
    expect(statText.get('Vitality')).toMatch(/3 life per point/)
    expect(statText.get('Vitality')).toMatch(
      /The 375 points at level 75 are 28 Strength, 0 Dexterity, 347 Vitality and 0 Energy, including the 5 Normal Lam Esen points/,
    )
    expect(statText.get('Energy')).toMatch(/Base 25 is enough; none after the respec/)
    expect(statText.get('Energy')).toMatch(/trap kills do not give mana per kill/)
    expect(statText.get('Energy')).toMatch(/Maxroll puts 10 points into Energy at levels 2-3/)
    expect(statText.get('Energy')).toMatch(/which has 0 Energy/)

    const playerSlots = [
      'weapon',
      'offhand',
      'helm',
      'body',
      'gloves',
      'belt',
      'boots',
      'amulet',
      'ring',
      'charms',
      'weapon-swap',
    ]
    expect(endgame.gear.map((slot) => slot.slot)).toEqual(playerSlots)
    expect(endgame.mercenary.gear.map((slot) => slot.slot)).toEqual([
      'merc-weapon',
      'merc-armor',
      'merc-helm',
    ])

    for (const slot of [...endgame.gear, ...endgame.mercenary.gear]) {
      expect(slot.label.trim(), `${slot.slot} label`).not.toBe('')
      expect(slot.options.length, `${slot.slot} options`).toBeGreaterThan(0)
      const tiers = new Set(slot.options.map((option) => option.tier))
      for (const tier of ['budget', 'mid', 'best'] as const) {
        expect(tiers.has(tier), `${slot.slot} has ${tier} option`).toBe(true)
      }
      for (const option of slot.options) {
        const context = `${slot.slot} ${option.item}`
        expect(option.item.trim(), `${context} item`).not.toBe('')
        expect(option.why.trim(), `${context} why`).not.toBe('')
        expect(option.requirement.trim(), `${context} requirement`).not.toBe('')
        expect(option.requirement, `${context} placeholder`).not.toMatch(/check the item tooltip/i)
        expect(option.requirement, `${context} unpinned`).not.toMatch(/No single base is pinned/i)
        expect(option.requirement, `${context} em-dash`).not.toContain('\u2014')
        expect(option.why, `${context} why em-dash`).not.toContain('\u2014')
        expect(option.sources.length, `${context} sources`).toBeGreaterThan(0)
        for (const ref of option.sources) {
          expect(sourceById.has(ref.sourceId), `${context} source ${ref.sourceId}`).toBe(true)
        }
        if (!ZERO_REQUIREMENT.test(option.requirement)) {
          expect(option.requirement, `${context} numeric requirement`).toMatch(/\d/)
        }
        if (option.requiredStrength !== undefined && option.requiredStrength > 0) {
          expect(option.requirement, `${context} required Strength`).toContain(
            String(option.requiredStrength),
          )
        }
        if (option.requiredDexterity !== undefined && option.requiredDexterity > 0) {
          expect(option.requirement, `${context} required Dexterity`).toContain(
            String(option.requiredDexterity),
          )
        }
      }
    }

    expect(endgameOption('weapon', 'Spirit')).toMatchObject({
      tier: 'budget',
      base: '4-socket Crystal Sword',
      runewordId: 'spirit',
      requirement: '4-socket Crystal Sword base: 43 Str; Spirit requires level 25',
      requiredStrength: 43,
    })
    expect(endgameOption('weapon', 'Spirit (Long Sword)')).toMatchObject({
      requirement: '4-socket Long Sword base: 55 Str / 39 Dex; Spirit requires level 25',
      requiredStrength: 55,
      requiredDexterity: 39,
    })
    expect(endgameOption('weapon', 'Heart of the Oak')).toMatchObject({
      base: 'Flail',
      requirement: 'Flail base: 41 Str / 35 Dex; Heart of the Oak requires level 55',
      requiredStrength: 41,
      requiredDexterity: 35,
    })
    expect(endgameOption('weapon', 'Cunning Greater Talons of Quickness')).toMatchObject({
      tier: 'best',
      base: 'Greater Talons',
      requirement: '79 Str / 79 Dex / level 37',
      requiredStrength: 79,
      requiredDexterity: 79,
    })
    expect(endgameOption('weapon', 'Crescent Moon')).toMatchObject({
      base: 'Phase Blade',
      requirement: '25 Str / 136 Dex / level 54',
      requiredStrength: 25,
      requiredDexterity: 136,
    })
    expect(endgameOption('weapon', 'Spirit')?.runewordId).toBe('spirit')
    expect(endgameOption('offhand', "Ancient's Pledge")).toMatchObject({
      tier: 'budget',
      requirement: "3-socket Kite Shield base: 47 Str; Ancient's Pledge requires level 21",
      requiredStrength: 47,
    })
    expect(endgameOption('offhand', 'Rhyme')).toMatchObject({
      requirement: '2-socket Bone Shield base: 25 Str; Rhyme requires level 29',
      requiredStrength: 25,
    })
    expect(endgameOption('offhand', 'Spirit Monarch')).toMatchObject({
      requirement: 'Monarch base: 156 Str / level 54; Spirit runes require level 25',
    })
    expect(endgameOption('offhand', 'Lidless Wall')).toMatchObject({
      requirement: '58 Str / level 41',
      requiredStrength: 58,
    })
    expect(endgameOption('helm', 'Lore')?.requirement).toContain('Cap 0')
    expect(endgameOption('helm', 'Lore')?.requirement).toContain('Lore requires level 27')
    expect(endgameOption('helm', 'Hearth')?.requirement).toContain('Winged Helm 115')
    expect(endgameOption('helm', 'Hearth')?.requirement).toContain('Hearth requires level 35')
    expect(endgameOption('helm', 'Harlequin Crest')).toMatchObject({
      requirement: '50 Str / level 62',
      requiredStrength: 50,
    })
    expect(endgameOption('helm', "Griffon's Eye")).toMatchObject({
      requirement: 'level 76',
      requiredStrength: 0,
      requiredDexterity: 0,
    })
    expect(endgameOption('body', 'Enigma')).toMatchObject({
      requirement: 'Mage Plate base: 55 Str; Enigma requires level 65',
      requiredStrength: 55,
    })
    expect(endgameOption('body', 'Treachery')?.requirement).toContain('Treachery requires level 43')
    expect(endgameOption('gloves', 'Magefist')).toMatchObject({
      requirement: '45 Str / level 23',
      requiredStrength: 45,
    })
    expect(endgameOption('gloves', 'Laying of Hands')).toMatchObject({
      requirement: 'Bramble Mitts base: 50 Str / level 42; Laying of Hands requires level 63',
    })
    expect(endgameOption('gloves', 'Magefist')?.why).toMatch(/\+1 fire skills raises Fire Blast/)
    expect(endgameOption('gloves', 'Heavy Gloves of Alacrity')?.requirement).toBe(
      'No Str or Dex requirement',
    )
    expect(endgameOption('belt', 'Shopped life and resistance belt')?.requirement).toBe(
      'Belt base: 25 Str / level 0',
    )
    expect(endgameOption('belt', "Verdungo's Hearty Cord")).toMatchObject({
      requirement: '106 Str / level 63',
      requiredStrength: 106,
    })
    expect(endgameOption('belt', 'Arachnid Mesh')).toMatchObject({
      requirement: '50 Str / level 80',
      requiredStrength: 50,
    })
    expect(endgameOption('belt', "Tal Rasha's Fire-Spun Cloth")).toMatchObject({
      requirement:
        "Mesh Belt base: 58 Str / level 25; Tal Rasha's Fire-Spun Cloth requires level 53",
    })
    expect(endgameOption('boots', 'Magic 30 FRW boots')?.requirement).toBe(
      'Heavy Boots base: 18 Str / level 0',
    )
    expect(endgameOption('boots', 'War Traveler')).toMatchObject({
      requirement: '95 Str / level 42',
      requiredStrength: 95,
    })
    expect(endgameOption('boots', "Aldur's Advance")).toMatchObject({
      requirement: '95 Str / level 45',
      requiredStrength: 95,
    })
    expect(endgameOption('boots', 'Gore Rider')).toMatchObject({
      requirement: 'War Boots base: 125 Str / level 25; Gore Rider requires level 47',
    })
    expect(endgameOption('amulet', 'Prismatic Amulet (crafted)')?.requirement).toBe(
      'Crafted item: no Strength or Dexterity requirement.',
    )
    expect(endgameOption('amulet', "Mara's Kaleidoscope")).toMatchObject({
      requirement: 'level 67',
      requiredStrength: 0,
      requiredDexterity: 0,
    })
    expect(endgameOption('amulet', "Highlord's Wrath")).toMatchObject({
      requirement: 'Amulet: no Strength or Dexterity requirement; requires level 65',
    })
    expect(endgameOption('ring', "Stone of Jordan or Bul-Kathos' Wedding Band")).toMatchObject({
      requirement: "Stone of Jordan: level 29; Bul-Kathos' Wedding Band: level 58",
    })
    expect(endgameOption('charms', 'Crack of the Heavens')).toMatchObject({
      requirement: 'level 75',
      requiredStrength: 0,
      requiredDexterity: 0,
    })
    expect(endgameOption('charms', 'Hellfire Torch and Annihilus')).toMatchObject({
      requirement: 'Hellfire Torch: level 75; Annihilus: level 70',
    })
    expect(endgameOption('weapon-swap', 'Staff of Teleportation')?.requirement).toContain(
      'shop staves need level 24 for Teleport charges',
    )
    expect(endgameOption('weapon-swap', 'Wand of Lower Resistance')?.requirement).toBe(
      'No Str or Dex requirement',
    )
    expect(endgameOption('weapon-swap', 'Call to Arms')).toMatchObject({
      requirement: 'Flail base: 41 Str / 35 Dex; Call to Arms requires level 57',
      requiredStrength: 41,
      requiredDexterity: 35,
    })
    expect(endgameOption('weapon-swap', 'Spirit Monarch')).toMatchObject({
      requirement: 'Monarch base: 156 Str / level 54; Spirit runes require level 25',
    })

    expect(endgameOption('merc-weapon', 'Insight')).toMatchObject({
      tier: 'budget',
      requirement: '4-socket Bill base: 95 Str; Insight requires level 27',
      requiredStrength: 95,
    })
    expect(endgameOption('merc-weapon', 'Infinity')).toMatchObject({
      tier: 'best',
      requirement: '4-socket Thresher base: 152 Str / 118 Dex; Infinity requires level 63',
      requiredStrength: 152,
      requiredDexterity: 118,
    })
    expect(endgameOption('merc-weapon', 'Kelpie Snare')).toMatchObject({
      requirement: '77 Str / 25 Dex / level 33',
      requiredStrength: 77,
      requiredDexterity: 25,
    })
    expect(endgameOption('merc-armor', 'Fortitude')).toMatchObject({
      requirement: 'Sacred Armor base: 232 Str / level 66; Fortitude requires level 59',
    })
    expect(endgameOption('merc-armor', 'Duress')?.requirement).toContain('Duress requires level 47')
    expect(endgameOption('merc-helm', 'Bulwark')).toMatchObject({
      requirement: '3-socket Winged Helm base: 115 Str; Bulwark requires level 35',
      requiredStrength: 115,
    })
    expect(endgameOption('merc-helm', "Andariel's Visage")).toMatchObject({
      requirement: '102 Str / level 83',
      requiredStrength: 102,
    })

    expect(endgame.mercenary.choice.trim()).not.toBe('')
    expect(endgame.mercenary.note.trim()).not.toBe('')
    expect(endgame.mercenary.differenceNote?.trim()).not.toBe('')
    expect(endgame.mercenary.differenceNote).toMatch(/Maxroll endgame requires Infinity, Fortitude and Andariel's Visage/)
    expect(endgame.mercenary.differenceNote).toMatch(/SC Hell run never had Infinity/)
    expect(endgame.mercenary.differenceNote).toMatch(/Crescent Moon self-wield plus a mercenary Infinity/)
    expect(endgame.mercenary.sources.length).toBeGreaterThan(0)
    for (const ref of endgame.mercenary.sources) {
      expect(sourceById.has(ref.sourceId), `mercenary source ${ref.sourceId}`).toBe(true)
    }

    expect(endgame.breakpoints.length).toBeGreaterThan(0)
    for (const breakpoint of endgame.breakpoints) {
      expect(breakpoint.name.trim(), 'breakpoint name').not.toBe('')
      expect(breakpoint.target.trim(), `${breakpoint.name} target`).not.toBe('')
      expect(breakpoint.note.trim(), `${breakpoint.name} note`).not.toBe('')
      expect(breakpoint.sources.length, `${breakpoint.name} sources`).toBeGreaterThan(0)
      for (const ref of breakpoint.sources) {
        expect(sourceById.has(ref.sourceId), `${breakpoint.name} source ${ref.sourceId}`).toBe(true)
      }
    }
    const trapSpeed = endgame.breakpoints.find((breakpoint) =>
      /Trap-laying speed/i.test(breakpoint.name),
    )
    expect(trapSpeed?.target).toBe('IAS and weapon speed, not FCR.')
    expect(`${trapSpeed?.note}`).toMatch(/attack speed breakpoints and Burst of Speed/)
    expect(`${trapSpeed?.note}`).toMatch(/use an IAS calculator for claw breakpoints/)
    expect(`${trapSpeed?.note}`).toMatch(/IAS calculator/)
    const fcr = endgame.breakpoints.find((breakpoint) =>
      /Faster Cast Rate/i.test(breakpoint.name),
    )
    expect(fcr?.target).toBe(
      '65% on the Maxroll Standard package; 102% on the Maxroll Magic Find package.',
    )
    expect(`${fcr?.note}`).toMatch(
      /FCR only speeds up Teleport, Mind Blast and Cloak of Shadows, not trap laying/,
    )
    expect(`${fcr?.note}`).toMatch(/Griffon's Eye, Arachnid Mesh and Magefist/)
    const fhr = endgame.breakpoints.find((breakpoint) =>
      /Faster Hit Recovery/i.test(breakpoint.name),
    )
    expect(fhr?.target).toMatch(/At least 48% FHR/)
    const fbr = endgame.breakpoints.find((breakpoint) =>
      /Faster Block Rate/i.test(breakpoint.name),
    )
    expect(fbr?.target).toBe(
      'No Softcore target; 32% FBR only on Hardcore with a block setup.',
    )
    expect(`${fbr?.note}`).toMatch(/Maxroll Hardcore aims for the 32% FBR breakpoint with Stormshield/)
    const cbf = endgame.breakpoints.find((breakpoint) =>
      /Cannot Be Frozen/i.test(breakpoint.name),
    )
    expect(cbf?.target).toMatch(/Cover it with gear or thawing potions/)
    expect(`${cbf?.note}`).toMatch(/Hearth, Rhyme, Raven Frost or thawing potions/)

    expect(endgame.farmingSpots.length).toBeGreaterThan(10)
    const farmNames = endgame.farmingSpots.map((farm) => farm.name)
    for (const name of [
      'The Countess',
      'Andariel',
      'The Secret Cow Level',
      'Arcane Sanctuary',
      'The Summoner',
      'Lower Kurast',
      'Travincal',
      'Mephisto',
      'Eldritch the Rectifier',
      'Shenk the Overseer',
      'Pindleskin',
      'Nihlathak',
      'Chaos Sanctuary',
      'Diablo',
      'Worldstone Keep and Throne of Destruction',
      'Baal and the Waves',
    ]) {
      expect(farmNames, `farm ${name}`).toContain(name)
    }
    for (const farm of endgame.farmingSpots) {
      expect(farm.name.trim()).not.toBe('')
      expect(farm.target.trim(), `${farm.name} target`).not.toBe('')
      expect(farm.why.trim(), `${farm.name} why`).not.toBe('')
      expect(farm.why, `${farm.name} em-dash`).not.toContain('\u2014')
      expect(farm.sources.length, `${farm.name} sources`).toBeGreaterThan(0)
      expect(farm.fromLevel).toBe(75)
      expect(farm.toLevel).toBe(99)
      for (const ref of farm.sources) {
        expect(sourceById.has(ref.sourceId), `${farm.name} source ${ref.sourceId}`).toBe(true)
      }
    }
    const starters = endgame.farmingSpots.filter((farm) => farm.starter === true)
    const nonStarters = endgame.farmingSpots.filter((farm) => farm.starter !== true)
    expect(starters.length).toBeGreaterThan(0)
    expect(nonStarters.map((farm) => farm.name)).toEqual([
      'Chaos Sanctuary',
      'Diablo',
      'Worldstone Keep and Throne of Destruction',
      'Baal and the Waves',
    ])
    expect(endgame.farmingSpots.find((farm) => farm.name === 'Mephisto')?.why).toMatch(
      /cheesed across the bridge/,
    )
    expect(endgame.farmingSpots.find((farm) => farm.name === 'Arcane Sanctuary')?.why).toMatch(
      /No natural lightning immunes/,
    )

    expect(endgame.notes.length).toBeGreaterThan(0)
    const noteTitles = endgame.notes.map((note) => note.title)
    for (const title of [
      'Softcore priorities',
      'Hardcore differences',
      'Respec timing option',
      'Mercenary Infinity and Crescent Moon',
      'Fire Blast dual spec',
      'Death Sentry and Lightning Sentry conflict',
      'Lightning resistance and trap damage conflict',
      'Spirit base and gear path conflict',
      'Shadow Master warning',
      'Small source conflicts',
    ]) {
      expect(noteTitles, `endgame note ${title}`).toContain(title)
    }
    for (const note of endgame.notes) {
      expect(note.title.trim()).not.toBe('')
      expect(note.text.trim(), `${note.title} text`).not.toBe('')
      expect(note.text, `${note.title} em-dash`).not.toContain('\u2014')
      expect(note.sources.length, `${note.title} sources`).toBeGreaterThan(0)
      for (const ref of note.sources) {
        expect(sourceById.has(ref.sourceId), `${note.title} source ${ref.sourceId}`).toBe(true)
      }
    }
    const noteText = new Map(endgame.notes.map((note) => [note.title, note.text]))
    expect(noteText.get('Softcore priorities')).toMatch(
      /Softcore has no block target and no Hardcore safety requirements/,
    )
    expect(noteText.get('Softcore priorities')).toMatch(
      /Maxroll Standard and Magic Find put Strength and Dexterity only for gear/,
    )
    expect(noteText.get('Hardcore differences')).toMatch(
      /75% block with Stormshield \(Monarch 156 Strength, level 73\)/,
    )
    expect(noteText.get('Hardcore differences')).toMatch(/32% Faster Block Rate/)
    expect(noteText.get('Hardcore differences')).toMatch(/RotW Hardcore runs skipped block/)
    expect(noteText.get('Hardcore differences')).toMatch(/around level 57/)
    expect(noteText.get('Respec timing option')).toMatch(/level 38 to 40/)
    expect(noteText.get('Respec timing option')).toMatch(/level 51 in Act 3/)
    expect(noteText.get('Respec timing option')).toMatch(/cleared Hell at level 70/)
    expect(noteText.get('Mercenary Infinity and Crescent Moon')).toMatch(/Infinity required/)
    expect(noteText.get('Mercenary Infinity and Crescent Moon')).toMatch(/never had Infinity/)
    expect(noteText.get('Mercenary Infinity and Crescent Moon')).toMatch(
      /Crescent Moon self-wield plus a mercenary Infinity/,
    )
    expect(noteText.get('Fire Blast dual spec')).toMatch(/16 to 18 points in Fire Blast/)
    expect(noteText.get('Fire Blast dual spec')).toMatch(/Madawc/)
    expect(noteText.get('Fire Blast dual spec')).toMatch(/Shock Web then Charged Bolt Sentry/)
    expect(noteText.get('Death Sentry and Lightning Sentry conflict')).toMatch(/2021 guide/)
    expect(noteText.get('Death Sentry and Lightning Sentry conflict')).toMatch(
      /D2R changed this so Death Sentry no longer boosts Lightning Sentry/,
    )
    expect(noteText.get('Death Sentry and Lightning Sentry conflict')).toMatch(/9 Death Sentry/)
    expect(noteText.get('Lightning resistance and trap damage conflict')).toMatch(
      /2021 guide says -enemy lightning resistance does not affect traps/,
    )
    expect(noteText.get('Lightning resistance and trap damage conflict')).toMatch(/patch 2.6/)
    expect(noteText.get('Lightning resistance and trap damage conflict')).toMatch(
      /newer Maxroll rule wins/,
    )
    expect(noteText.get('Spirit base and gear path conflict')).toMatch(
      /Long Sword is the fastest Spirit base/,
    )
    expect(noteText.get('Spirit base and gear path conflict')).toMatch(
      /Spirit sword and Ancient's Pledge shield and never used claws/,
    )
    expect(noteText.get('Spirit base and gear path conflict')).toMatch(
      /dual claws are the endgame damage goal/,
    )
    expect(noteText.get('Shadow Master warning')).toMatch(/lowers your damage output/)
    expect(noteText.get('Shadow Master warning')).toMatch(/5-trap maximum/)
    expect(noteText.get('Shadow Master warning')).toMatch(/Mind Blast and Cloak of Shadows/)
    expect(noteText.get('Small source conflicts')).toMatch(/Summary says respec at 36/)
    expect(noteText.get('Small source conflicts')).toMatch(/Respec section says 38/)
    expect(noteText.get('Small source conflicts')).toMatch(/Radament twice/)
    expect(noteText.get('Small source conflicts')).toMatch(/counts that quest point once/)
    expect(noteText.get('Small source conflicts')).toMatch(/Battle Staff and Gnarled Staff/)
    expect(noteText.get('Small source conflicts')).toMatch(
      /any cheap staff with Teleport charges works/,
    )
  })

  it('exposes the shared howToUse, resolved sources and gear guide references on the endgame page', () => {
    expect(endgamePage).not.toHaveProperty('questPointScope')
    expect(endgamePage.howToUse).toEqual(build.howToUse)
    expect(endgamePage.howToUse).toHaveLength(5)
    for (const line of endgamePage.howToUse) {
      expect(line.trim(), 'endgame howToUse line').not.toBe('')
      expect(line.length, `endgame howToUse line length: ${line}`).toBeLessThanOrEqual(200)
    }
    expect(endgamePage.sources.length).toBeGreaterThan(0)
    for (const ref of endgamePage.sources) {
      const source = sourceById.get(ref.sourceId)
      expect(source, `endgame source ${ref.sourceId}`).toBeDefined()
      if (!source) continue
      expect(ref.label).toBe(source.label)
      expect(ref.url).toMatch(/^https?:\/\//)
      expect(() => new URL(ref.url)).not.toThrow()
      if (ref.at !== undefined) {
        expect(source.kind).toBe('video')
        expect(ref.url.endsWith(`&t=${ref.at}s`), `endgame ${ref.url}`).toBe(true)
      }
    }
    for (const ref of collectRefs(endgamePage)) {
      expect(sourceById.has(ref.sourceId), `nested endgame source ${ref.sourceId}`).toBe(true)
    }
    const pageKeys = new Set(endgamePage.sources.map(refKey))
    for (const ref of [
      ...endgamePage.gearGuide.priorities.flatMap((item) => item.sources),
      ...endgamePage.gearGuide.keepSources,
    ]) {
      expect(pageKeys.has(refKey(ref)), `endgame page source ${refKey(ref)}`).toBe(true)
    }
    expect(endgamePage.gearPriorities.map((item) => item.name)).toEqual(
      build.gearGuide.priorities.map((item) => item.name),
    )
    expect(endgamePage.scepters).toEqual(build.gearGuide.keep)
  })
})
