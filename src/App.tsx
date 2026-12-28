import { useEffect } from 'react'
import { AreaDetail } from './components/AreaDetail'
import { AreasByLevel } from './components/AreasByLevel'
import { BuildDetail } from './components/BuildDetail'
import { Builds } from './components/Builds'
import { DestinationMenu } from './components/DestinationMenu'
import { Flowchart } from './components/Flowchart'
import { Guide } from './components/Guide'
import { Runes } from './components/Runes'
import { RunewordDetail } from './components/RunewordDetail'
import { Runewords } from './components/Runewords'
import { VersionHome } from './components/VersionHome'
import { VersionSwitcher } from './components/VersionSwitcher'
import { availableActs, areasInOrder, findAct, findArea, ROMAN_NUMERALS } from './data/acts'
import { CHECKED_VERSIONS, formatLastUpdated } from './data/siteMeta'
import { routeToHash, useRoute } from './lib/route'

const checkedVersions = CHECKED_VERSIONS.map(({ label, patch }) => `${label} ${patch}`)
const checkedVersionsText =
  checkedVersions.length <= 1
    ? checkedVersions.join('')
    : `${checkedVersions.slice(0, -1).join(', ')} and ${checkedVersions[checkedVersions.length - 1]}`

export function App() {
  const [route, navigate] = useRoute()
  const actNumber = route.kind === 'act' ? route.act : availableActs[0].number
  const act = findAct(actNumber) ?? availableActs[0]
  const area = route.kind === 'act' ? findArea(act, route.areaId) : undefined
  const version = route.kind === 'home' ? undefined : route.version
  const showMapsControls = route.kind === 'act' || route.kind === 'guide' || route.kind === 'areas'
  const destination =
    route.kind === 'runes' || route.kind === 'rune'
      ? 'runes'
      : route.kind === 'runewords' || route.kind === 'runeword'
        ? 'runewords'
        : route.kind === 'builds' || route.kind === 'build'
          ? 'builds'
          : showMapsControls
            ? 'maps'
            : null

  const routeHash = routeToHash(route)

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [routeHash])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
      if (event.key === 'Escape') {
        if (route.kind === 'rune') {
          navigate({ kind: 'runes', version: route.version })
        } else if (route.kind === 'runeword') {
          navigate({ kind: 'runewords', version: route.version })
        } else if (route.kind === 'build') {
          navigate({ kind: 'builds', version: route.version })
        } else if (route.kind === 'guide' || (route.kind === 'act' && area)) {
          navigate({ kind: 'act', version: route.version, act: act.number })
        }
        return
      }
      if (!area || route.kind !== 'act') return
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
      const ordered = areasInOrder(act)
      const index = ordered.findIndex((candidate) => candidate.id === area.id)
      if (index < 0) return
      const step = event.key === 'ArrowLeft' ? -1 : 1
      const next = ordered[(index + step + ordered.length) % ordered.length]
      navigate({ kind: 'act', version: route.version, act: act.number, areaId: next.id })
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [act, area, navigate, route])

  const mainClass =
    route.kind === 'guide' || route.kind === 'build' || area
      ? 'main main--detail'
      : route.kind === 'act'
        ? 'main main--chart'
        : 'main main--page'

  return (
    <div className="app">
      <header className="tabs">
        <div className="tabs__identity">
          <a
            className="tabs__brand"
            href="#/"
            onClick={(event) => {
              event.preventDefault()
              navigate({ kind: 'home' })
            }}
          >
            Diablo II Casual Strategy Guide
          </a>
          <p className="tabs__subtitle">for LoD, PD2 and D2R</p>
        </div>

        {version && (
          <VersionSwitcher version={version} active={destination} onNavigate={navigate} />
        )}

        {version && showMapsControls && (
          <div className="tabs__maps">
            <nav className="tabs__nav" aria-label="Acts">
              {ROMAN_NUMERALS.map((roman, index) => {
                const number = index + 1
                const available = findAct(number)
                const active = route.kind === 'act' && number === act.number
                return (
                  <button
                    key={roman}
                    type="button"
                    className={`tabs__tab${active ? ' tabs__tab--active' : ''}${available ? '' : ' tabs__tab--pending'}`}
                    aria-current={active ? 'page' : undefined}
                    disabled={!available}
                    title={available ? `Act ${roman}` : `Act ${roman} is not added yet`}
                    onClick={() => navigate({ kind: 'act', version, act: number })}
                  >
                    Act {roman}
                  </button>
                )
              })}
            </nav>
            <button
              type="button"
              className={`tabs__guide${route.kind === 'guide' ? ' tabs__guide--active' : ''}`}
              onClick={() => navigate({ kind: 'guide', version })}
            >
              How to read a map
            </button>
            <button
              type="button"
              className={`tabs__guide${route.kind === 'areas' ? ' tabs__guide--active' : ''}`}
              onClick={() => navigate({ kind: 'areas', version })}
            >
              Areas by level
            </button>
          </div>
        )}

        {showMapsControls && (
          <p className="tabs__credit">
            Layout data from{' '}
            <a href="https://www.youtube.com/watch?v=J1EFUYGk4CA" target="_blank" rel="noreferrer">
              WithNoFiller
            </a>
          </p>
        )}
      </header>

      <main className={mainClass}>
        {route.kind === 'home' ? (
          <VersionHome onChoose={(nextVersion) => navigate({ kind: 'menu', version: nextVersion })} />
        ) : route.kind === 'menu' ? (
          <DestinationMenu version={route.version} onNavigate={navigate} />
        ) : route.kind === 'builds' ? (
          <Builds version={route.version} />
        ) : route.kind === 'build' ? (
          <BuildDetail
            version={route.version}
            buildId={route.buildId}
            level={route.level}
            onNavigate={navigate}
          />
        ) : route.kind === 'runes' || route.kind === 'rune' ? (
          <Runes
            version={route.version}
            focusedRuneId={route.kind === 'rune' ? route.runeId : undefined}
          />
        ) : route.kind === 'runewords' ? (
          <Runewords version={route.version} />
        ) : route.kind === 'runeword' ? (
          <RunewordDetail version={route.version} runewordId={route.runewordId} />
        ) : route.kind === 'areas' ? (
          <AreasByLevel version={route.version} filter={route.filter} onNavigate={navigate} />
        ) : route.kind === 'guide' ? (
          <Guide onBack={() => navigate({ kind: 'act', version: route.version, act: act.number })} />
        ) : area ? (
          <AreaDetail
            act={act}
            area={area}
            onSelect={(areaId) =>
              navigate({ kind: 'act', version: route.version, act: act.number, areaId })
            }
            onClose={() => navigate({ kind: 'act', version: route.version, act: act.number })}
          />
        ) : (
          <Flowchart
            act={act}
            onSelect={(areaId) =>
              navigate({ kind: 'act', version: route.version, act: act.number, areaId })
            }
          />
        )}
      </main>

      <footer className="site-footer">
        Last updated {formatLastUpdated()} · Checked against {checkedVersionsText}.
      </footer>
    </div>
  )
}
