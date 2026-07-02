import type { DistrictLabel, RoadData } from '../types'

export const ROADS: RoadData[] = [
  { id: 'koshu', name: '甲州街道', axis: 'ew', at: 7.5, from: -20, to: 20, width: 1.3 },
  { id: 'shinjuku-dori', name: '新宿通り', axis: 'ew', at: -7.5, from: -20, to: 20, width: 1.1 },
  { id: 'yasukuni', name: '靖国通り', axis: 'ew', at: -13, from: -20, to: 20, width: 1.1 },
  { id: 'meiji', name: '明治通り', axis: 'ns', at: 13.5, from: -20, to: 20, width: 1.1 },
  { id: 'kotakibashi', axis: 'ns', at: -9.5, from: -20, to: 0, width: 0.9 },
]

export const DISTRICTS: DistrictLabel[] = [
  { id: 'nishiguchi', name: '西口', position: [-7, 0] },
  { id: 'higashiguchi', name: '東口', position: [7.5, -4] },
  { id: 'minamiguchi', name: '南口', position: [3, 7] },
  { id: 'kabukicho', name: '歌舞伎町', position: [9, -14] },
  { id: 'nishi-shinjuku', name: '西新宿', position: [-16, -8] },
  { id: 'yoyogi', name: '代々木', position: [8, 18] },
]
