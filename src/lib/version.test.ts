import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  DEFAULT_VERSION,
  VERSION_IDS,
  VERSION_LABELS,
  VERSION_STORAGE_KEY,
  isVersionId,
  readStoredVersion,
  versionLabel,
  versionName,
  writeStoredVersion,
} from './version'

beforeEach(() => {
  window.localStorage.clear()
})

afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
  window.localStorage.clear()
})

describe('version metadata', () => {
  it('defines the four version ids with LoD as the default', () => {
    expect(VERSION_IDS).toEqual(['lod', 'd2r', 'd2r-rotw', 'pd2'])
    expect(DEFAULT_VERSION).toBe('lod')
    expect(VERSION_STORAGE_KEY).toBe('d2-strategy-guide:version')
  })

  it('recognises only the four known version ids', () => {
    for (const id of VERSION_IDS) {
      expect(isVersionId(id), `id: ${id}`).toBe(true)
    }
    for (const id of ['', 'LOD', 'd2', 'd2r_rotw', 'warlock']) {
      expect(isVersionId(id), `id: ${JSON.stringify(id)}`).toBe(false)
    }
  })

  it('labels every version with a short pill label and full name', () => {
    for (const id of VERSION_IDS) {
      expect(VERSION_LABELS[id].trim()).not.toBe('')
      expect(versionLabel(id)).toBe(VERSION_LABELS[id])
      expect(versionName(id).trim()).not.toBe('')
    }
    expect(versionLabel('lod')).toBe('LoD')
    expect(versionLabel('d2r')).toBe('D2R')
    expect(versionLabel('pd2')).toBe('PD2')
    expect(versionLabel('d2r-rotw')).toContain('Reign of the Warlock')
  })
})

describe('readStoredVersion', () => {
  it('returns LoD when nothing is stored', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    expect(readStoredVersion()).toBe('lod')
    expect(warn).not.toHaveBeenCalled()
  })

  it('returns each valid stored version', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    for (const id of VERSION_IDS) {
      window.localStorage.setItem(VERSION_STORAGE_KEY, id)
      expect(readStoredVersion(), `stored: ${id}`).toBe(id)
    }
    expect(warn).not.toHaveBeenCalled()
  })

  it('warns and falls back to LoD when the stored value is unknown', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    window.localStorage.setItem(VERSION_STORAGE_KEY, 'not-a-version')

    expect(readStoredVersion()).toBe('lod')
    expect(warn).toHaveBeenCalledTimes(1)
    expect(String(warn.mock.calls[0][0])).toContain('not-a-version')
  })

  it('warns and falls back to LoD instead of throwing when localStorage throws', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('storage blocked')
    })

    expect(() => readStoredVersion()).not.toThrow()
    expect(readStoredVersion()).toBe('lod')
    expect(warn).toHaveBeenCalled()
  })

  it('warns and falls back to LoD when localStorage is unavailable', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    vi.stubGlobal('localStorage', undefined)

    expect(() => readStoredVersion()).not.toThrow()
    expect(readStoredVersion()).toBe('lod')
    expect(warn).toHaveBeenCalled()
    expect(String(warn.mock.calls[0][0])).toContain(VERSION_STORAGE_KEY)
  })
})

describe('writeStoredVersion', () => {
  it('persists the selected version under the storage key', () => {
    writeStoredVersion('pd2')
    expect(window.localStorage.getItem(VERSION_STORAGE_KEY)).toBe('pd2')

    writeStoredVersion('d2r-rotw')
    expect(window.localStorage.getItem(VERSION_STORAGE_KEY)).toBe('d2r-rotw')
  })

  it('warns instead of throwing when localStorage cannot be written', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('quota exceeded')
    })

    expect(() => writeStoredVersion('d2r')).not.toThrow()
    expect(warn).toHaveBeenCalled()
  })

  it('warns and no-ops when localStorage is unavailable', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    vi.stubGlobal('localStorage', undefined)

    expect(() => writeStoredVersion('d2r')).not.toThrow()
    expect(warn).toHaveBeenCalled()
    expect(String(warn.mock.calls[0][0])).toContain(VERSION_STORAGE_KEY)
  })
})
