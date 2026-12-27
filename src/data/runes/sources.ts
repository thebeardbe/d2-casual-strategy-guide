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

export const SPIRIT_SWORD_SOURCE: Source = {
  label: 'diablo2.io Spirit sword tips',
  url: 'https://diablo2.io/viewtopic.php/post4805.html?p=4805',
}

export const MAXROLL_RUNES_SOURCE: Source = {
  label: 'Maxroll Runes',
  url: 'https://maxroll.gg/d2/items/runes',
}

export const GAME_DATA_SOURCE: Source = {
  label: 'Diablo II game data (TreasureClassEx)',
  url: 'https://github.com/blizzhackers/d2data',
}

export const PD2_WIKI_SOURCE: Source = {
  label: 'Project Diablo 2 wiki: All Runewords',
  url: 'https://wiki.projectdiablo2.com/wiki/All_Runewords',
}

export const D2R_ADDED_SOURCE: Source = {
  label: 'D2Runewizard: All Diablo 2 Resurrected Runewords',
  url: 'https://d2runewizard.com/runewords',
}

export const MERCENARY_SOURCE: Source = {
  label: 'Maxroll Mercenary mechanics',
  url: 'https://maxroll.gg/d2/resources/mercenary-mechanics',
}

export const WARLOCK_FIRE_SOURCE: Source = {
  label: 'Maxroll Fire Warlock build guide',
  url: 'https://maxroll.gg/d2/guides/fire-warlock-guide',
}

export const WARLOCK_ECHO_SOURCE: Source = {
  label: 'Maxroll Echoing Strike Warlock build guide',
  url: 'https://maxroll.gg/d2/guides/echoing-strike-warlock-guide',
}

export const RUNE_PAGE_SOURCES: Source[] = [
  CUBE_RECIPE_SOURCE,
  RUNE_LIST_SOURCE,
  MAXROLL_RUNES_SOURCE,
  GAME_DATA_SOURCE,
]

export const RUNEWORD_PAGE_SOURCES: Source[] = [
  RUNEWORD_SOURCE,
  RUNEWORD_LEVEL_SOURCE,
  MERCENARY_SOURCE,
  WARLOCK_FIRE_SOURCE,
  WARLOCK_ECHO_SOURCE,
  D2R_ADDED_SOURCE,
  PD2_WIKI_SOURCE,
]
