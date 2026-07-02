import type { StationData } from '../../types'
import { SHINJUKU } from './shinjuku'

export type StationId = 'shinjuku' // 秋葉原追加時に union を広げる

export const STATIONS: Record<StationId, StationData> = { shinjuku: SHINJUKU }

export const STATION_ORDER: StationId[] = ['shinjuku']
