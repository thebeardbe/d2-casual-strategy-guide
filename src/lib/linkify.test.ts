import { describe, expect, it } from 'vitest'
import { linkifyRunewords } from './linkify'
import { runewords, runewordsForVersion } from '../data/runes/runewords'

describe('linkifyRunewords', () => {
  it('returns a single plain segment for empty or unmatched text', () => {
    expect(linkifyRunewords('', runewords, 'lod')).toEqual([{ text: '' }])
    expect(linkifyRunewords('No runewords here', runewords, 'lod')).toEqual([
      { text: 'No runewords here' },
    ])
  })

  it('splits guidance around known runeword names and preserves the matched text', () => {
    const segments = linkifyRunewords(
      'Nightmare, or once you can make treachery or Duress.',
      runewordsForVersion('lod'),
      'lod',
    )
    expect(segments).toEqual([
      { text: 'Nightmare, or once you can make ' },
      {
        text: 'treachery',
        runewordId: 'treachery',
        href: '#/lod/runewords/treachery',
      },
      { text: ' or ' },
      {
        text: 'Duress',
        runewordId: 'duress',
        href: '#/lod/runewords/duress',
      },
      { text: '.' },
    ])
  })

  it('prefers the longest name and links full parenthesised names by their base name', () => {
    const leaf = linkifyRunewords(
      'Spirit or Heart of the Oak',
      runewordsForVersion('lod'),
      'lod',
    )
    expect(leaf).toEqual([
      { text: 'Spirit', runewordId: 'spirit', href: '#/lod/runewords/spirit' },
      { text: ' or ' },
      {
        text: 'Heart of the Oak',
        runewordId: 'heart-of-the-oak',
        href: '#/lod/runewords/heart-of-the-oak',
      },
    ])

    const oath = linkifyRunewords(
      'Grief or Breath of the Dying',
      runewordsForVersion('lod'),
      'lod',
    )
    expect(oath).toContainEqual({
      text: 'Breath of the Dying',
      runewordId: 'breath-of-the-dying',
      href: '#/lod/runewords/breath-of-the-dying',
    })
  })

  it('respects word boundaries and does not match inside another word', () => {
    expect(linkifyRunewords('Steelwork', runewordsForVersion('lod'), 'lod')).toEqual([
      { text: 'Steelwork' },
    ])
    expect(linkifyRunewords('Steel, then Steel.', runewordsForVersion('lod'), 'lod')).toEqual([
      { text: 'Steel', runewordId: 'steel', href: '#/lod/runewords/steel' },
      { text: ', then ' },
      { text: 'Steel', runewordId: 'steel', href: '#/lod/runewords/steel' },
      { text: '.' },
    ])
  })

  it('links duplicate display names to the entry valid for the active version', () => {
    expect(linkifyRunewords('Pattern', runewords, 'd2r')).toEqual([
      { text: 'Pattern', runewordId: 'pattern', href: '#/d2r/runewords/pattern' },
    ])
    expect(linkifyRunewords('Pattern', runewords, 'd2r-rotw')).toEqual([
      { text: 'Pattern', runewordId: 'pattern', href: '#/d2r-rotw/runewords/pattern' },
    ])
    expect(linkifyRunewords('Pattern', runewords, 'pd2')).toEqual([
      { text: 'Pattern', runewordId: 'pattern-pd2', href: '#/pd2/runewords/pattern-pd2' },
    ])
    expect(linkifyRunewords('Pattern', runewords, 'lod')).toEqual([{ text: 'Pattern' }])

    expect(linkifyRunewords('Plague', runewords, 'd2r')).toEqual([
      { text: 'Plague', runewordId: 'plague', href: '#/d2r/runewords/plague' },
    ])
    expect(linkifyRunewords('Plague', runewords, 'pd2')).toEqual([
      { text: 'Plague', runewordId: 'plague-pd2', href: '#/pd2/runewords/plague-pd2' },
    ])
    expect(linkifyRunewords('Plague', runewords, 'lod')).toEqual([{ text: 'Plague' }])
  })

  it('only links runewords whose versions include the active version', () => {
    expect(linkifyRunewords('Mosaic', runewords, 'lod')).toEqual([{ text: 'Mosaic' }])
    expect(linkifyRunewords('Mosaic', runewords, 'd2r')).toEqual([
      { text: 'Mosaic', runewordId: 'mosaic', href: '#/d2r/runewords/mosaic' },
    ])
    expect(linkifyRunewords('Mosaic', runewords, 'pd2')).toEqual([{ text: 'Mosaic' }])
    expect(linkifyRunewords('Authority', runewords, 'd2r-rotw')).toEqual([
      { text: 'Authority', runewordId: 'authority', href: '#/d2r-rotw/runewords/authority' },
    ])
    expect(linkifyRunewords('Authority', runewords, 'pd2')).toEqual([{ text: 'Authority' }])
  })
})
