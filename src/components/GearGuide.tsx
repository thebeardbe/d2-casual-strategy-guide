import type { ResolvedGearGuide } from '../data/builds/types'

interface GearGuideProps {
  gearGuide: ResolvedGearGuide
}

export function GearGuide({ gearGuide }: GearGuideProps) {
  return (
    <details className="build-details build-gear-guide">
      <summary className="build-details__summary build-gear-guide__summary">
        <span role="heading" aria-level={2}>
          {gearGuide.title}
        </span>
        <span className="build-gear-guide__hint">{gearGuide.hint}</span>
      </summary>
      {gearGuide.intro && <p className="build-gear-guide__intro">{gearGuide.intro}</p>}
      <div className="build-gear-guide__columns">
        {gearGuide.priorities.length > 0 && (
          <section className="build-section build-gear-guide__section">
            <ul className="build-list">
              {gearGuide.priorities.map((item, index) => (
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
        {gearGuide.keep.length > 0 && (
          <section className="build-section build-gear-guide__section">
            <h3 className="build-section__heading build-gear-guide__keep-title">
              {gearGuide.keepTitle}
            </h3>
            {gearGuide.keepIntro && (
              <p className="build-gear-guide__keep-intro">{gearGuide.keepIntro}</p>
            )}
            <ul className="build-bullets">
              {gearGuide.keep.map((line, index) => (
                <li key={`${line}-${index}`}>{line}</li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </details>
  )
}
