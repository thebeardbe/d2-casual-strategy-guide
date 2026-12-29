import { existsSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { LAST_UPDATED } from './data/siteMeta'
import { VERSION_IDS } from './lib/version'

function projectPath(relativePath: string): string {
  return fileURLToPath(new URL(relativePath, import.meta.url))
}

function readProjectFile(relativePath: string): string {
  return readFileSync(projectPath(relativePath), 'utf8')
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

const nginxConfig = readProjectFile('../deploy/nginx.conf').replace(/#.*$/gm, '')

interface HeaderDirective {
  name: string
  value: string
  always: boolean
}

function parseAddHeader(line: string): HeaderDirective {
  const withoutSemicolon = line.trim().replace(/;$/, '').trim()
  const match = /^add_header\s+(\S+)\s+(.+)$/i.exec(withoutSemicolon)
  if (!match) {
    throw new Error(`Malformed nginx add_header directive: ${line}`)
  }
  let value = match[2].trim()
  let always = false
  if (/\s+always$/i.test(value)) {
    always = true
    value = value.replace(/\s+always$/i, '').trim()
  }
  if (value.startsWith('"') && value.endsWith('"')) {
    value = value.slice(1, -1)
  }
  return { name: match[1], value, always }
}

function addHeaderDirectives(block: string): HeaderDirective[] {
  return block
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => /^add_header\b/i.test(line))
    .map(parseAddHeader)
}

interface NginxLocation {
  selector: string
  body: string
  start: number
  end: number
}

function findClosingBrace(source: string, openIndex: number): number {
  let depth = 0
  for (let index = openIndex; index < source.length; index += 1) {
    const char = source[index]
    if (char === '{') {
      depth += 1
    } else if (char === '}') {
      depth -= 1
      if (depth === 0) return index
    }
  }
  throw new Error('Unbalanced braces in nginx config')
}

function locationBlocks(config: string): NginxLocation[] {
  const blocks: NginxLocation[] = []
  const pattern = /\blocation\s+([^{}]+?)\s*\{/g
  let match = pattern.exec(config)
  while (match !== null) {
    const openIndex = match.index + match[0].length - 1
    const closeIndex = findClosingBrace(config, openIndex)
    blocks.push({
      selector: match[1].trim().replace(/\s+/g, ' '),
      body: config.slice(openIndex + 1, closeIndex),
      start: match.index,
      end: closeIndex + 1,
    })
    pattern.lastIndex = closeIndex + 1
    match = pattern.exec(config)
  }
  return blocks
}

function requireLocation(config: string, selector: string): NginxLocation {
  const match = locationBlocks(config).find((block) => block.selector === selector)
  if (!match) {
    throw new Error(`Expected nginx location block "${selector}"`)
  }
  return match
}

function serverLevel(config: string): string {
  const blocks = locationBlocks(config)
  let result = ''
  let cursor = 0
  for (const block of [...blocks].sort((left, right) => left.start - right.start)) {
    result += config.slice(cursor, block.start)
    cursor = block.end
  }
  return result + config.slice(cursor)
}

describe('deploy/nginx.conf /data/ location', () => {
  const dataBlock = requireLocation(nginxConfig, '/data/')

  it('exists with a single one-hour Cache-Control header and a 404 try_files rule', () => {
    expect(dataBlock.body).not.toMatch(/^\s*expires\b/m)
    expect(dataBlock.body).toMatch(/^\s*try_files\s+\$uri\s+=404\s*;/m)
    const cacheControl = addHeaderDirectives(dataBlock.body).filter(
      (directive) => directive.name.toLowerCase() === 'cache-control',
    )
    expect(cacheControl).toHaveLength(1)
    expect(cacheControl[0].value).toBe('public, max-age=3600')
    expect(cacheControl[0].always).toBe(true)
  })

  it('repeats all four security headers with always and keeps the server CSP', () => {
    const directives = addHeaderDirectives(dataBlock.body)
    const required = [
      { name: 'X-Content-Type-Options', value: 'nosniff' },
      { name: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
      { name: 'X-Frame-Options', value: 'DENY' },
    ] as const

    for (const header of required) {
      const matches = directives.filter(
        (directive) => directive.name.toLowerCase() === header.name.toLowerCase(),
      )
      expect(matches, `/data/ ${header.name}`).toHaveLength(1)
      expect(matches[0].value).toBe(header.value)
      expect(matches[0].always).toBe(true)
    }

    const csp = directives.filter(
      (directive) => directive.name.toLowerCase() === 'content-security-policy',
    )
    expect(csp).toHaveLength(1)
    expect(csp[0].always).toBe(true)
    expect(csp[0].value).toMatch(/default-src 'self'/)
    expect(csp[0].value).toMatch(/frame-ancestors 'none'/)

    const serverCsp = addHeaderDirectives(serverLevel(nginxConfig)).filter(
      (directive) => directive.name.toLowerCase() === 'content-security-policy',
    )
    expect(serverCsp).toHaveLength(1)
    expect(csp[0].value).toBe(serverCsp[0].value)
  })
})

describe('public agent discovery files', () => {
  it('ships public/llms.txt referencing /data/index.json and all versions', () => {
    const llmsPath = projectPath('../public/llms.txt')
    expect(existsSync(llmsPath)).toBe(true)
    const llms = readFileSync(llmsPath, 'utf8')
    expect(llms.trim().length).toBeGreaterThan(0)
    expect(llms).toContain('/data/index.json')
    expect(llms).toContain('https://diablo2.strategy-guide.net')
    for (const version of VERSION_IDS) {
      expect(llms, `llms.txt documents ${version}`).toContain(`${version}:`)
    }
    for (const file of [
      'runewords.json',
      'runes.json',
      'areas.json',
      'recipes.json',
      'bases.json',
      'builds.json',
    ]) {
      expect(llms, `llms.txt documents ${file}`).toContain(file)
    }
    expect(llms).toContain(`Last updated: ${LAST_UPDATED}`)
    expect(llms, 'llms.txt documents the 33-build catalog').toContain(
      'There are 33 builds total: 32 softcore builds',
    )
    expect(llms, 'llms.txt documents the per-class catalog').toContain(
      'four per class',
    )
    for (const classLabel of [
      'Amazon',
      'Assassin',
      'Barbarian',
      'Druid',
      'Necromancer',
      'Paladin',
      'Sorceress',
      'Warlock',
    ]) {
      expect(llms, `llms.txt lists the ${classLabel} class`).toContain(`${classLabel}:`)
    }
    for (const id of [
      'charged-strike-javazon-sc',
      'elemental-bowazon-sc',
      'blade-assassin-sc',
      'kicksin-assassin-sc',
      'throw-barbarian-sc',
      'frenzy-barbarian-sc',
      'fury-druid-sc',
      'summon-druid-sc',
      'bone-necromancer-sc',
      'mage-summon-necromancer-sc',
      'fist-of-heavens-paladin-sc',
      'hammerdin-paladin-sc',
      'smiter-paladin-sc',
      'zealot-paladin-sc',
      'meteorb-sorceress-sc',
      'nova-sorceress-sc',
      'abyss-warlock-sc',
      'blood-boil-warlock-sc',
      'echoing-strike-warlock-sc',
      'summoner-warlock-sc',
    ]) {
      expect(llms, `llms.txt lists ${id}`).toContain(id)
    }
    expect(llms, 'llms.txt documents D2R build count').toContain('D2R includes 29 builds')
    expect(llms, 'llms.txt documents D2R excludes the Warlocks').toContain(
      'the 28 softcore builds without the Warlocks plus the Hardcore Trap Assassin',
    )
    expect(llms, 'llms.txt documents RotW build count').toContain(
      'd2r-rotw includes all 33',
    )
    expect(llms, 'llms.txt documents empty LoD and PD2 build lists').toContain(
      'lod and pd2 return an empty builds list',
    )
  })

  it('documents the corrected build routes and has no stale planner roadmap wording', () => {
    const llms = readFileSync(projectPath('../public/llms.txt'), 'utf8')
    const routes = [
      '/#/<version>/builds',
      '/#/<version>/builds/<buildId>',
      '/#/<version>/builds/<buildId>/<level>',
      '/#/<version>/builds/<buildId>/endgame',
    ]
    for (const route of routes) {
      expect(llms, `llms.txt documents build route ${route}`).toMatch(
        new RegExp(`^- ${escapeRegExp(route)} - `, 'm'),
      )
    }
    expect(llms).toContain('Character Planner build overview')
    expect(llms).toContain('build page at level 1')
    expect(llms).toContain('build page for one level from 1 to 75')
    expect(llms).toContain('endgame page for level 75+')
    expect(llms, 'llms.txt has no stale planner roadmap wording').not.toMatch(
      /UI planned|data layer ready/i,
    )
  })

  it('ships public/robots.txt allowing all crawlers and pointing to llms.txt', () => {
    const robotsPath = projectPath('../public/robots.txt')
    expect(existsSync(robotsPath)).toBe(true)
    const robots = readFileSync(robotsPath, 'utf8')
    expect(robots).toMatch(/^User-agent:\s*\*\s*$/m)
    expect(robots).toMatch(/^Allow:\s*\/\s*$/m)
    expect(robots).not.toMatch(/^Disallow:\s*\/\s*$/m)
    expect(robots).toContain('/llms.txt')
  })
})

describe('.dockerignore agent export build context', () => {
  const patterns = readProjectFile('../.dockerignore')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line !== '' && !line.startsWith('#'))

  function patternMatches(pattern: string, path: string): boolean {
    const cleaned = pattern.replace(/^\/+/, '').replace(/\/+$/, '')
    if (!cleaned) return false
    const source = cleaned
      .split('**')
      .map((part) =>
        part
          .split('*')
          .map((segment) => escapeRegExp(segment))
          .join('[^/]*'),
      )
      .join('.*')
    return new RegExp(`^${source}(?:/.*)?$`).test(path)
  }

  function isIgnored(path: string): boolean {
    let ignored = false
    for (const raw of patterns) {
      const negated = raw.startsWith('!')
      const pattern = negated ? raw.slice(1) : raw
      if (patternMatches(pattern, path)) {
        ignored = !negated
      }
    }
    return ignored
  }

  it('keeps tools/exportData.ts and tools/buildsExport.ts in the build context', () => {
    expect(patterns).toContain('tools/*')
    expect(patterns).toContain('!tools/exportData.ts')
    expect(patterns).toContain('!tools/buildsExport.ts')
    expect(isIgnored('tools/exportData.ts')).toBe(false)
    expect(isIgnored('tools/buildsExport.ts')).toBe(false)
  })

  it('excludes the rest of tools/ from the build context', () => {
    for (const path of [
      'tools/extract_cards.py',
      'tools/checklist.ts',
      'tools/cards.json',
      'tools/extract-report.json',
      'tools/__pycache__/extract_cards.cpython-312.pyc',
    ]) {
      expect(isIgnored(path), path).toBe(true)
    }
  })

  it('re-includes only the export entry points under tools/ and has no broad tools ignore', () => {
    expect(patterns.filter((pattern) => pattern.startsWith('!tools/'))).toEqual([
      '!tools/exportData.ts',
      '!tools/buildsExport.ts',
    ])
    expect(patterns).not.toContain('tools')
    expect(patterns).not.toContain('tools/')
  })
})
