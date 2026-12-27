export type VersionId = 'lod' | 'd2r' | 'd2r-rotw' | 'pd2'

export interface VersionInfo {
  id: VersionId
  /** Short label used in the header pill. */
  label: string
  /** Full game name used as the destination menu heading. */
  name: string
}

export const VERSION_STORAGE_KEY = 'd2-strategy-guide:version'
export const DEFAULT_VERSION: VersionId = 'lod'

export const VERSION_IDS: VersionId[] = ['lod', 'd2r', 'd2r-rotw', 'pd2']

export const VERSION_LABELS: Record<VersionId, string> = {
  lod: 'LoD',
  d2r: 'D2R',
  'd2r-rotw': 'D2R · Reign of the Warlock',
  pd2: 'PD2',
}

export const VERSION_NAMES: Record<VersionId, string> = {
  lod: 'Diablo II: Lord of Destruction',
  d2r: 'Diablo II: Resurrected',
  'd2r-rotw': 'Diablo II: Resurrected (Reign of the Warlock)',
  pd2: 'Project Diablo II',
}

export const VERSIONS: VersionInfo[] = VERSION_IDS.map((id) => ({
  id,
  label: VERSION_LABELS[id],
  name: VERSION_NAMES[id],
}))

export function isVersionId(value: string): value is VersionId {
  return (VERSION_IDS as string[]).includes(value)
}

export function versionLabel(version: VersionId): string {
  return VERSION_LABELS[version]
}

export function versionName(version: VersionId): string {
  return VERSION_NAMES[version]
}

/**
 * Read the persisted version. A blocked, missing or corrupt localStorage falls
 * back to LoD and logs one warning instead of throwing.
 */
export function readStoredVersion(): VersionId {
  try {
    const storage = globalThis.localStorage
    if (!storage) {
      console.warn(
        `Could not read ${VERSION_STORAGE_KEY} from localStorage. Falling back to ${DEFAULT_VERSION}.`,
      )
      return DEFAULT_VERSION
    }
    const raw = storage.getItem(VERSION_STORAGE_KEY)
    if (raw === null) return DEFAULT_VERSION
    if (!isVersionId(raw)) {
      console.warn(
        `Stored version "${raw}" under ${VERSION_STORAGE_KEY} is not recognised. Falling back to ${DEFAULT_VERSION}.`,
      )
      return DEFAULT_VERSION
    }
    return raw
  } catch (error) {
    console.warn(
      `Could not read ${VERSION_STORAGE_KEY} from localStorage. Falling back to ${DEFAULT_VERSION}.`,
      error,
    )
    return DEFAULT_VERSION
  }
}

/** Persist the selected version, warning rather than throwing when blocked. */
export function writeStoredVersion(version: VersionId): void {
  try {
    const storage = globalThis.localStorage
    if (!storage) {
      console.warn(`Could not save ${VERSION_STORAGE_KEY} to localStorage.`)
      return
    }
    storage.setItem(VERSION_STORAGE_KEY, version)
  } catch (error) {
    console.warn(`Could not save ${VERSION_STORAGE_KEY} to localStorage.`, error)
  }
}
