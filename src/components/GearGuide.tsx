import type { ResolvedGearPriority } from '../data/builds/types'

interface GearGuideProps {
  gearPriorities: ResolvedGearPriority[]
  scepters: string[]
}

export function GearGuide({ gearPriorities, scepters }: GearGuideProps) {
  return (
    <div className="build-gear-guide">
      {gearPriorities.length > 0 && (
        <section className="build-section">
          <h2 className="build-section__heading">What makes gear good</h2>
          <ul className="build-list">
            {gearPriorities.map((item, index) => (
              <li key={`${item.name}-${index}`} className="build-entry">
                <h3 className="build-entry__title">
                  {item.name}
                  {item.derived && <span className="build-flag"> (derived)</span>}
                </h3>
                <p className="build-entry__text">{item.why}</p>
              </li>
            ))}
          </ul>
        </section>
      )}
      {scepters.length > 0 && (
        <section className="build-section">
          <h2 className="build-section__heading">Which scepters to keep</h2>
          <ul className="build-bullets">
            {scepters.map((line, index) => (
              <li key={`${line}-${index}`}>{line}</li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}
