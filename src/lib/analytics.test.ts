import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

function readProjectFile(relativePath: string): string {
  return readFileSync(fileURLToPath(new URL(relativePath, import.meta.url)), 'utf8')
}

const envExample = readProjectFile('../../.env.example')
const gitignore = readProjectFile('../../.gitignore')
const dockerignore = readProjectFile('../../.dockerignore')
const mainSource = readProjectFile('../main.tsx')

function clearAnalyticsScripts() {
  for (const script of document.head.querySelectorAll('script')) {
    script.remove()
  }
}

async function loadInitAnalytics() {
  const module = await import('./analytics')
  return module.initAnalytics
}

beforeEach(() => {
  vi.resetModules()
  clearAnalyticsScripts()
})

afterEach(() => {
  vi.unstubAllEnvs()
  vi.restoreAllMocks()
  clearAnalyticsScripts()
})

describe('initAnalytics', () => {
  it('injects one deferred Umami script with src and data-website-id when both values are set', async () => {
    vi.stubEnv('VITE_UMAMI_SRC', ' https://stats.example.com/script.js ')
    vi.stubEnv('VITE_UMAMI_WEBSITE_ID', ' 11111111-2222-3333-4444-555555555555 ')
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})

    const initAnalytics = await loadInitAnalytics()
    initAnalytics()

    const scripts = [...document.head.querySelectorAll('script')]
    expect(scripts).toHaveLength(1)
    const script = scripts[0]
    expect(script.getAttribute('src')).toBe('https://stats.example.com/script.js')
    expect(script.getAttribute('data-website-id')).toBe('11111111-2222-3333-4444-555555555555')
    expect(script.hasAttribute('defer')).toBe(true)
    expect(script.defer).toBe(true)
    expect(warn).not.toHaveBeenCalled()
  })

  it('warns once and injects nothing when both values are missing, without throwing', async () => {
    vi.stubEnv('VITE_UMAMI_SRC', '')
    vi.stubEnv('VITE_UMAMI_WEBSITE_ID', '')
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})

    const initAnalytics = await loadInitAnalytics()
    expect(() => initAnalytics()).not.toThrow()
    expect(document.head.querySelectorAll('script')).toHaveLength(0)
    expect(warn).toHaveBeenCalledTimes(1)
    expect(String(warn.mock.calls[0][0])).toMatch(/VITE_UMAMI_SRC/)
    expect(String(warn.mock.calls[0][0])).toMatch(/VITE_UMAMI_WEBSITE_ID/)

    expect(() => initAnalytics()).not.toThrow()
    expect(document.head.querySelectorAll('script')).toHaveLength(0)
    expect(warn).toHaveBeenCalledTimes(1)
  })

  it('warns once and injects nothing when one value is blank', async () => {
    vi.stubEnv('VITE_UMAMI_SRC', 'https://stats.example.com/script.js')
    vi.stubEnv('VITE_UMAMI_WEBSITE_ID', '   ')
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})

    const initAnalytics = await loadInitAnalytics()
    initAnalytics()
    initAnalytics()

    expect(document.head.querySelectorAll('script')).toHaveLength(0)
    expect(warn).toHaveBeenCalledTimes(1)
  })

  it('does not add a duplicate script when called more than once', async () => {
    vi.stubEnv('VITE_UMAMI_SRC', 'https://stats.example.com/script.js')
    vi.stubEnv('VITE_UMAMI_WEBSITE_ID', '11111111-2222-3333-4444-555555555555')
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})

    const initAnalytics = await loadInitAnalytics()
    initAnalytics()
    initAnalytics()
    initAnalytics()

    const scripts = [...document.head.querySelectorAll('script')]
    expect(scripts).toHaveLength(1)
    expect(scripts[0].getAttribute('src')).toBe('https://stats.example.com/script.js')
    expect(scripts[0].getAttribute('data-website-id')).toBe(
      '11111111-2222-3333-4444-555555555555',
    )
    expect(warn).not.toHaveBeenCalled()
  })
})

describe('analytics configuration files', () => {
  it('ships .env.example with both Umami keys and non-empty placeholders', () => {
    expect(envExample).toMatch(/^VITE_UMAMI_SRC=.+$/m)
    expect(envExample).toMatch(/^VITE_UMAMI_WEBSITE_ID=.+$/m)
    const srcValue = /^VITE_UMAMI_SRC=(.*)$/m.exec(envExample)?.[1].trim() ?? ''
    const idValue = /^VITE_UMAMI_WEBSITE_ID=(.*)$/m.exec(envExample)?.[1].trim() ?? ''
    expect(srcValue).not.toBe('')
    expect(idValue).not.toBe('')
  })

  it('git-ignores both .env and .env.local', () => {
    const ignoredLines = gitignore.split(/\r?\n/).map((line) => line.trim())
    expect(ignoredLines).toContain('.env')
    expect(ignoredLines).toContain('.env.local')
  })

  it('docker-ignores local env files while keeping .env and .env.example allowed', () => {
    const dockerLines = dockerignore
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter((line) => line !== '' && !line.startsWith('#'))
    expect(dockerLines).toContain('.env.local')
    expect(dockerLines).toContain('.env.*.local')
    expect(dockerLines).not.toContain('.env')
    expect(dockerLines).not.toContain('.env.example')
    expect(dockerLines.filter((line) => line.startsWith('.env')).sort()).toEqual([
      '.env.*.local',
      '.env.local',
    ])
  })

  it('calls initAnalytics before React renders in main.tsx', () => {
    const initCall = mainSource.search(/\binitAnalytics\(\)/)
    const renderCall = mainSource.indexOf('createRoot(container).render')
    expect(initCall).toBeGreaterThan(-1)
    expect(renderCall).toBeGreaterThan(-1)
    expect(initCall).toBeLessThan(renderCall)
  })
})
