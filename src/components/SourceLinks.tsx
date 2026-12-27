import type { Source } from '../data/runes/types'

interface SourceLinksProps {
  sources: Source[]
}

export function SourceLinks({ sources }: SourceLinksProps) {
  if (sources.length === 0) return null
  return (
    <footer className="sources">
      <h2 className="sources__title">Sources</h2>
      <ul className="sources__list">
        {sources.map((source) => (
          <li key={source.url}>
            <a href={source.url} target="_blank" rel="noreferrer">
              {source.label}
            </a>
          </li>
        ))}
      </ul>
    </footer>
  )
}
