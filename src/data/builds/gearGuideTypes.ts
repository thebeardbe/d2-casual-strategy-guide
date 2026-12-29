import type { ResolvedSourceRef, SourceRef } from './types'

export interface GearPriority {
  name: string
  why: string
  derived?: boolean
  sources: SourceRef[]
}

export interface GearGuide {
  title: string
  hint: string
  intro: string
  priorities: GearPriority[]
  keepTitle: string
  keepIntro: string
  keep: string[]
  keepSources: SourceRef[]
}

export interface ResolvedGearPriority extends Omit<GearPriority, 'sources'> {
  sources: ResolvedSourceRef[]
}

export interface ResolvedGearGuide
  extends Omit<GearGuide, 'priorities' | 'keepSources'> {
  priorities: ResolvedGearPriority[]
  keepSources: ResolvedSourceRef[]
}
