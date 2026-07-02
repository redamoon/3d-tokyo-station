import type { StationData } from '../../types'
import { FLOORS, LINES, PLATFORMS, SHAFTS } from '../shinjuku'
import { CORRIDORS, ESCALATORS, GATES, PILLAR_ROWS, PLAZAS } from '../interior'
import { BUILDINGS } from '../buildings'
import { DISTRICTS, ROADS } from '../map'

export const SHINJUKU: StationData = {
  id: 'shinjuku',
  title: 'シン・新宿駅',
  subtitle: '3D DUNGEON EXPLORER — SHINJUKU STATION',
  stationLabel: { text: '新宿駅', position: [0.8, 3.0, -1] },
  defaultTargetY: -5,
  floors: FLOORS,
  lines: LINES,
  platforms: PLATFORMS,
  shafts: SHAFTS,
  corridors: CORRIDORS,
  gates: GATES,
  plazas: PLAZAS,
  pillarRows: PILLAR_ROWS,
  escalators: ESCALATORS,
  buildings: BUILDINGS,
  roads: ROADS,
  districts: DISTRICTS,
  structures: [
    {
      id: 'hall',
      position: [0.8, 1.1, -1],
      size: [7.5, 2.2, 12],
      opacity: 0.05,
      edgeOpacity: 0.4,
    },
    {
      id: 'south-deck',
      position: [2.2, 2.3, 7],
      size: [6.5, 0.15, 4],
      opacity: 0.1,
      edgeOpacity: 0.4,
    },
  ],
  structurePillars: [
    { x: 0.5, z: 7, height: 2.3 },
    { x: 4.5, z: 7, height: 2.3 },
  ],
}
