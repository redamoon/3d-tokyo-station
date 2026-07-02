import { create } from 'zustand'
import { STATIONS, type StationId } from './data/stations'
import type { StationData } from './types'

interface ExplorerState {
  stationId: StationId
  hoveredLineId: string | null
  selectedLineId: string | null
  focusedFloorId: string | null
  setHovered: (id: string | null) => void
  toggleSelected: (id: string) => void
  toggleFocusedFloor: (id: string) => void
  /** 背景クリックなどでの全解除（路線固定・階層フォーカス） */
  clearFocus: () => void
  /** 駅切替。ホバー/固定/階層フォーカスをリセットしてから駅を変更 */
  setStation: (id: StationId) => void
}

export const useExplorerStore = create<ExplorerState>((set) => ({
  stationId: 'shinjuku',
  hoveredLineId: null,
  selectedLineId: null,
  focusedFloorId: null,
  setHovered: (id) => set({ hoveredLineId: id }),
  toggleSelected: (id) =>
    set((s) => ({ selectedLineId: s.selectedLineId === id ? null : id })),
  toggleFocusedFloor: (id) =>
    set((s) => ({ focusedFloorId: s.focusedFloorId === id ? null : id })),
  clearFocus: () => set({ selectedLineId: null, focusedFloorId: null }),
  setStation: (id) =>
    set({
      hoveredLineId: null,
      selectedLineId: null,
      focusedFloorId: null,
      stationId: id,
    }),
}))

/** 現在選択中の駅データを返すフック */
export function useStation(): StationData {
  return useExplorerStore((s) => STATIONS[s.stationId])
}

type FocusSlice = Pick<
  ExplorerState,
  'hoveredLineId' | 'selectedLineId' | 'focusedFloorId' | 'stationId'
>

/** ホバー優先でアクティブな路線IDを返す */
export function activeLineId(
  s: Pick<ExplorerState, 'hoveredLineId' | 'selectedLineId'>,
): string | null {
  return s.hoveredLineId ?? s.selectedLineId
}

/**
 * 減光の基準になる階層ID。
 * アクティブ路線の階層 > フォーカス中の階層 の優先順位。
 */
export function effectiveFloorId(s: FocusSlice): string | null {
  const line = activeLineId(s)
  if (line !== null) {
    return STATIONS[s.stationId].lines.find((l) => l.id === line)?.floorId ?? null
  }
  return s.focusedFloorId
}

/** 何らかのフォーカス（路線 or 階層）があるか。ビル・道路など全体減光の判定用 */
export function hasFocus(s: FocusSlice): boolean {
  return activeLineId(s) !== null || s.focusedFloorId !== null
}

// preview_eval / 開発コンソールからエフェクトを直接トリガーできるように公開
if (import.meta.env.DEV) {
  ;(window as unknown as Record<string, unknown>).__explorerStore = useExplorerStore
}
