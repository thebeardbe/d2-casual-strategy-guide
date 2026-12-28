import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

function readProjectFile(relativePath: string): string {
  return readFileSync(fileURLToPath(new URL(relativePath, import.meta.url)), 'utf8')
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

const composeConfig = readProjectFile('../docker-compose.yml')
const ciWorkflow = readProjectFile('../.github/workflows/ci.yml')
const dockerignore = readProjectFile('../.dockerignore')
const dockerfile = readProjectFile('../Dockerfile')
const envExample = readProjectFile('../.env.example')

function yamlChildBlock(source: string, key: string): string {
  const lines = source.split(/\r?\n/)
  const keyPattern = new RegExp(`^\\s*${escapeRegExp(key)}:\\s*$`)
  const index = lines.findIndex((line) => keyPattern.test(line))
  if (index === -1) {
    throw new Error(`Missing YAML key: ${key}`)
  }
  const parentIndent = lines[index].search(/\S/)
  const blockLines: string[] = []
  for (let cursor = index + 1; cursor < lines.length; cursor += 1) {
    const line = lines[cursor]
    const trimmed = line.trim()
    if (trimmed === '' || trimmed.startsWith('#')) {
      blockLines.push(line)
      continue
    }
    const indent = line.search(/\S/)
    if (indent <= parentIndent) {
      break
    }
    blockLines.push(line)
  }
  return blockLines.join('\n')
}

function yamlListItems(block: string, key: string): string[] {
  const lines = block.split(/\r?\n/)
  const keyPattern = new RegExp(`^\\s*${escapeRegExp(key)}:\\s*$`)
  const index = lines.findIndex((line) => keyPattern.test(line))
  if (index === -1) {
    throw new Error(`Missing YAML list key: ${key}`)
  }
  const keyIndent = lines[index].search(/\S/)
  const items: string[] = []
  for (let cursor = index + 1; cursor < lines.length; cursor += 1) {
    const trimmed = lines[cursor].trim()
    if (trimmed === '' || trimmed.startsWith('#')) {
      continue
    }
    const indent = lines[cursor].search(/\S/)
    if (indent <= keyIndent) {
      break
    }
    if (/^-\s+/.test(trimmed)) {
      items.push(trimmed.replace(/^-\s+/, ''))
    }
  }
  return items
}

function composeWebBlock(): string {
  return yamlChildBlock(composeConfig, 'web')
}

describe('docker-compose.yml web service hardening', () => {
  it('drops all Linux capabilities', () => {
    expect(yamlListItems(composeWebBlock(), 'cap_drop')).toContain('ALL')
  })

  it('adds back the required capabilities without restoring ALL or SYS_ADMIN', () => {
    const capAdd = yamlListItems(composeWebBlock(), 'cap_add')
    expect(capAdd).toEqual(
      expect.arrayContaining(['NET_BIND_SERVICE', 'CHOWN', 'SETUID', 'SETGID']),
    )
    expect(capAdd).not.toContain('ALL')
    expect(capAdd).not.toContain('SYS_ADMIN')
  })

  it('mounts the root filesystem read-only', () => {
    expect(composeWebBlock()).toMatch(/^\s*read_only:\s*true\s*$/m)
  })

  it('prevents privilege escalation with no-new-privileges', () => {
    const securityOpt = yamlListItems(composeWebBlock(), 'security_opt')
    expect(
      securityOpt.some((option) => /^no-new-privileges(?::true|=true)?$/i.test(option)),
    ).toBe(true)
  })

  it('provides writable tmpfs mounts for nginx runtime paths', () => {
    expect(yamlListItems(composeWebBlock(), 'tmpfs')).toEqual(
      expect.arrayContaining(['/var/cache/nginx', '/var/run']),
    )
  })

  it('keeps the restart policy unchanged', () => {
    expect(composeWebBlock()).toMatch(/^\s*restart:\s*unless-stopped\s*$/m)
  })

  it('does not run the container privileged', () => {
    expect(composeWebBlock()).not.toMatch(/^\s*privileged:\s*true\s*$/m)
  })
})

function ciUsesLines(workflow: string): string[] {
  return workflow
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => /^(?:-\s+)?uses:/.test(line))
}

function usesLineFor(workflow: string, action: string): string {
  const matches = ciUsesLines(workflow).filter((line) =>
    new RegExp(`uses:\\s*${escapeRegExp(action)}@`).test(line),
  )
  if (matches.length !== 1) {
    throw new Error(`Expected exactly one uses line for ${action}, found ${matches.length}`)
  }
  return matches[0]
}

function hasContentsReadPermission(workflow: string): boolean {
  const lines = workflow.split(/\r?\n/)
  for (let index = 0; index < lines.length; index += 1) {
    if (!/^\s*permissions:\s*$/.test(lines[index])) {
      continue
    }
    const indent = lines[index].search(/\S/)
    for (let cursor = index + 1; cursor < lines.length; cursor += 1) {
      const trimmed = lines[cursor].trim()
      if (trimmed === '' || trimmed.startsWith('#')) {
        continue
      }
      const childIndent = lines[cursor].search(/\S/)
      if (childIndent <= indent) {
        break
      }
      if (/^contents:\s*read\s*$/.test(trimmed)) {
        return true
      }
    }
  }
  return false
}

describe('.github/workflows/ci.yml hardening', () => {
  it.each(['actions/checkout', 'actions/setup-node'])(
    '%s is pinned to a 40-char commit SHA with a # v4.4.0 comment',
    (action) => {
      const line = usesLineFor(ciWorkflow, action)
      expect(line).toMatch(
        new RegExp(`uses:\\s*${escapeRegExp(action)}@[0-9a-f]{40}\\s+#\\s*v4\\.4\\.0\\s*$`),
      )
    },
  )

  it('does not revert to the old bare # v4 pin comment', () => {
    for (const action of ['actions/checkout', 'actions/setup-node']) {
      expect(usesLineFor(ciWorkflow, action)).not.toMatch(/#\s*v4\s*$/)
    }
  })

  it('never references checkout or setup-node by a mutable tag', () => {
    expect(ciWorkflow).not.toMatch(/actions\/(?:checkout|setup-node)@(?![0-9a-f]{40}\b)/)
  })

  it('pins every GitHub Action reference to a full commit SHA', () => {
    const lines = ciUsesLines(ciWorkflow)
    expect(lines.length).toBeGreaterThan(0)
    for (const line of lines) {
      expect(line).toMatch(/uses:\s*[^@\s]+@[0-9a-f]{40}(?:\s+#.*)?$/)
    }
  })

  it('grants contents: read permission at workflow or job level', () => {
    expect(hasContentsReadPermission(ciWorkflow)).toBe(true)
  })

  it('does not grant broad write permissions', () => {
    expect(ciWorkflow).not.toMatch(/permissions:\s*write-all/)
    expect(ciWorkflow).not.toMatch(/contents:\s*write/)
  })

  it('runs on pull_request and never pull_request_target', () => {
    expect(ciWorkflow).toMatch(/^\s*pull_request:\s*$/m)
    expect(ciWorkflow).not.toMatch(/pull_request_target/)
  })

  it('does not reference repository secrets', () => {
    expect(ciWorkflow).not.toMatch(/\bsecrets\./)
    expect(ciWorkflow).not.toMatch(/\bsecrets\[/)
    expect(ciWorkflow).not.toMatch(/\bsecrets\s*:/)
  })
})

function dockerIgnorePatterns(source: string): string[] {
  return source
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line !== '' && !line.startsWith('#'))
}

describe('.dockerignore and .env.example constraints', () => {
  it('still ignores local env override files', () => {
    const patterns = dockerIgnorePatterns(dockerignore)
    expect(patterns).toContain('.env.local')
    expect(patterns).toContain('.env.*.local')
  })

  it('intentionally keeps .env in the build context (and does not ignore .env.example)', () => {
    const patterns = dockerIgnorePatterns(dockerignore)
    expect(patterns).not.toContain('.env')
    expect(patterns).not.toContain('.env.*')
    expect(patterns).not.toContain('.env*')
    expect(patterns).not.toContain('.env.example')
  })

  it('documents that .env may only hold public build-time VITE_ values', () => {
    const comments = envExample
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter((line) => line.startsWith('#'))
      .join('\n')
    expect(comments).toMatch(/\.env\b/)
    expect(comments).toMatch(/public/i)
    expect(comments).toMatch(/build[- ]time/i)
    expect(comments).toMatch(/VITE_/)
  })
})

interface DockerStage {
  image: string
  alias: string | null
  body: string
}

function dockerStages(source: string): DockerStage[] {
  const lines = source.split(/\r?\n/)
  const stages: DockerStage[] = []
  let index = 0
  while (index < lines.length) {
    const header = /^\s*FROM\s+(\S+)(?:\s+AS\s+(\S+))?\s*$/i.exec(lines[index])
    if (!header) {
      index += 1
      continue
    }
    let end = index + 1
    while (end < lines.length && !/^\s*FROM\s+/i.test(lines[end])) {
      end += 1
    }
    stages.push({
      image: header[1],
      alias: header[2] ?? null,
      body: lines.slice(index + 1, end).join('\n'),
    })
    index = end
  }
  return stages
}

function requireDockerStage(stages: DockerStage[], alias: string): DockerStage {
  const stage = stages.find((candidate) => candidate.alias?.toLowerCase() === alias.toLowerCase())
  if (!stage) {
    throw new Error(`Dockerfile has no "${alias}" stage`)
  }
  return stage
}

describe('Dockerfile build context hardening', () => {
  it('defines separate named build and runtime stages', () => {
    const stages = dockerStages(dockerfile)
    expect(stages.length).toBeGreaterThanOrEqual(2)
    expect(stages.map((stage) => stage.alias)).toEqual(expect.arrayContaining(['build', 'runtime']))
  })

  it('copies the full build context in the build stage', () => {
    const build = requireDockerStage(dockerStages(dockerfile), 'build')
    expect(build.body).toMatch(/^\s*COPY\s+(?:--\S+\s+)*\.\s+\.\s*$/m)
  })

  it('documents the .env build-context constraint in a build-stage comment', () => {
    const build = requireDockerStage(dockerStages(dockerfile), 'build')
    const comments = build.body
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter((line) => line.startsWith('#'))
      .join('\n')
    expect(comments).toMatch(/\.env\b/)
    expect(comments).toMatch(/public|secret/i)
  })

  it('copies only dist and deploy/nginx.conf into the runtime stage', () => {
    const runtime = requireDockerStage(dockerStages(dockerfile), 'runtime')
    const copyLines = runtime.body
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter((line) => /^COPY\b/i.test(line))
    expect(copyLines).toHaveLength(2)
    expect(copyLines).toEqual(
      expect.arrayContaining([
        'COPY deploy/nginx.conf /etc/nginx/conf.d/default.conf',
        'COPY --from=build /app/dist /usr/share/nginx/html',
      ]),
    )
  })

  it('never copies the full context or env files into the runtime stage', () => {
    const runtime = requireDockerStage(dockerStages(dockerfile), 'runtime')
    const copyLines = runtime.body
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter((line) => /^COPY\b/i.test(line))
    expect(copyLines.some((line) => /^COPY\s+(?:--\S+\s+)*\.\s+\./.test(line))).toBe(false)
    expect(copyLines.some((line) => /\.env\b/.test(line))).toBe(false)
  })
})
