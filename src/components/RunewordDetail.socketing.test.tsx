import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render } from '@testing-library/react'
import { RunewordDetail } from './RunewordDetail'
import { runewords } from '../data/runes/runewords'
import { cubeRecipesFor, itemKindsFor } from '../data/runes/socketGuide'
import type { VersionId } from '../lib/version'

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

function baseDetails() {
  const summary = [...document.querySelectorAll('details > summary')].find((element) =>
    (element.textContent ?? '').startsWith('Base:'),
  )
  const details = summary?.parentElement
  if (!details) throw new Error('No Base details section')
  return details as HTMLElement
}

function socketingExampleDetails(base: HTMLElement) {
  const heading = [...base.querySelectorAll('h3')].find(
    (element) => (element.textContent ?? '').trim() === 'What to get and where',
  )
  const list = heading?.nextElementSibling
  if (!list || list.tagName !== 'UL') return []
  return [...list.children]
    .filter((child) => child.tagName === 'LI')
    .map((item) => ({
      text: [...item.childNodes]
        .filter((node) => node.nodeType === Node.TEXT_NODE)
        .map((node) => node.textContent ?? '')
        .join('')
        .trim(),
      links: [...item.querySelectorAll('a')].map((anchor) => ({
        text: anchor.textContent ?? '',
        href: anchor.getAttribute('href'),
      })),
    }))
}

function socketingExamples(base: HTMLElement) {
  return socketingExampleDetails(base).map((example) => example.text)
}

function renderBase(id: string, version: VersionId = 'lod') {
  const result = render(<RunewordDetail version={version} runewordId={id} />)
  return { ...result, base: baseDetails() }
}

describe('Runeword detail concrete socketing examples', () => {
  it('shows two-socket armor guidance for Stealth and Smoke with Fara and capped bases', () => {
    const expected =
      'Quilted, Leather, Hard Leather and Studded Leather cap at 2 sockets, so Larzuk always gives 2; Fara in Act II Normal sells 2-socket armors.'
    for (const id of ['stealth', 'smoke']) {
      const { base, unmount } = renderBase(id)
      const details = socketingExampleDetails(base)
      expect(details.map((example) => example.text), id).toEqual([expected])
      expect(details[0].links, id).toEqual([])
      expect(base, id).toHaveTextContent('Fara in Act II Normal sells 2-socket armors')
      expect(base, id).toHaveTextContent('Quilted, Leather, Hard Leather and Studded Leather cap at 2 sockets')
      unmount()
    }
  })

  it('shows two-socket staff and helm guidance for Leaf, Lore and Nadir', () => {
    const leafExpected =
      'Buy a 2-socket staff from Akara in Act I Normal or Drognan in Act II Normal.'
    const leaf = renderBase('leaf')
    const leafDetails = socketingExampleDetails(leaf.base)
    expect(leafDetails.map((example) => example.text)).toEqual([leafExpected])
    expect(leafDetails[0].links).toEqual([])
    leaf.unmount()

    const helmExpected =
      'Fara in Act II Normal sells 2-socket helms, and any white Cap caps at 2 sockets, so Larzuk always gives 2.'
    for (const id of ['lore', 'nadir']) {
      const { base, unmount } = renderBase(id)
      const details = socketingExampleDetails(base)
      expect(details.map((example) => example.text), id).toEqual([helmExpected])
      expect(details[0].links, id).toEqual([])
      expect(base, id).toHaveTextContent('Fara in Act II Normal sells 2-socket helms')
      unmount()
    }
  })

  it('shows three-socket armor guidance for Treachery, Duress, Enigma and Hustle armor with a Hell 60+ link', () => {
    const expected =
      'Mage Plate (exceptional, area level 60+, caps at 3 sockets) gets 3 sockets from Larzuk. Dusk Shroud (area level 65+, caps at 4) and Archon Plate (area level 84+, caps at 4) give 4 from Larzuk, which is too many for a 3-socket runeword: find a 3-socket drop or use the cube recipe.'
    const cases: { id: string; version: VersionId }[] = [
      { id: 'treachery', version: 'lod' },
      { id: 'duress', version: 'lod' },
      { id: 'enigma', version: 'lod' },
      { id: 'hustle', version: 'd2r' },
    ]
    for (const { id, version } of cases) {
      const { base, unmount } = renderBase(id, version)
      const details = socketingExampleDetails(base).filter((example) =>
        example.text.startsWith('Mage Plate'),
      )
      expect(details, id).toHaveLength(1)
      expect(details[0].text, id).toBe(expected)
      expect(details[0].links, id).toEqual([
        { text: 'Show Nightmare areas level 60–64', href: `#/${version}/areas/nightmare/60-64` },
        { text: 'Show Hell areas level 67–85', href: `#/${version}/areas/hell/67-85` },
      ])
      expect(base, id).not.toHaveTextContent('Mage Plate elite')
      unmount()
    }
  })

  it('shows three-socket helm guidance with an item level 41+ link', () => {
    const { base, unmount } = renderBase('wisdom', 'd2r')
    const details = socketingExampleDetails(base)
    expect(details).toHaveLength(1)
    expect(details[0].text).toContain(
      'Helms only reach 3 sockets from Larzuk at item level 41+ (late Nightmare and Hell)',
    )
    expect(details[0].text).toContain('find a 3-socket drop or use the cube recipe')
    expect(details[0].links).toEqual([
      { text: 'Show Nightmare areas level 41–64', href: '#/d2r/areas/nightmare/41-64' },
      { text: 'Show Hell areas level 67–85', href: '#/d2r/areas/hell/67-85' },
    ])
    unmount()
  })

  it('shows four-socket armor guidance for Fortitude and Chains of Honor with 67–85 and 84–85 links, never 81+', () => {
    const expected =
      'Dusk Shroud (item level 65+) gets 4 sockets from Larzuk in Hell areas level 67–85 in the codex. Archon Plate (item level 84+) gets 4 sockets too, but only drops in Hell areas level 84–85 in the codex and is not in the Hell Cow Level, which is area level 81.'
    for (const id of ['fortitude', 'chains-of-honor']) {
      const { base, unmount } = renderBase(id)
      const details = socketingExampleDetails(base).filter((example) =>
        example.text.startsWith('Dusk Shroud'),
      )
      expect(details, id).toHaveLength(1)
      expect(details[0].text, id).toBe(expected)
      expect(details[0].links, id).toEqual([
        { text: 'Show Hell areas level 67–85', href: '#/lod/areas/hell/67-85' },
        { text: 'Show Hell areas level 84–85', href: '#/lod/areas/hell/84-85' },
      ])
      expect(details[0].links, id).not.toContainEqual(
        expect.objectContaining({ href: '#/lod/areas/hell/81-99' }),
      )
      expect(details[0].links, id).not.toContainEqual(
        expect.objectContaining({ href: '#/lod/areas/nightmare/65-99' }),
      )
      expect(base, id).not.toHaveTextContent('Show Nightmare areas level 65')
      expect(base, id).not.toHaveTextContent('Show Hell areas level 81–99')
      unmount()
    }
  })

  it('splits polearm socketing guidance for Insight, Infinity and Obedience with corrected caps and links', () => {
    const insight = renderBase('insight')
    const insightDetails = socketingExampleDetails(insight.base)
    expect(insightDetails).toHaveLength(2)
    const insightPolearm = insightDetails.find((example) =>
      example.text.includes('4-socket polearms drop in the Normal Cow Level'),
    )!
    expect(insightPolearm.text).toContain(
      '4-socket polearms drop in the Normal Cow Level (area level 28) for an early mercenary.',
    )
    expect(insightPolearm.text).toContain(
      'white Colossus Voulge from Hell (caps at 4 sockets, area level 64+, so Larzuk always gives 4)',
    )
    expect(insightPolearm.links).toEqual([
      { text: 'Show Normal areas level 26–28', href: '#/lod/areas/normal/26-28' },
      { text: 'Show Hell areas level 67–85', href: '#/lod/areas/hell/67-85' },
    ])
    expect(insightPolearm.links).not.toEqual(
      expect.arrayContaining([
        expect.objectContaining({ text: 'Show Nightmare areas level 64–64' }),
      ]),
    )
    expect(insightDetails.some((example) => example.text.includes('Staves only reach 5 sockets'))).toBe(true)
    insight.unmount()

    const infinity = renderBase('infinity')
    const infinityDetails = socketingExampleDetails(infinity.base)
    expect(infinityDetails).toHaveLength(1)
    expect(infinityDetails[0].text).toBe(
      '4-socket elite polearm from Hell: a white Colossus Voulge (area level 64+) gets 4 sockets from Larzuk. Thresher and Cryptic Axe cap at 5 sockets and Giant Thresher at 6, so find a 4-socket drop (Hell Cow Level, area level 81+) or use the cube recipe.',
    )
    expect(infinityDetails[0].text).not.toContain('Larzuk gives them 5 or 6')
    expect(infinityDetails[0].links).toEqual([
      { text: 'Show Hell areas level 67–85', href: '#/lod/areas/hell/67-85' },
    ])
    expect(infinity.base).not.toHaveTextContent('Infinity and Obedience')
    infinity.unmount()

    const obedience = renderBase('obedience')
    const obedienceDetails = socketingExampleDetails(obedience.base)
    expect(obedienceDetails).toHaveLength(1)
    expect(obedienceDetails[0].text).toBe(
      'A white Thresher (area level 71, caps at 5 sockets) or Cryptic Axe (area level 79, caps at 5) gets 5 sockets from Larzuk; a Giant Thresher would get 6. Hell Cow Level drops can also come with 5 sockets.',
    )
    expect(obedienceDetails[0].links).toEqual([
      { text: 'Show Hell areas level 71–85', href: '#/lod/areas/hell/71-85' },
    ])
    expect(obedience.base).not.toHaveTextContent('Infinity wants 4 sockets')
    obedience.unmount()
  })

  it('shows generic polearm and staff examples for PD2 Rampage without Insight or Infinity text', () => {
    const { base, unmount } = renderBase('rampage', 'pd2')
    const details = socketingExampleDetails(base)
    expect(details.map((example) => example.text)).toEqual([
      '4-socket polearms drop in the Normal Cow Level (area level 28) and as 4-socket drops in Hell; elite Hell bases are best found already socketed or made with the cube recipe.',
      "Staves only reach 5 sockets from Larzuk at item level 1–25 and 6 at item level 26+, capped by the staff's own maximum, so a 4-socket staff has to be a lucky drop or made with the cube recipe.",
    ])
    expect(details.map((example) => example.links)).toEqual([[], []])
    for (const example of details) {
      expect(example.text, example.text).not.toMatch(/Insight|Infinity/)
    }
    expect(base).not.toHaveTextContent(/Insight|Infinity/)
    unmount()
  })

  it('shows corrected Spirit sword and shield guidance with Crystal, Broad, Monarch and Paladin shield lines', () => {
    const { base, unmount } = renderBase('spirit')
    const details = socketingExampleDetails(base)
    expect(details).toHaveLength(4)

    const crystal = details.find((example) => example.text.startsWith('Crystal Sword'))!
    expect(crystal.text).toBe(
      'Crystal Sword with item level 26–40 gives 4 sockets from Larzuk: in the codex that covers Normal areas level 26–28 (Act IV) and Nightmare areas level 36–40 (early Act I). Above item level 40 Larzuk gives 6 sockets, and below 26 he gives 3.',
    )
    expect(crystal.text).toContain('Normal areas level 26–28 (Act IV)')
    expect(crystal.text).toContain('Nightmare areas level 36–40 (early Act I)')
    expect(crystal.text).not.toContain('City of the Damned')
    expect(crystal.text).not.toContain('Normal Cow Level')
    expect(crystal.links).toEqual([
      { text: 'Show Normal areas level 26–28', href: '#/lod/areas/normal/26-28' },
      { text: 'Show Nightmare areas level 36–40', href: '#/lod/areas/nightmare/36-40' },
    ])

    const broad = details.find((example) => example.text.startsWith('Broad Sword:'))!
    expect(broad.text).toBe(
      'Broad Sword: item level 26 or higher gets 4 sockets from Larzuk, and it never gets more than 4.',
    )
    expect(broad.links).toEqual([])

    const monarch = details.find((example) => example.text.startsWith('A white Monarch'))!
    expect(monarch.text).toBe(
      'A white Monarch from Hell (area level 72+, character level 54 to wear) always gets 4 sockets from Larzuk; the Hell Cow Level (area level 81) drops 4-socket ones too.',
    )
    expect(monarch.text).toContain('character level 54 to wear')
    expect(monarch.text).not.toContain('area level 54')
    expect(monarch.links).toEqual([
      { text: 'Show Hell areas level 72–85', href: '#/lod/areas/hell/72-85' },
    ])

    const paladin = details.find((example) =>
      example.text.startsWith('Any white Paladin shield'),
    )!
    expect(paladin.text).toBe(
      'Any white Paladin shield with item level 26+ gets 4 sockets from Larzuk (Normal Act IV or V, Nightmare and Hell all work). Elite ones such as Sacred Targe (area level 63+, character level 47 to wear) drop in Nightmare areas level 63–64 and Hell.',
    )
    expect(paladin.text).toContain('item level 26+')
    expect(paladin.text).toContain('Sacred Targe (area level 63+, character level 47 to wear)')
    expect(paladin.text).not.toContain('Monarch')
    expect(paladin.links).toEqual([
      { text: 'Show Nightmare areas level 63–64', href: '#/lod/areas/nightmare/63-64' },
      { text: 'Show Hell areas level 67–85', href: '#/lod/areas/hell/67-85' },
    ])

    expect(base).toHaveTextContent('The shield version needs 156 Strength.')
    expect(base).not.toHaveTextContent('Shield: same skills')
    unmount()
  })

  it('shows corrected Phase Blade guidance for Grief without claiming five sockets from Larzuk', () => {
    const { base, unmount } = renderBase('grief')
    const details = socketingExampleDetails(base)
    expect(details).toHaveLength(1)
    expect(details[0].text).toBe(
      'Phase Blade caps at 6 sockets and only drops in Hell (area level 73+), so Larzuk gives 6, not 5: find a 5-socket drop or use the cube recipe.',
    )
    expect(details[0].text).not.toMatch(/5 sockets? from Larzuk/i)
    expect(details[0].text).not.toMatch(/Larzuk (?:gives|can give)(?: it| a Phase Blade)? 5 sockets/i)
    expect(details[0].text).not.toMatch(/gets 5 sockets/i)
    expect(details[0].links).toEqual([
      { text: 'Show Hell areas level 73–85', href: '#/lod/areas/hell/73-85' },
    ])
    expect(base).not.toHaveTextContent('Crystal Sword')
    expect(base).not.toHaveTextContent('Broad Sword')
    unmount()
  })

  it('shows area level 85 six-socket sword guidance for Unbending Will and Breath of the Dying', () => {
    const cases = [
      { id: 'unbending-will', version: 'd2r' as const },
      { id: 'breath-of-the-dying', version: 'lod' as const },
    ]
    for (const { id, version } of cases) {
      const { base, unmount } = renderBase(id, version)
      const details = socketingExampleDetails(base)
      expect(details, id).toHaveLength(1)
      expect(details[0].text, id).toBe(
        'Elite bases such as a Colossus Blade or Berserker Axe (item level 85) get 6 sockets from Larzuk. They only drop in level 85 Hell areas; find one there or use the cube recipe.',
      )
      expect(details[0].links, id).toEqual([
        { text: 'Show Hell areas level 85–85', href: `#/${version}/areas/hell/85-85` },
      ])
      expect(details[0].text, id).not.toMatch(/Cow Level/i)
      expect(base, id).not.toHaveTextContent(/Cow Level/i)
      expect(base, id).not.toHaveTextContent('area level 81')
      expect(base, id).not.toHaveTextContent('Crystal Sword')
      expect(base, id).not.toHaveTextContent('Broad Sword')
      unmount()
    }
  })

  it('shows two-socket weapon guidance for Steel and Strength with 2-cap bases and no old low-level claim', () => {
    const expected =
      'Buy a 2-socket Scimitar from Charsi in Act I Normal, or use a base that caps at 2 sockets such as Short Sword, Scimitar, Saber, Falchion, Hand Axe, Club or Mace; do not hand Larzuk a Crystal Sword or an axe for a 2-socket word.'
    const capTwoBases = [
      'Short Sword',
      'Scimitar',
      'Saber',
      'Falchion',
      'Hand Axe',
      'Club',
      'Mace',
    ]
    for (const id of ['steel', 'strength']) {
      const { base, unmount } = renderBase(id)
      const details = socketingExampleDetails(base)
      expect(details.map((example) => example.text), id).toEqual([expected])
      expect(details[0].links, id).toEqual([])
      for (const item of capTwoBases) {
        expect(details[0].text, `${id} names ${item}`).toContain(item)
      }
      expect(details[0].text, id).toMatch(/caps at 2 sockets/i)
      expect(details[0].text, id).toMatch(
        /do not hand Larzuk a Crystal Sword or an axe for a 2-socket word/,
      )
      expect(details[0].text, id).not.toMatch(/plain low-level sword or axe/i)
      expect(details[0].text, id).not.toMatch(/item level 25 or less/i)
      expect(details[0].text, id).not.toMatch(/let Larzuk socket/i)
      expect(base, id).not.toHaveTextContent('Broad Sword')
      unmount()
    }
  })

  it('gates shield socketing by socket count so Rhyme, Ancient\'s Pledge and Vigilance have no Monarch line', () => {
    const twoSocketShield =
      'Buy a 2-socket shield from Fara in Act II Normal; only shields whose own maximum is 2 (Bone Shield, Spiked Shield, Small Shield) come out as 2 from Larzuk.'
    for (const { id, version } of [
      { id: 'rhyme', version: 'lod' as const },
      { id: 'vigilance', version: 'd2r-rotw' as const },
    ]) {
      const { base, unmount } = renderBase(id, version)
      const text = socketingExamples(base)
      expect(text, id).toEqual([twoSocketShield])
      for (const shield of ['Bone Shield', 'Spiked Shield', 'Small Shield']) {
        expect(text[0], `${id} names ${shield}`).toContain(shield)
      }
      expect(text[0], id).toMatch(/only shields whose own maximum is 2/i)
      expect(base, id).not.toHaveTextContent('Monarch')
      expect(text[0], id).not.toMatch(/Targe/i)
      expect(text[0], id).not.toMatch(/Targe cap/i)
      expect(text[0], id).not.toMatch(/low-level (?:white )?shield/i)
      expect(text[0], id).not.toMatch(/item level 25 or less/i)
      expect(text[0], id).not.toMatch(/let Larzuk socket a low-level/i)
      unmount()
    }

    const ancients = renderBase('ancients-pledge')
    expect(socketingExamples(ancients.base)).toEqual([
      'Buy a 3-socket shield from Fara in Act II Normal (Kite Shield and Large Shield cap at 3 sockets), or let Larzuk socket a white shield with item level 26+.',
    ])
    expect(ancients.base).not.toHaveTextContent('Monarch')
    ancients.unmount()
  })

  it('shows the corrected Paladin shield line for Shattered Wall with Nightmare 63–64 and Hell 67–85 links and no Monarch line', () => {
    const { base, unmount } = renderBase('shattered-wall', 'pd2')
    const details = socketingExampleDetails(base)
    expect(details.map((example) => example.text)).toEqual([
      'Any white Paladin shield with item level 26+ gets 4 sockets from Larzuk (Normal Act IV or V, Nightmare and Hell all work). Elite ones such as Sacred Targe (area level 63+, character level 47 to wear) drop in Nightmare areas level 63–64 and Hell.',
    ])
    expect(details[0].links).toEqual([
      { text: 'Show Nightmare areas level 63–64', href: '#/pd2/areas/nightmare/63-64' },
      { text: 'Show Hell areas level 67–85', href: '#/pd2/areas/hell/67-85' },
    ])
    expect(base).not.toHaveTextContent('Monarch')
    unmount()
  })

  it('clips every area link to the map codex spans and never labels out-of-span levels', () => {
    const spans = {
      normal: { min: 1, max: 28 },
      nightmare: { min: 36, max: 64 },
      hell: { min: 67, max: 85 },
    } as const
    const seen = new Set<string>()
    for (const word of runewords) {
      const version = word.versions[0]
      const { unmount } = render(
        <RunewordDetail version={version} runewordId={word.id} />,
      )
      const base = baseDetails()
      const links = socketingExampleDetails(base).flatMap((example) => example.links)
      for (const link of links) {
        const label = link.text ?? ''
        const href = link.href ?? ''
        seen.add(label)
        const match = /^Show (Normal|Nightmare|Hell) areas level (\d+)–(\d+)$/.exec(label)
        expect(match, `${word.name} link label "${label}"`).not.toBeNull()
        const difficulty = match![1].toLowerCase() as keyof typeof spans
        const min = Number(match![2])
        const max = Number(match![3])
        const span = spans[difficulty]
        expect(min, `${word.name} ${label} min >= span min`).toBeGreaterThanOrEqual(span.min)
        expect(max, `${word.name} ${label} max <= span max`).toBeLessThanOrEqual(span.max)
        expect(min, `${word.name} ${label} min <= max`).toBeLessThanOrEqual(max)
        expect(href, `${word.name} link href`).toBe(
          `#/${version}/areas/${difficulty}/${min}-${max}`,
        )
      }
      unmount()
    }
    expect(seen.size, 'at least one area link rendered').toBeGreaterThan(0)
    for (const oldLabel of [
      'Show Hell areas level 60–99',
      'Show Hell areas level 63–99',
      'Show Hell areas level 64–99',
      'Show Hell areas level 72–99',
      'Show Hell areas level 73–99',
      'Show Hell areas level 85–99',
      'Show Normal areas level 26–40',
      'Show Nightmare areas level 26–40',
    ]) {
      expect(seen.has(oldLabel), `no stale label ${oldLabel}`).toBe(false)
    }
  })

  it('falls back to the weapon recipe for an unknown or other base', () => {
    expect(itemKindsFor('no-such-word', 'quivers')).toEqual(['weapon'])
    expect(itemKindsFor('no-such-word', '')).toEqual(['weapon'])
    expect(cubeRecipesFor({ id: 'no-such-word', base: 'quivers' })).toEqual([
      'weapon + Ral + Amn + Perfect Amethyst',
    ])
  })

  it('contains none of the old incorrect socketing claims on any runeword', () => {
    for (const word of runewords) {
      const { unmount } = render(
        <RunewordDetail version={word.versions[0]} runewordId={word.id} />,
      )
      const text = baseDetails().textContent ?? ''
      expect(text, `${word.name} Hel + Town Portal`).not.toMatch(
        /Hel rune \+ Scroll of Town Portal/i,
      )
      expect(text, `${word.name} rune removal`).not.toMatch(/To remove runes/i)
      expect(text, `${word.name} Mage Plate elite`).not.toMatch(/Mage Plate elite/i)
      expect(text, `${word.name} Monarch 54+`).not.toMatch(/Monarch[^.]*area level 54/i)
      unmount()
    }
  })

  it('never tells players to socket a white or grey base you find', () => {
    const offenders: string[] = []
    for (const word of runewords) {
      const { unmount } = render(
        <RunewordDetail version={word.versions[0]} runewordId={word.id} />,
      )
      const base = baseDetails()
      if (/white or grey base you find/i.test(base.textContent ?? '')) {
        offenders.push(word.name)
      }
      unmount()
    }
    expect(offenders).toEqual([])
  })
})
