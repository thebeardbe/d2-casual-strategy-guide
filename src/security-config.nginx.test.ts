import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

function readProjectFile(relativePath: string): string {
  return readFileSync(fileURLToPath(new URL(relativePath, import.meta.url)), 'utf8')
}

const nginxConfig = readProjectFile('../deploy/nginx.conf').replace(/#.*$/gm, '')

const CSP_HEADER = 'Content-Security-Policy'
const ANALYTICS_HOST = 'https://stats.thebeard.be'

const REQUIRED_SECURITY_HEADERS = [
  { name: 'X-Content-Type-Options', value: 'nosniff' },
  { name: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { name: 'X-Frame-Options', value: 'DENY' },
] as const

interface HeaderDirective {
  name: string
  value: string
  always: boolean
  line: string
}

function parseAddHeaderLine(line: string): HeaderDirective {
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
  return { name: match[1], value, always, line: line.trim() }
}

function addHeaderDirectives(block: string): HeaderDirective[] {
  return block
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => /^add_header\b/i.test(line))
    .map(parseAddHeaderLine)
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
      if (depth === 0) {
        return index
      }
    }
  }
  throw new Error('Unbalanced braces in nginx config')
}

function normalizeSelector(selector: string): string {
  return selector.trim().replace(/\s+/g, ' ')
}

function nginxLocationBlocks(config: string): NginxLocation[] {
  const blocks: NginxLocation[] = []
  const pattern = /\blocation\s+([^{}]+?)\s*\{/g
  let match = pattern.exec(config)
  while (match !== null) {
    const openIndex = match.index + match[0].length - 1
    const closeIndex = findClosingBrace(config, openIndex)
    blocks.push({
      selector: normalizeSelector(match[1]),
      body: config.slice(openIndex + 1, closeIndex),
      start: match.index,
      end: closeIndex + 1,
    })
    pattern.lastIndex = closeIndex + 1
    match = pattern.exec(config)
  }
  return blocks
}

function nginxServerLevel(config: string): string {
  const blocks = nginxLocationBlocks(config)
  let result = ''
  let cursor = 0
  for (const block of [...blocks].sort((left, right) => left.start - right.start)) {
    result += config.slice(cursor, block.start)
    cursor = block.end
  }
  return result + config.slice(cursor)
}

function requireLocation(config: string, selector: string): NginxLocation {
  const wanted = normalizeSelector(selector)
  const match = nginxLocationBlocks(config).find((block) => block.selector === wanted)
  if (!match) {
    throw new Error(`Expected nginx location block "${selector}"`)
  }
  return match
}

function parseCsp(policy: string): Map<string, string[]> {
  const directives = new Map<string, string[]>()
  for (const part of policy.split(';')) {
    const tokens = part.trim().split(/\s+/).filter(Boolean)
    if (tokens.length === 0) {
      continue
    }
    directives.set(tokens[0].toLowerCase(), tokens.slice(1))
  }
  return directives
}

function assertRequiredCspDirectives(policy: string, label: string): void {
  const directives = parseCsp(policy)
  expect(directives.get('default-src') ?? [], `${label}: default-src 'self'`).toEqual(["'self'"])

  const scriptSrc = directives.get('script-src') ?? []
  const scriptSrcLower = scriptSrc.map((token) => token.toLowerCase())
  expect(scriptSrc, `${label}: script-src must allow 'self'`).toContain("'self'")
  expect(scriptSrc, `${label}: script-src must allow analytics script`).toContain(ANALYTICS_HOST)
  expect(scriptSrcLower, `${label}: script-src must not allow 'unsafe-inline'`).not.toContain(
    "'unsafe-inline'",
  )
  expect(scriptSrcLower, `${label}: script-src must not allow 'unsafe-eval'`).not.toContain(
    "'unsafe-eval'",
  )

  const connectSrc = directives.get('connect-src') ?? []
  expect(connectSrc, `${label}: connect-src must allow 'self'`).toContain("'self'")
  expect(connectSrc, `${label}: connect-src must allow analytics endpoint`).toContain(ANALYTICS_HOST)

  const styleSrc = directives.get('style-src') ?? []
  expect(styleSrc, `${label}: style-src must allow 'self'`).toContain("'self'")
  expect(styleSrc, `${label}: style-src must allow inline styles`).toContain("'unsafe-inline'")

  const imgSrc = directives.get('img-src') ?? []
  expect(imgSrc, `${label}: img-src must allow 'self'`).toContain("'self'")
  expect(imgSrc, `${label}: img-src must allow data: images`).toContain('data:')
  expect(imgSrc, `${label}: img-src must allow analytics host images`).toContain(ANALYTICS_HOST)

  expect(directives.get('font-src') ?? [], `${label}: font-src 'self'`).toEqual(["'self'"])
  expect(directives.get('object-src') ?? [], `${label}: object-src 'none'`).toEqual(["'none'"])
  expect(directives.get('base-uri') ?? [], `${label}: base-uri 'self'`).toEqual(["'self'"])
  expect(directives.get('form-action') ?? [], `${label}: form-action 'none'`).toEqual(["'none'"])
  expect(directives.get('frame-ancestors') ?? [], `${label}: frame-ancestors 'none'`).toEqual([
    "'none'",
  ])
}

function assertSecurityHeaders(block: string, label: string): void {
  const directives = addHeaderDirectives(block)

  for (const required of REQUIRED_SECURITY_HEADERS) {
    const present = directives.some(
      (directive) =>
        directive.name.toLowerCase() === required.name.toLowerCase() &&
        directive.value === required.value &&
        directive.always,
    )
    expect(
      present,
      `${label} must send "${required.name}: ${required.value}" with always`,
    ).toBe(true)
  }

  const cspHeaders = directives.filter(
    (directive) => directive.name.toLowerCase() === CSP_HEADER.toLowerCase(),
  )
  expect(cspHeaders.length, `${label} must send ${CSP_HEADER}`).toBeGreaterThan(0)
  expect(
    cspHeaders.every((directive) => directive.always),
    `${label} must repeat ${CSP_HEADER} with always`,
  ).toBe(true)

  for (const header of cspHeaders) {
    assertRequiredCspDirectives(header.value, label)
  }
}

interface NginxHeaderScope {
  label: string
  extract: () => string
}

const NGINX_HEADER_SCOPES: NginxHeaderScope[] = [
  { label: 'server level', extract: () => nginxServerLevel(nginxConfig) },
  { label: 'location = /healthz', extract: () => requireLocation(nginxConfig, '= /healthz').body },
  { label: 'location /assets/', extract: () => requireLocation(nginxConfig, '/assets/').body },
  { label: 'location /examples/', extract: () => requireLocation(nginxConfig, '/examples/').body },
  {
    label: 'location = /index.html',
    extract: () => requireLocation(nginxConfig, '= /index.html').body,
  },
]

function cspHeaderValue(scope: NginxHeaderScope): string {
  const cspHeaders = addHeaderDirectives(scope.extract()).filter(
    (directive) => directive.name.toLowerCase() === CSP_HEADER.toLowerCase(),
  )
  expect(cspHeaders, `${scope.label} must declare exactly one ${CSP_HEADER}`).toHaveLength(1)
  return cspHeaders[0].value
}

for (const scope of NGINX_HEADER_SCOPES) {
  describe(`deploy/nginx.conf at ${scope.label}`, () => {
    it('sends all four security headers, each with always, and keeps the CSP directives', () => {
      assertSecurityHeaders(scope.extract(), scope.label)
    })
  })
}

describe('deploy/nginx.conf hardening rules', () => {
  it('repeats the four security headers in every location block that defines add_header', () => {
    const blocksWithHeaders = nginxLocationBlocks(nginxConfig).filter(
      (block) => addHeaderDirectives(block.body).length > 0,
    )
    expect(blocksWithHeaders.map((block) => block.selector)).toEqual(
      expect.arrayContaining(['= /healthz', '/assets/', '/examples/', '= /index.html']),
    )
    for (const block of blocksWithHeaders) {
      assertSecurityHeaders(block.body, `location ${block.selector}`)
    }
  })

  it('turns server_tokens off', () => {
    expect(nginxServerLevel(nginxConfig)).toMatch(/^\s*server_tokens\s+off\s*;/m)
    expect(nginxConfig).not.toMatch(/^\s*server_tokens\s+on\s*;/m)
  })

  it('keeps the /healthz healthcheck returning 200 ok as text/plain without a duplicate Content-Type header', () => {
    const healthz = requireLocation(nginxConfig, '= /healthz')
    expect(healthz.body).toMatch(/^\s*default_type\s+text\/plain\s*;/m)
    expect(healthz.body).not.toMatch(/\badd_header\s+Content-Type\b/i)

    const returnDirective = /^\s*return\s+(\d{3})\s+"((?:[^"\\]|\\.)*)"\s*;/m.exec(healthz.body)
    if (!returnDirective) {
      throw new Error('Expected /healthz to return a literal response body')
    }
    expect(returnDirective[1]).toBe('200')
    const responseBody = returnDirective[2].replace(/\\n/g, '\n')
    expect(responseBody.trim()).toBe('ok')

    assertSecurityHeaders(healthz.body, 'location = /healthz')
  })

  it('keeps the server-level CSP forbidding framing and unsafe object/base sources', () => {
    const serverCsp = addHeaderDirectives(nginxServerLevel(nginxConfig)).filter(
      (directive) => directive.name.toLowerCase() === CSP_HEADER.toLowerCase(),
    )
    expect(serverCsp).toHaveLength(1)
    assertRequiredCspDirectives(serverCsp[0].value, 'server level')
  })

  it('uses a byte-identical CSP header value at server level and in all four locations', () => {
    expect(NGINX_HEADER_SCOPES.map((scope) => scope.label)).toEqual([
      'server level',
      'location = /healthz',
      'location /assets/',
      'location /examples/',
      'location = /index.html',
    ])
    const values = NGINX_HEADER_SCOPES.map((scope) => ({
      label: scope.label,
      value: cspHeaderValue(scope),
    }))
    const baseline = values[0]
    expect(baseline.value.length, 'CSP header value must not be empty').toBeGreaterThan(0)
    for (const entry of values.slice(1)) {
      expect(entry.value, `${entry.label} CSP must match ${baseline.label} byte-for-byte`).toBe(
        baseline.value,
      )
    }
  })
})
