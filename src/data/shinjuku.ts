import type { Floor, PlatformData, RailLineData, Shaft } from '../types'

// デフォルメ模式図データ。
// 座標系: +X = 東, -X = 西, +Z = 南, -Z = 北, Y = 高さ（1 ≈ 10m）。
// 階層関係（大江戸線が最深、丸ノ内線はB2で東西方向など）は実際の構造を反映しつつ、
// 視認性優先で間隔・長さを誇張している。

export const FLOORS: Floor[] = [
  { id: 'f2', short: '2F', label: '2F 南口デッキ・跨線橋', y: 3, position: [0.5, 2], size: [15, 10] },
  { id: 'f1', short: '1F', label: '1F JR・小田急ホーム（地上）', y: 0, position: [0, 0], size: [20, 30] },
  { id: 'b1', short: 'B1', label: 'B1 京王線ホーム・メトロプロムナード', y: -2.6, position: [-1, -1], size: [21, 26] },
  { id: 'b2', short: 'B2', label: 'B2 丸ノ内線ホーム', y: -5.2, position: [1, -7], size: [24, 8] },
  { id: 'b5', short: 'B5', label: 'B5 都営新宿線・京王新線ホーム', y: -8.6, position: [0, 6], size: [26, 8] },
  { id: 'b7', short: 'B7', label: 'B7 大江戸線ホーム', y: -12, position: [-2, 2], size: [22, 20] },
]

// 路線のY座標はスラブ上面 + 0.35
export const LINES: RailLineData[] = [
  {
    id: 'saikyo',
    name: 'JR埼京線',
    nameEn: 'JR Saikyo Line',
    color: '#00ac9a',
    floorId: 'f1',
    points: [
      [-0.6, 0.35, -16],
      [-0.8, 0.35, 0],
      [-0.6, 0.35, 16],
    ],
    operator: 'jr',
    directions: ['大宮方面', '大崎・新木場方面'],
    note: '成田エクスプレスは5・6番線（埼京線ホーム）発着',
  },
  {
    id: 'shonan-shinjuku',
    name: 'JR湘南新宿ライン',
    nameEn: 'JR Shonan-Shinjuku Line',
    color: '#e21f26',
    floorId: 'f1',
    points: [
      [0.2, 0.35, -16],
      [0, 0.35, 0],
      [0.2, 0.35, 16],
    ],
    operator: 'jr',
    directions: ['大宮・宇都宮方面', '横浜・鎌倉方面'],
  },
  {
    id: 'chuo-rapid',
    name: 'JR中央線（快速）',
    nameEn: 'JR Chuo Line (Rapid)',
    color: '#f15a22',
    floorId: 'f1',
    points: [
      [1, 0.35, -16],
      [0.8, 0.35, 0],
      [1, 0.35, 16],
    ],
    operator: 'jr',
    directions: ['高尾方面', '東京方面'],
  },
  {
    id: 'yamanote',
    name: 'JR山手線',
    nameEn: 'JR Yamanote Line',
    color: '#80c241',
    floorId: 'f1',
    points: [
      [1.8, 0.35, -16],
      [1.6, 0.35, 0],
      [1.8, 0.35, 16],
    ],
    operator: 'jr',
    directions: ['池袋・上野方面', '渋谷・品川方面'],
  },
  {
    id: 'chuo-sobu',
    name: 'JR中央・総武線（各駅停車）',
    nameEn: 'JR Chuo-Sobu Local Line',
    color: '#ffd400',
    floorId: 'f1',
    points: [
      [2.6, 0.35, -16],
      [2.4, 0.35, 0],
      [2.6, 0.35, 16],
    ],
    operator: 'jr',
    directions: ['中野方面', '御茶ノ水・千葉方面'],
  },
  {
    id: 'odakyu',
    name: '小田急小田原線',
    nameEn: 'Odakyu Line',
    color: '#1b87c9',
    floorId: 'f1',
    points: [
      [-1.8, 0.35, -12],
      [-2.2, 0.35, 2],
      [-3.6, 0.35, 10],
      [-5.6, 0.35, 16],
    ],
    operator: 'private',
    directions: ['新宿始発', '小田原・片瀬江ノ島方面'],
  },
  {
    id: 'keio',
    name: '京王線',
    nameEn: 'Keio Line',
    color: '#dd0077',
    floorId: 'b1',
    points: [
      [-3.6, -2.25, -10],
      [-4, -2.25, 2],
      [-5.6, -2.25, 10],
      [-7.8, -2.25, 16],
    ],
    operator: 'private',
    directions: ['新宿始発', '京王八王子・橋本方面'],
  },
  {
    id: 'marunouchi',
    name: '東京メトロ丸ノ内線',
    nameEn: 'Marunouchi Line',
    color: '#f62e36',
    floorId: 'b2',
    points: [
      [-14, -4.85, -7.8],
      [-4, -4.85, -7.2],
      [4, -4.85, -6.9],
      [14, -4.85, -6.2],
    ],
    operator: 'metro',
    directions: ['池袋方面', '荻窪方面'],
  },
  {
    id: 'shinjuku-line',
    name: '都営新宿線・京王新線',
    nameEn: 'Toei Shinjuku Line',
    color: '#6cbb5a',
    floorId: 'b5',
    points: [
      [-15, -8.25, 6.6],
      [-4, -8.25, 6.1],
      [6, -8.25, 5.8],
      [15, -8.25, 5.4],
    ],
    operator: 'toei',
    directions: ['市ヶ谷・神保町方面', '京王線直通（笹塚方面）'],
  },
  {
    id: 'oedo',
    name: '都営大江戸線',
    nameEn: 'Toei Oedo Line',
    color: '#b6007a',
    floorId: 'b7',
    points: [
      [-13, -11.65, -9],
      [-6, -11.65, -2],
      [-3, -11.65, 4],
      [2, -11.65, 10],
      [7, -11.65, 15],
    ],
    operator: 'toei',
    directions: ['練馬・光が丘方面', '六本木方面'],
  },
]

export const PLATFORMS: PlatformData[] = [
  { lineId: 'saikyo', position: [-0.25, 0.18, 0], size: [0.6, 0.28, 9] },
  { lineId: 'shonan-shinjuku', position: [0.55, 0.18, 0], size: [0.6, 0.28, 9] },
  { lineId: 'chuo-rapid', position: [1.35, 0.18, 0], size: [0.6, 0.28, 9] },
  { lineId: 'yamanote', position: [2.15, 0.18, 0], size: [0.6, 0.28, 9] },
  { lineId: 'chuo-sobu', position: [2.95, 0.18, 0], size: [0.6, 0.28, 9] },
  { lineId: 'odakyu', position: [-2.8, 0.18, 1.5], size: [1.2, 0.28, 10] },
  { lineId: 'keio', position: [-5, -2.42, 1.5], size: [1.2, 0.28, 9] },
  { lineId: 'marunouchi', position: [0, -5.02, -8], size: [10, 0.28, 1.2] },
  { lineId: 'shinjuku-line', position: [-1, -8.42, 7], size: [11, 0.28, 1.2] },
  { lineId: 'oedo', position: [-2.8, -11.82, 3.5], size: [1.2, 0.28, 9], rotationY: 0.55 },
]

export const SHAFTS: Shaft[] = [
  { x: 4.5, z: 3, topY: 3, bottomY: -8.6 },
  { x: -6, z: -3, topY: 0, bottomY: -12 },
  { x: 0.5, z: 8.5, topY: 0, bottomY: -8.6 },
  { x: -8.5, z: 4, topY: -2.6, bottomY: -12 },
]

export function lineById(id: string): RailLineData | undefined {
  return LINES.find((l) => l.id === id)
}
