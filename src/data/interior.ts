// 駅の地下内部構造（通路・改札・柱・エスカレーター）のデフォルメ模式図データ。
// 座標系: +X = 東, -X = 西, +Z = 南, -Z = 北, Y = 高さ（1 ≈ 10m）。
// スラブ厚 0.22（上面 = floor.y + 0.11）。

export interface CorridorData {
  id: string
  name?: string
  floorId: string
  /** [x, z] 中心 */
  position: [number, number]
  /** [幅x, 奥行z] */
  size: [number, number]
}

export interface GateData {
  id: string
  name: string
  floorId: string
  position: [number, number]
  /** ゲート機の台数 */
  count: number
  /** 列の向き（デフォルト0 = X方向に並ぶ） */
  rotationY?: number
  /** 発光色（事業者ごと） */
  color: string
}

export interface PlazaData {
  id: string
  name: string
  floorId: string
  /** [x, z] 中心 */
  position: [number, number]
  /** [幅x, 奥行z] */
  size: [number, number]
}

export interface PillarRow {
  id: string
  /** 柱が立つ下側の階 */
  floorId: string
  /** 柱の上端が届く階のy（上の階の底面まで） */
  topY: number
  positions: [number, number][]
}

export interface EscalatorData {
  id: string
  /** 下端 [x, y, z] */
  from: [number, number, number]
  /** 上端 */
  to: [number, number, number]
}

export const CORRIDORS: CorridorData[] = [
  { id: 'east-west-passage', name: '東西自由通路', floorId: 'f1', position: [1.5, -1], size: [7, 2] },
  { id: 'metro-promenade', name: 'メトロプロムナード', floorId: 'b1', position: [4, -6.5], size: [11, 1.8] },
  { id: 'subnade', name: 'サブナード', floorId: 'b1', position: [6, -10.5], size: [1.8, 5] },
  { id: 'keio-mall', name: '京王モール', floorId: 'b1', position: [-2, 6.5], size: [8, 1.6] },
  { id: 'odakyu-ace', name: '小田急エース', floorId: 'b1', position: [-6, 1], size: [1.6, 8] },
]

const JR_COLOR = '#37e2d5'

export const GATES: GateData[] = [
  { id: 'jr-west', name: 'JR西口改札', floorId: 'f1', position: [-2.5, -2], count: 6, color: JR_COLOR },
  { id: 'jr-east', name: 'JR東口改札', floorId: 'f1', position: [3.8, -3.5], count: 6, color: JR_COLOR },
  { id: 'jr-central-east', name: 'JR中央東改札', floorId: 'f1', position: [3.2, -0.5], count: 4, color: JR_COLOR },
  { id: 'jr-central-west', name: 'JR中央西改札', floorId: 'f1', position: [-1.8, 0.8], count: 4, color: JR_COLOR },
  { id: 'jr-south', name: 'JR南口改札', floorId: 'f2', position: [1, 3], count: 5, color: JR_COLOR },
  { id: 'jr-new-south', name: 'JR新南改札', floorId: 'f2', position: [3.2, 5], count: 3, color: JR_COLOR },
  { id: 'jr-miraina', name: 'ミライナタワー改札', floorId: 'f2', position: [4.6, 6.2], count: 3, color: JR_COLOR },
  { id: 'odakyu-west', name: '小田急西口改札', floorId: 'f1', position: [-3.5, 1.5], count: 4, color: '#1b87c9' },
  { id: 'keio-gate', name: '京王線改札', floorId: 'b1', position: [-4.5, 4], count: 4, color: '#dd0077' },
  { id: 'marunouchi-gate', name: '丸ノ内線改札', floorId: 'b2', position: [3, -6.5], count: 3, color: '#f62e36' },
  { id: 'shinjuku-line-gate', name: '新宿線改札', floorId: 'b5', position: [3, 6], count: 3, color: '#6cbb5a' },
  { id: 'oedo-gate', name: '大江戸線改札', floorId: 'b7', position: [-3, 1], count: 3, color: '#b6007a' },
]

export const PLAZAS: PlazaData[] = [
  { id: 'west-plaza', name: '西口駅前広場', floorId: 'f1', position: [-5.5, -1], size: [3.5, 5] },
  { id: 'east-plaza', name: '東口駅前広場', floorId: 'f1', position: [5.8, -5.5], size: [3, 2.5] },
  { id: 'south-plaza', name: '南口広場', floorId: 'f2', position: [1, 4.8], size: [4, 2.4] },
]

const B1_PILLAR_XS = [-8, -4, 0, 4, 8]
const B1_PILLAR_ZS = [-10, -5, 0, 5, 10]
const b1PillarPositions: [number, number][] = B1_PILLAR_XS.flatMap((x) =>
  B1_PILLAR_ZS.map((z): [number, number] => [x, z]),
)

export const PILLAR_ROWS: PillarRow[] = [
  { id: 'b1-pillars', floorId: 'b1', topY: 0, positions: b1PillarPositions },
  {
    id: 'b2-pillars',
    floorId: 'b2',
    topY: -2.6,
    positions: [-8, -4, 0, 4, 8].map((x): [number, number] => [x, -7]),
  },
  {
    id: 'b5-pillars',
    floorId: 'b5',
    topY: -2.6,
    positions: [-9, -4.5, 0, 4.5, 9].map((x): [number, number] => [x, 6]),
  },
  {
    id: 'b7-pillars',
    floorId: 'b7',
    topY: -8.6,
    positions: [
      [-6, 2],
      [-2, 2],
      [2, 4],
    ],
  },
]

export const ESCALATORS: EscalatorData[] = [
  { id: 'f1-b1', from: [2.5, -2.6, 0], to: [2.5, 0, -3] },
  { id: 'b1-b5', from: [0.5, -8.6, 6], to: [0.5, -2.6, 2.5] },
  { id: 'b5-b7', from: [-2, -12, 2.5], to: [-2, -8.6, 5.5] },
  { id: 'f2-f1', from: [3.5, 0, 3], to: [3.5, 3, 5.5] },
]
