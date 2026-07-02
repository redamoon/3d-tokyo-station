import type { StationData } from '../../types'

// シン・秋葉原駅 デフォルメ模式図データ。
// 座標系: +X = 東, -X = 西, +Z = 南, -Z = 北, Y = 高さ（1 ≈ 10m）。
// 新宿（地下に潜る）と対照的に「上に積み上がる駅」がコンセプト。
// 山手線・京浜東北線が南北の下層高架（2F）、総武線が東西の上層高架（3F）で直交して跨ぐ2層高架構造。
// 地下は日比谷線（B2・昭和通り直下）と、南側に都営新宿線 岩本町駅（B4・靖国通り直下）。
// 路線のY座標は floor.y + 0.35、ホーム中心Yは floor.y + 0.18（size高さ0.28）。
// ビル高さは実高比を圧縮したデフォルメだが、UDX(111m)などが総武線高架（実高約20m ≈ y4.2）より
// 高いという上下関係は保持する。総武線3Fスラブ（x±12, z±2.5）を突き抜けないよう、
// y4.2 を超えるビルは z±2.5 の帯を避けて配置する。

export const AKIHABARA: StationData = {
  id: 'akihabara',
  title: 'シン・秋葉原駅',
  subtitle: '3D DUNGEON EXPLORER — AKIHABARA STATION',
  stationLabel: { text: '秋葉原駅', position: [0.8, 5.6, 0] },
  defaultTargetY: -2,

  floors: [
    { id: 'f3', short: '3F', label: '3F 総武線ホーム（上層高架・東西）', y: 4.2, position: [0, 0], size: [24, 5] },
    { id: 'f2', short: '2F', label: '2F 山手線・京浜東北線ホーム（下層高架・南北）', y: 2.2, position: [0, 0], size: [6, 26] },
    { id: 'f1', short: '1F', label: '1F コンコース・改札（地上）', y: 0, position: [0.5, 0], size: [16, 14] },
    { id: 'b2', short: 'B2', label: 'B2 日比谷線ホーム', y: -4, position: [6.8, 0], size: [5, 22] },
    { id: 'b4', short: 'B4', label: 'B4 都営新宿線 岩本町駅ホーム', y: -8, position: [0, 8], size: [22, 5] },
  ],

  lines: [
    {
      id: 'keihin-tohoku',
      name: 'JR京浜東北線',
      nameEn: 'JR Keihin-Tohoku Line',
      color: '#00b2e5',
      floorId: 'f2',
      points: [
        [-0.9, 2.55, -16],
        [-0.8, 2.55, 0],
        [-0.9, 2.55, 16],
      ],
      operator: 'jr',
      directions: ['上野・大宮方面', '東京・横浜方面'],
    },
    {
      id: 'yamanote',
      name: 'JR山手線',
      nameEn: 'JR Yamanote Line',
      color: '#80c241',
      floorId: 'f2',
      points: [
        [0.1, 2.55, -16],
        [0, 2.55, 0],
        [0.1, 2.55, 16],
      ],
      operator: 'jr',
      directions: ['上野・田端方面', '東京・品川方面'],
    },
    {
      id: 'chuo-sobu',
      name: 'JR中央・総武線（各駅停車）',
      nameEn: 'JR Chuo-Sobu Local Line',
      color: '#ffd400',
      floorId: 'f3',
      points: [
        [-16, 4.55, 0.3],
        [0, 4.55, 0.1],
        [16, 4.55, -0.1],
      ],
      operator: 'jr',
      directions: ['御茶ノ水・新宿方面', '錦糸町・千葉方面'],
      note: '山手線・京浜東北線の真上を直交して跨ぐ上層高架',
    },
    {
      id: 'hibiya',
      name: '東京メトロ日比谷線',
      nameEn: 'Hibiya Line',
      color: '#b5b5ac',
      floorId: 'b2',
      points: [
        [6.6, -3.65, -16],
        [6.8, -3.65, 0],
        [7.0, -3.65, 16],
      ],
      operator: 'metro',
      directions: ['上野・北千住方面', '銀座・中目黒方面'],
      note: '昭和通り直下',
    },
    {
      id: 'shinjuku-line',
      name: '都営新宿線（岩本町駅）',
      nameEn: 'Toei Shinjuku Line (Iwamotocho Sta.)',
      color: '#6cbb5a',
      floorId: 'b4',
      points: [
        [-16, -7.65, 8.4],
        [0, -7.65, 8.1],
        [16, -7.65, 7.8],
      ],
      operator: 'toei',
      directions: ['新宿・笹塚方面', '本八幡方面'],
      note: '秋葉原駅の南、靖国通り直下の岩本町駅',
    },
  ],

  platforms: [
    { lineId: 'keihin-tohoku', position: [-0.45, 2.38, 0], size: [0.6, 0.28, 9] },
    { lineId: 'yamanote', position: [0.45, 2.38, 0], size: [0.6, 0.28, 9] },
    { lineId: 'chuo-sobu', position: [0, 4.38, 0.6], size: [9, 0.28, 0.6] },
    { lineId: 'hibiya', position: [6.2, -3.82, 0], size: [0.6, 0.28, 9] },
    { lineId: 'shinjuku-line', position: [0, -7.82, 8.7], size: [9, 0.28, 0.6] },
  ],

  shafts: [
    { x: 1.5, z: 1.2, topY: 4.2, bottomY: 0 },
    { x: -1.5, z: -1.2, topY: 4.2, bottomY: 0 },
    { x: 5.5, z: 1, topY: 0, bottomY: -4 },
    { x: 2, z: 7.5, topY: 0, bottomY: -8 },
  ],

  corridors: [
    { id: 'central-concourse', name: '中央通路', floorId: 'f1', position: [0.5, 0.8], size: [8, 1.8] },
    { id: 'hibiya-concourse', name: '日比谷線コンコース', floorId: 'b2', position: [6.8, -3], size: [1.8, 6] },
    { id: 'iwamotocho-passage', name: '岩本町駅通路', floorId: 'b4', position: [0, 8], size: [8, 1.6] },
  ],

  gates: [
    { id: 'denkigai', name: '電気街口', floorId: 'f1', position: [-2.5, 1], count: 6, color: '#37e2d5' },
    { id: 'central', name: '中央改札口', floorId: 'f1', position: [0.5, -3.5], count: 5, color: '#37e2d5' },
    { id: 'showa-dori', name: '昭和通り口', floorId: 'f1', position: [3.5, 1], count: 4, color: '#37e2d5' },
    { id: 'hibiya-gate', name: '日比谷線改札', floorId: 'b2', position: [6.8, -5.5], count: 3, color: '#b5b5ac' },
    { id: 'iwamotocho-gate', name: '岩本町駅改札', floorId: 'b4', position: [-3, 8], count: 3, color: '#6cbb5a' },
  ],

  plazas: [
    { id: 'denkigai-plaza', name: '電気街口駅前広場', floorId: 'f1', position: [-4.2, 1.2], size: [2.4, 2.2] },
    { id: 'showa-plaza', name: '昭和通り口広場', floorId: 'f1', position: [5, 0.5], size: [2.5, 2] },
  ],

  pillarRows: [
    {
      id: 'b2-pillars',
      floorId: 'b2',
      topY: 0,
      positions: [
        [6.8, -8],
        [6.8, -4],
        [6.8, 0],
        [6.8, 4],
        [6.8, 8],
      ],
    },
    {
      id: 'b4-pillars',
      floorId: 'b4',
      topY: 0,
      positions: [
        [-8, 8],
        [-4, 8],
        [0, 8],
        [4, 8],
        [8, 8],
      ],
    },
  ],

  escalators: [
    { id: 'f1-f2', from: [1.2, 0, -2], to: [1.2, 2.2, -4.5] },
    { id: 'f2-f3', from: [-0.8, 2.2, 1], to: [-0.8, 4.2, 2.3] },
    { id: 'f1-b2', from: [6, -4, 3], to: [5, 0, 5.8] },
    { id: 'f1-b4', from: [2.5, -8, 7.5], to: [2.5, 0, 4] },
  ],

  buildings: [
    // ---------- ランドマーク（中央通りと線路の間: UDX・ラジオ会館） ----------
    // UDX: 駅北西、中央通りの東・高架の西。111m でエリア最高層
    { id: 'udx', name: '秋葉原UDX', position: [-4.3, -5], size: [2.2, 2.4, 7.2] },
    // ラジオ会館: 電気街口の南側すぐ
    { id: 'radio-kaikan', name: '秋葉原ラジオ会館', position: [-4.5, 3.4], size: [1.6, 1.4, 4.8] },
    // ヨドバシAkiba: 駅東南、昭和通りの西
    { id: 'yodobashi', name: 'ヨドバシAkiba', position: [5, 3.9], size: [3.0, 2.6, 5.4] },
    // ビックカメラAKIBA: 中央通り沿い（西側）北寄り
    { id: 'bic-camera', name: 'ビックカメラAKIBA', position: [-7.6, -3.6], size: [1.8, 1.8, 4.6] },

    // ---------- 電気街側（中央通りの西）の無名ビル ----------
    { id: 'denkigai-b1', position: [-8.8, -1.2], size: [1.3, 1.2, 2.8] },
    { id: 'denkigai-b2', position: [-7.8, 1.6], size: [1.2, 1.2, 3.4] },
    { id: 'denkigai-b3', position: [-9.6, 0.8], size: [1.2, 1.2, 2.6] },

    // ---------- 昭和通り東側の無名ビル ----------
    { id: 'showa-east-b1', position: [9.8, -3.4], size: [1.6, 1.6, 4.4] },
    { id: 'showa-east-b2', position: [11, 2.8], size: [1.8, 1.8, 3.8] },

    // ---------- 神田側の無名ビル ----------
    { id: 'kanda-b1', position: [3, 12], size: [2, 2, 1.6] },
  ],

  roads: [
    // 中央通りは実際には線路の約250m西。UDX・ラジオ会館を線路との間に挟めるよう x=-6 に置く
    { id: 'chuo-dori', name: '中央通り', axis: 'ns', at: -6, from: -20, to: 20, width: 1.2 },
    { id: 'showa-dori', name: '昭和通り', axis: 'ns', at: 7, from: -20, to: 20, width: 1.4 },
    { id: 'kuramaebashi-dori', name: '蔵前橋通り', axis: 'ew', at: -8, from: -20, to: 20, width: 1.1 },
    { id: 'yasukuni-dori', name: '靖国通り', axis: 'ew', at: 8, from: -20, to: 20, width: 1.1 },
  ],

  districts: [
    { id: 'denkigai', name: '電気街', position: [-8, 3] },
    { id: 'soto-kanda', name: '外神田', position: [-10, -5.5] },
    { id: 'iwamotocho', name: '岩本町', position: [4, 11] },
    { id: 'kanda-sakumacho', name: '神田佐久間町', position: [9, -3] },
  ],

  structures: [
    // 山手・京浜東北の南北下層高架
    { id: 'viaduct-lower', position: [0, 1.1, 0], size: [4, 2.2, 24], opacity: 0.05, edgeOpacity: 0.4 },
    // 総武線の東西上層高架（下層の上に載る）
    { id: 'viaduct-upper', position: [0, 3.2, 0], size: [22, 2.0, 4], opacity: 0.05, edgeOpacity: 0.4 },
    { id: 'concourse-hall', position: [0.5, 0.6, 0], size: [10, 1.2, 8], opacity: 0.04, edgeOpacity: 0.3 },
  ],

  structurePillars: [
    // 下層高架（南北）を支える橋脚。z=±2付近は上層高架と干渉するため避ける。
    ...[-1.6, 1.6].flatMap((x) =>
      [-10, -6, 6, 10].map((z) => ({ x, z, height: 2.2 })),
    ),
    // 上層高架（東西）を地上から支える長柱
    ...[-9, -5, 5, 9].flatMap((x) =>
      [-1.7, 1.7].map((z) => ({ x, z, height: 4.2 })),
    ),
  ],
}
