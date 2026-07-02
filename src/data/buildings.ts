import type { BuildingData } from '../types'

// 新宿駅周辺のランドマークビル群（デフォルメ配置）。
// 座標系: +X = 東, -X = 西, +Z = 南, -Z = 北, Y = 高さ。地上 y = 0。
// スケールはデフォルメ（ビル高さは実高さ(m)/30 目安）。

export const BUILDINGS: BuildingData[] = [
  // ---------- 西口 ----------
  { id: 'tocho-1', name: '東京都庁', position: [-16, -3], size: [1.8, 1.8, 8] },
  { id: 'tocho-2', position: [-13.8, -3], size: [1.8, 1.8, 8] },
  {
    id: 'cocoon',
    name: 'コクーンタワー',
    position: [-11, 0.5],
    size: [2.2, 2.2, 6.8],
    shape: 'cocoon',
  },
  { id: 'sompo', position: [-14, -7], size: [2.2, 2.2, 6.5] },
  { id: 'keio-dept', position: [-6.5, 3], size: [4, 2.6, 2] },
  { id: 'odakyu-dept', position: [-6.5, -1.5], size: [3.6, 2.6, 2.6] },

  // ---------- 東口 ----------
  { id: 'lumine-est', position: [5.8, -3], size: [4.5, 3.2, 2] },
  { id: 'alta', position: [7, -6.5], size: [2, 2, 2.4] },
  {
    id: 'kabukicho',
    name: '歌舞伎町タワー',
    position: [8.5, -11],
    size: [2.4, 2.4, 7.5],
  },
  { id: 'isetan', position: [12, -6.5], size: [3.8, 2.6, 2] },

  // ---------- 南口 ----------
  {
    id: 'docomo',
    name: 'ドコモタワー',
    position: [9.5, 16],
    size: [2.4, 2.4, 8],
    shape: 'spire',
  },
  { id: 'takashimaya', position: [6.5, 11], size: [4.6, 2.8, 3] },
  {
    id: 'miraina',
    name: 'バスタ新宿',
    position: [5, 8.2],
    size: [2.8, 2.8, 5.5],
  },
  {
    id: 'busta',
    position: [3.2, 7],
    size: [4.4, 2.4, 1.2],
    baseY: 2.3,
  },
  { id: 'southern', position: [-3.2, 12], size: [2.4, 2.4, 5.5] },
]
