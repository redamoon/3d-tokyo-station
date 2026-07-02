export interface Floor {
  id: string
  /** 短縮表記（例: "B7"） */
  short: string
  /** フルラベル（例: "B7 大江戸線ホーム"） */
  label: string
  /** 階層の高さ（1 ≈ 10m のデフォルメスケール） */
  y: number
  /** スラブ中心の [x, z] */
  position: [number, number]
  /** スラブの [幅x, 奥行z] */
  size: [number, number]
}

export interface RailLineData {
  id: string
  name: string
  nameEn: string
  /** 公式路線色 */
  color: string
  floorId: string
  /** CatmullRomCurve3 の制御点列 */
  points: [number, number, number][]
  operator: 'jr' | 'private' | 'metro' | 'toei'
  /** [A方面, B方面] 情報パネルに「A ⇄ B」で表示 */
  directions?: [string, string]
  /** 補足（例: 成田エクスプレス発着） */
  note?: string
}

export interface PlatformData {
  lineId: string
  position: [number, number, number]
  size: [number, number, number]
  rotationY?: number
}

/** 階層間をつなぐ縦シャフト（エスカレーター・エレベーター相当の装飾） */
export interface Shaft {
  x: number
  z: number
  topY: number
  bottomY: number
}

export interface BuildingData {
  id: string
  /** ラベル表示するランドマークのみ設定 */
  name?: string
  /** [x, z] 底面中心 */
  position: [number, number]
  /** [幅x, 奥行z, 高さ] */
  size: [number, number, number]
  shape?: 'box' | 'cocoon' | 'spire'
  /** 底面の高さ。省略時 0（地上）。バスタ新宿のような線路上空の人工地盤上の建物に使う */
  baseY?: number
}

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

export interface RoadData {
  id: string
  name?: string
  /** 'ew'（東西）| 'ns'（南北） */
  axis: 'ew' | 'ns'
  /** ew なら z 座標、ns なら x 座標 */
  at: number
  /** 道路の始点と終点（ew なら x 範囲、ns なら z 範囲） */
  from: number
  to: number
  width: number
}

export interface DistrictLabel {
  id: string
  name: string
  position: [number, number] // [x, z]
}

export interface StationStructureVolume {
  id: string
  position: [number, number, number]
  size: [number, number, number]
  opacity: number
  edgeOpacity: number
}

export interface StationStructurePillar {
  x: number
  z: number
  /** y=0 から height まで */
  baseY?: number
  height: number
}

export interface StationData {
  id: string
  /** 例: 'シン・新宿駅' */
  title: string
  /** 例: '3D DUNGEON EXPLORER — SHINJUKU STATION' */
  subtitle: string
  /** 3Dシーン内の駅名ラベル文字列と位置 */
  stationLabel: { text: string; position: [number, number, number] }
  /** OrbitControls のデフォルト注視点Y */
  defaultTargetY: number
  floors: Floor[]
  lines: RailLineData[]
  platforms: PlatformData[]
  shafts: Shaft[]
  corridors: CorridorData[]
  gates: GateData[]
  plazas: PlazaData[]
  pillarRows: PillarRow[]
  escalators: EscalatorData[]
  buildings: BuildingData[]
  roads: RoadData[]
  districts: DistrictLabel[]
  structures: StationStructureVolume[]
  structurePillars: StationStructurePillar[]
}
