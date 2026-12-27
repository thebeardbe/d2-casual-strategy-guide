import type { Runeword } from '../data/runes/types'
import type { VersionId } from './version'

export interface RunewordTextSegment {
  text: string
  runewordId?: string
  href?: string
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function wordBoundary(term: string): string {
  const start = /^[A-Za-z0-9_]/.test(term) ? '\\b' : ''
  const end = /[A-Za-z0-9_]$/.test(term) ? '\\b' : ''
  return `${start}${escapeRegExp(term)}${end}`
}

/**
 * Split guidance text into plain text and runeword-link segments.
 * Matches known runeword names case-insensitively on word boundaries and tries
 * the longest name first, so "Heart of the Oak" wins over shorter names.
 */
export function linkifyRunewords(
  text: string,
  words: Runeword[],
  version: VersionId,
): RunewordTextSegment[] {
  if (!text) return [{ text }]

  const terms = new Map<string, Runeword>()
  for (const word of words) {
    if (Array.isArray(word.versions) && !word.versions.includes(version)) continue
    const candidates = [word.name]
    const baseName = word.name.replace(/\s*\([^)]*\)\s*$/, '').trim()
    if (baseName && baseName !== word.name) candidates.push(baseName)
    for (const candidate of candidates) {
      const key = candidate.toLowerCase()
      if (!terms.has(key)) terms.set(key, word)
    }
  }
  if (terms.size === 0) return [{ text }]

  const sorted = [...terms.keys()].sort((a, b) => b.length - a.length || a.localeCompare(b))
  const regex = new RegExp(sorted.map(wordBoundary).join('|'), 'gi')
  const segments: RunewordTextSegment[] = []
  let lastIndex = 0
  let match: RegExpExecArray | null
  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) segments.push({ text: text.slice(lastIndex, match.index) })
    const matched = match[0]
    const word = terms.get(matched.toLowerCase())
    if (word) {
      segments.push({
        text: matched,
        runewordId: word.id,
        href: `#/${version}/runewords/${word.id}`,
      })
    } else {
      segments.push({ text: matched })
    }
    lastIndex = match.index + matched.length
  }
  if (lastIndex < text.length) segments.push({ text: text.slice(lastIndex) })
  return segments
}
