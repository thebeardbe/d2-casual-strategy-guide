import type { Route } from '../lib/route'
import { versionLabel, type VersionId } from '../lib/version'

interface VersionSwitcherProps {
  version: VersionId
  active: 'maps' | 'runes' | 'runewords' | null
  onNavigate: (route: Route) => void
}

/** Header controls shown once a version is active: the pill and destinations. */
export function VersionSwitcher({ version, active, onNavigate }: VersionSwitcherProps) {
  return (
    <div className="switcher">
      <a
        className="switcher__pill"
        href="#/"
        title="Change version"
        onClick={(event) => {
          event.preventDefault()
          onNavigate({ kind: 'home' })
        }}
      >
        {versionLabel(version)}
      </a>
      <nav className="switcher__nav" aria-label="Guide sections">
        <a
          className={`switcher__link${active === 'maps' ? ' switcher__link--active' : ''}`}
          href={`#/${version}/act/1`}
          aria-current={active === 'maps' ? 'page' : undefined}
          onClick={(event) => {
            event.preventDefault()
            onNavigate({ kind: 'act', version, act: 1 })
          }}
        >
          Maps
        </a>
        <a
          className={`switcher__link${active === 'runes' ? ' switcher__link--active' : ''}`}
          href={`#/${version}/runes`}
          aria-current={active === 'runes' ? 'page' : undefined}
          onClick={(event) => {
            event.preventDefault()
            onNavigate({ kind: 'runes', version })
          }}
        >
          Runes
        </a>
        <a
          className={`switcher__link${active === 'runewords' ? ' switcher__link--active' : ''}`}
          href={`#/${version}/runewords`}
          aria-current={active === 'runewords' ? 'page' : undefined}
          onClick={(event) => {
            event.preventDefault()
            onNavigate({ kind: 'runewords', version })
          }}
        >
          Runewords
        </a>
      </nav>
    </div>
  )
}
