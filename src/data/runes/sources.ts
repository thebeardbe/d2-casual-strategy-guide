import type { Source } from './types'

export const RUNE_LIST_SOURCE: Source = {
  label: 'diablo2.io rune cheat sheet',
  url: 'https://www.diablo2.io/forums/diablo-2-runewords-runes-cheat-sheet-new-s3-incoming-t8644.html',
}

export const RUNE_UPGRADE_ADVICE_SOURCE: Source = {
  label: 'diablo2.io rune upgrade recipes',
  url: 'https://diablo2.io/forums/diablo-2-a-list-of-all-runes-and-their-upgrade-recipes-t494625.html',
}

export const CUBE_RECIPE_SOURCE: Source = {
  label: 'Maxroll Horadric Cube recipes',
  url: 'https://maxroll.gg/d2/resources/horadric-cube-recipes',
}

export const RUNEWORD_SOURCE: Source = {
  label: 'Maxroll Runewords',
  url: 'https://maxroll.gg/d2/items/runewords',
}

export const RUNEWORD_LEVEL_SOURCE: Source = {
  label: 'diablo2.io runewords cheat sheet',
  url: 'https://www.diablo2.io/forums/diablo-2-runewords-runes-cheat-sheet-new-s3-incoming-t8644.html',
}

export const RUNE_PAGE_SOURCES: Source[] = [CUBE_RECIPE_SOURCE, RUNE_LIST_SOURCE]

export const RUNEWORD_PAGE_SOURCES: Source[] = [RUNEWORD_SOURCE, RUNEWORD_LEVEL_SOURCE]
