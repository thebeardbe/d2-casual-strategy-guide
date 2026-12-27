import { describe, expect, it } from 'vitest'
import {
  areaLinkFor,
  areaLinkLabel,
  areaLinksForRange,
  cubeRecipesFor,
  itemKindsFor,
} from './socketGuide'

describe('socket guide area link clipping', () => {
  it('clips requested item-level ranges to the map codex spans', () => {
    expect(areaLinkFor('normal', 26, 40)).toEqual({ difficulty: 'normal', min: 26, max: 28 })
    expect(areaLinkFor('nightmare', 26, 40)).toEqual({
      difficulty: 'nightmare',
      min: 36,
      max: 40,
    })
    expect(areaLinkFor('hell', 63, 99)).toEqual({ difficulty: 'hell', min: 67, max: 85 })
    expect(areaLinkFor('hell', 85, 99)).toEqual({ difficulty: 'hell', min: 85, max: 85 })
    expect(areaLinkFor('normal', 60, 99)).toBeUndefined()
  })

  it('returns links for every difficulty whose codex span intersects the range', () => {
    expect(areaLinksForRange(64, 99)).toEqual([
      { difficulty: 'nightmare', min: 64, max: 64 },
      { difficulty: 'hell', min: 67, max: 85 },
    ])
    expect(areaLinksForRange(60, 99, ['nightmare'])).toEqual([
      { difficulty: 'nightmare', min: 60, max: 64 },
    ])
  })

  it('formats the clipped link label with the actual min and max', () => {
    expect(areaLinkLabel({ difficulty: 'hell', min: 85, max: 85 })).toBe(
      'Show Hell areas level 85–85',
    )
    expect(areaLinkLabel({ difficulty: 'normal', min: 1, max: 28 })).toBe(
      'Show Normal areas level 1–28',
    )
  })
})

describe('socket guide item kind fallback', () => {
  it('falls back to the weapon recipe when no base kind matches', () => {
    expect(itemKindsFor('no-such-word', 'quivers')).toEqual(['weapon'])
    expect(itemKindsFor('no-such-word', '')).toEqual(['weapon'])
    expect(
      cubeRecipesFor({ id: 'no-such-word', base: 'quivers' }),
    ).toEqual(['weapon + Ral + Amn + Perfect Amethyst'])
  })
})
