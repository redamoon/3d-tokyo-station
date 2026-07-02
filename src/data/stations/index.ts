import type { StationData } from '../../types'
import { SHINJUKU } from './shinjuku'
import { AKIHABARA } from './akihabara'

export type StationId = 'shinjuku' | 'akihabara'

export const STATIONS: Record<StationId, StationData> = { shinjuku: SHINJUKU, akihabara: AKIHABARA }

export const STATION_ORDER: StationId[] = ['shinjuku', 'akihabara']
