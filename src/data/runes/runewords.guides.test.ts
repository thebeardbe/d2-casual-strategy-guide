import { describe, expect, it } from 'vitest'
import { findRunewordById, runewords } from './runewords'
import * as baseFindModule from './baseFind'
import { RUNEWORD_GUIDES, itemGuidesFor } from './runewordGuides'
import { cubeGuidesFor } from './socketGuide'

function guideNames(id: string): string[] {
  return itemGuidesFor(findRunewordById(id)!).map((guide) => guide.name)
}

describe('runeword guide data', () => {
  it('maps every runeword to at least one resolved item guide with Larzuk, Find and Buy advice', () => {
    expect(Object.keys(RUNEWORD_GUIDES).sort()).toEqual(
      runewords.map((word) => word.id).sort(),
    )
    for (const word of runewords) {
      const keys = RUNEWORD_GUIDES[word.id]
      expect(Array.isArray(keys), `${word.name} guide keys`).toBe(true)
      expect(keys.length, `${word.name} guide keys`).toBeGreaterThan(0)
      const guides = itemGuidesFor(word)
      expect(guides, `${word.name} resolved guides`).toHaveLength(keys.length)
      for (const guide of guides) {
        expect(guide.name.trim(), `${word.name} guide name`).not.toBe('')
        expect(guide.larzuk, `${word.name} ${guide.name} Larzuk`).toBeTruthy()
        expect(guide.larzuk!.trim(), `${word.name} ${guide.name} Larzuk text`).not.toBe('')
        expect(guide.find, `${word.name} ${guide.name} Find`).toBeTruthy()
        expect(guide.find!.trim(), `${word.name} ${guide.name} Find text`).not.toBe('')
        expect(guide.buy.trim(), `${word.name} ${guide.name} Buy`).not.toBe('')
      }
    }
  })

  it('attaches BASE_NOTES to runewords and exposes no BASE_FIND map', () => {
    expect('BASE_FIND' in baseFindModule).toBe(false)
    expect(Object.keys(baseFindModule)).toEqual(['BASE_NOTES'])
    const notes = baseFindModule.BASE_NOTES
    for (const [id, note] of Object.entries(notes)) {
      const word = findRunewordById(id)
      expect(word, `${id} runeword exists`).toBeDefined()
      expect(word!.baseNote, `${id} baseNote`).toBe(note)
      expect(note.trim(), `${id} BASE_NOTES value`).not.toBe('')
    }
    expect(
      runewords.filter((word) => word.baseNote !== undefined),
      'every baseNote comes from BASE_NOTES',
    ).toHaveLength(Object.keys(notes).length)
    expect(findRunewordById('spirit')!.baseNote).toBe(
      'Paladin shields work from character level 25. A Monarch shield needs 156 Strength and character level 54.',
    )
  })
})

describe('reviewed guide mappings', () => {
  it('adds Bow and Staff guides to Insight instead of only polearms', () => {
    const names = guideNames('insight')
    expect(names).toEqual([
      'Any 4-socket polearm (for the Act II mercenary)',
      'Colossus Voulge',
      'Bow',
      'Staff',
    ])
    expect(names).toContain('Bow')
    expect(names).toContain('Staff')
    const guides = itemGuidesFor(findRunewordById('insight')!)

    const polearm = guides[0]
    expect(polearm.larzuk).toBe(
      'a white polearm at item level 26–40 gets 4 from Larzuk; below 26 he gives 3, above 40 he gives 6.',
    )
    expect(polearm.larzuk).toContain('below 26 he gives 3')
    expect(polearm.larzuk).toContain('above 40 he gives 6')

    const bow = guides.find((guide) => guide.name === 'Bow')!
    expect(bow.larzuk).toContain('item level 26–40 gives 4 sockets')
    expect(bow.larzuk).toContain('above 40 he gives 6')
    expect(bow.larzuk).toContain('below 26 he gives 3')
    expect(bow.find).toBe('Normal areas 26–40 or Nightmare areas 36–40')
    expect(bow.findAreas).toEqual([
      { difficulty: 'normal', min: 26, max: 40 },
      { difficulty: 'nightmare', min: 36, max: 40 },
    ])
    expect(bow.buy).toMatch(/no Normal vendor sells 4-socket bows/i)

    const staff = guides.find((guide) => guide.name === 'Staff')!
    expect(staff.larzuk).toContain('Larzuk never gives 4')
    expect(staff.find).toContain('drop or cube')
    expect(staff.findAreas).toBeUndefined()
    expect(staff.buy).toMatch(/no Normal vendor sells 4-socket staves/i)
  })

  it('adds Voodoo Head, Grimoire and Paladin shield guides to Vigilance instead of only Bone Shield', () => {
    const names = guideNames('vigilance')
    expect(names).toEqual([
      'Bone Shield, Spiked Shield or Small Shield',
      'Voodoo Head (Necromancer shield)',
      'Grimoire',
      'Paladin shield (auric)',
    ])
    expect(names).not.toEqual(['Bone Shield, Spiked Shield or Small Shield'])
    const guides = itemGuidesFor(findRunewordById('vigilance')!)

    const voodoo = guides.find((guide) => guide.name.startsWith('Voodoo Head'))!
    expect(voodoo.larzuk).toContain('cap at 2 sockets')
    expect(voodoo.larzuk).toContain('any white Voodoo Head gets 2')
    expect(voodoo.find).toBe('drop from Normal onward')
    expect(voodoo.buy).toMatch(/no Normal vendor sells socketed Voodoo Heads/i)

    const grimoire = guides.find((guide) => guide.name === 'Grimoire')!
    expect(grimoire.larzuk).toBe(
      '2 sockets at item level 25 or less; at item level 26+ he can give 3.',
    )
    expect(grimoire.find).toContain('cube')

    const paladin = guides.find((guide) => guide.name === 'Paladin shield (auric)')!
    expect(paladin.larzuk).toContain('never get 2 from Larzuk')
    expect(paladin.larzuk).toContain('dropped or use the cube')
    expect(paladin.buy).toBe('Fara in Act II Normal can sell 2-socket shields.')
  })

  it('adds axe bases to Grief alongside Phase Blade with the 5-cap and 6-cap details', () => {
    const names = guideNames('grief')
    expect(names).toEqual(['Phase Blade', 'Ettin Axe or Decapitator'])
    const guides = itemGuidesFor(findRunewordById('grief')!)
    const axe = guides.find((guide) => guide.name === 'Ettin Axe or Decapitator')!
    expect(axe.larzuk).toContain('Ettin Axe from area level 70+')
    expect(axe.larzuk).toContain('Decapitator from 73+')
    expect(axe.larzuk).toContain('both cap at 5 sockets')
    expect(axe.larzuk).toContain('Berserker Axe and Champion Axe cap at 6')
    expect(axe.larzuk).toContain('would get 6')
    expect(axe.find).toBe('Hell, area level 70+')
    expect(axe.findAreas).toEqual([{ difficulty: 'hell', min: 70, max: 87 }])
  })

  it('adds a staff base to Heart of the Oak alongside Flail, and staff never gets 4 from Larzuk', () => {
    const names = guideNames('heart-of-the-oak')
    expect(names).toEqual(['Flail', 'Any staff'])
    const guides = itemGuidesFor(findRunewordById('heart-of-the-oak')!)
    const staff = guides.find((guide) => guide.name === 'Any staff')!
    expect(staff.larzuk).toContain('Larzuk never gives 4')
    expect(staff.larzuk).toContain('item level 25 or less')
    expect(staff.larzuk).toContain('item level 26+')
    expect(staff.find).toContain('4-socket')
    expect(staff.find).toContain('drop')
    expect(staff.buy).toMatch(/no Normal vendor sells 4-socket staves/i)
  })

  it('adds Small Crescent, Feral Axe and Legendary Mallet guides to Oath alongside Balrog Blade', () => {
    const names = guideNames('oath')
    expect(names).toEqual([
      'Balrog Blade',
      'Small Crescent, Feral Axe or Legendary Mallet',
    ])
    const guides = itemGuidesFor(findRunewordById('oath')!)
    const other = guides.find((guide) => guide.name.startsWith('Small Crescent'))!
    expect(other.larzuk).toContain('all three cap at 4 sockets')
    expect(other.larzuk).toContain('Small Crescent drops from area level 61+')
    expect(other.larzuk).toContain('Feral Axe from 57+')
    expect(other.larzuk).toContain('Legendary Mallet from 82+')
    expect(other.find).toContain('Small Crescent 61+')
    expect(other.find).toContain('Feral Axe 57+')
    expect(other.find).toContain('Legendary Mallet 82+')
    expect(other.findAreas).toEqual([
      { difficulty: 'nightmare', min: 57, max: 68 },
      { difficulty: 'hell', min: 67, max: 87 },
    ])
  })

  it('removes Berserker Axe from the Asylum two-hander guide and cube notes', () => {
    const asylum = findRunewordById('asylum')!
    const [guide] = itemGuidesFor(asylum)
    expect(guide.name).toBe('Two-handed weapon')
    expect(guide.larzuk).toBe(
      'Colossus Blade, War Pike, Archon Staff and Giant Thresher cap at 6 and drop in Hell area level 85; he gives 6.',
    )
    expect(guide.larzuk).not.toMatch(/Berserker/i)
    expect(guide.find).not.toMatch(/Berserker/i)
    expect(guide.buy).not.toMatch(/Berserker/i)
    expect(asylum.baseNote).toMatch(/axes do not/i)
    expect(cubeGuidesFor(asylum).flatMap((line) => line.notes).join(' ')).not.toMatch(
      /Berserker/i,
    )
  })

  it('keeps the polearm 4-socket item level 26–40 wording for Rampage', () => {
    const rampage = findRunewordById('rampage')!
    const [guide] = itemGuidesFor(rampage)
    expect(guide.larzuk).toContain('item level 26–40 gets 4 from Larzuk')
    expect(guide.larzuk).toContain('below 26 he gives 3')
    expect(guide.larzuk).toContain('above 40 he gives 6')
  })

  it('gives Neophyte the Akara staff and scepter buy line', () => {
    const [guide] = itemGuidesFor(findRunewordById('neophyte')!)
    expect(guide.buy).toBe(
      'Akara in Act I Normal sells 2-socket staves and scepters; orbs, claws and clubs have to drop or come from the cube.',
    )
  })

  it('does not claim clubs cap higher than 2 in the Neophyte Larzuk guide', () => {
    const [neophyte] = itemGuidesFor(findRunewordById('neophyte')!)
    expect(neophyte.larzuk).not.toMatch(/\bclubs\b[^;.]*cap higher/i)
    expect(neophyte.larzuk).toContain('orbs, claws and clubs (item level 25 or less) get 2 from Larzuk')
    expect(neophyte.larzuk).toContain('scepters and staves cap higher')
  })

  it('gives Broad Sword a Hell link matching its Normal, Nightmare or Hell find text', () => {
    const [guide] = itemGuidesFor(findRunewordById('spirit')!).filter(
      (entry) => entry.name === 'Broad Sword',
    )
    expect(guide.find).toBe('any area level 26 or higher (Normal Act IV–V, Nightmare or Hell).')
    expect(guide.findAreas).toEqual([
      { difficulty: 'normal', min: 26, max: 43 },
      { difficulty: 'nightmare', min: 36, max: 68 },
      { difficulty: 'hell', min: 67, max: 87 },
    ])
  })

  it('does not repeat the item level parenthetical in the Crystal Sword bullet', () => {
    const [crystal] = itemGuidesFor(findRunewordById('spirit')!).filter(
      (entry) => entry.name === 'Crystal Sword',
    )
    expect(crystal.larzuk).toBe(
      'item level 26–40 gives 4 sockets. Above 40 he gives 6, below 26 he gives 3.',
    )
    expect(crystal.larzuk).not.toContain('the area level')
    expect(crystal.larzuk).not.toContain('area level where')
  })
})
