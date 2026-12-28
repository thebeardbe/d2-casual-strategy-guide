import { buildsForVersion } from '../data/builds'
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
    ...(buildsForVersion(version).length > 0
      ? [
          {
            title: 'Character Planner',
            detail: 'Level-by-level character builds, skills, stats and gear',
            route: { kind: 'builds', version } as Route,
            href: `#/${version}/builds`,
          },
        ]
      : []),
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
            <span className="destination-card__more" aria-hidden="true">
              More details
            </span>
          </a>
        ))}
      </div>

      <p className="menu__note">
        You are viewing {versionName(version)}. This guide covers the runewords most builds use,
        and the list shows what you can make in this version. Classic runewords work in all three
        games, and additions from D2R, Reign of the Warlock and Project Diablo II are marked with
        the versions they exist in. The Warlock is a class in Reign of the Warlock only.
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
