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
