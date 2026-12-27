import type { Route } from '../lib/route'
import { versionName, type VersionId } from '../lib/version'

interface DestinationMenuProps {
  version: VersionId
  onNavigate: (route: Route) => void
}

export function DestinationMenu({ version, onNavigate }: DestinationMenuProps) {
  const destinations = [
    {
      title: 'Maps',
      detail: 'Act charts, area cards, map types, turn rules',
      route: { kind: 'act', version, act: 1 } as Route,
      href: `#/${version}/act/1`,
    },
    {
      title: 'Runes',
      detail: 'All 33 runes and the cube recipe to upgrade each one',
      route: { kind: 'runes', version } as Route,
      href: `#/${version}/runes`,
    },
    {
      title: 'Runewords',
      detail: 'The runewords most builds use, with runes, bases and stats',
      route: { kind: 'runewords', version } as Route,
      href: `#/${version}/runewords`,
    },
  ]

  return (
    <section className="menu">
      <h1 className="menu__title">{versionName(version)}</h1>

      <div className="menu__cards">
        {destinations.map((destination) => (
          <a
            key={destination.title}
            className="destination-card"
            href={destination.href}
            onClick={(event) => {
              event.preventDefault()
              onNavigate(destination.route)
            }}
          >
            <h2 className="destination-card__title">{destination.title}</h2>
            <p className="destination-card__detail">{destination.detail}</p>
          </a>
        ))}
      </div>

      <p className="menu__note">
        The rune and runeword tables on this site are the classic ones shared by LoD and D2R.
        Version-specific additions (D2R's newer runewords, PD2's custom runewords and Warlock
        expansion content) are not covered yet.
      </p>

      <a
        className="menu__change"
        href="#/"
        onClick={(event) => {
          event.preventDefault()
          onNavigate({ kind: 'home' })
        }}
      >
        Change version
      </a>
    </section>
  )
}
