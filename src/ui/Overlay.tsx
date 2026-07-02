import { FLOORS, LINES } from '../data/shinjuku'
import { activeLineId, useExplorerStore } from '../store'
import type { RailLineData } from '../types'

const OPERATOR_GROUPS: { operator: RailLineData['operator']; label: string }[] = [
  { operator: 'jr', label: 'JR東日本' },
  { operator: 'private', label: '私鉄' },
  { operator: 'metro', label: '東京メトロ' },
  { operator: 'toei', label: '都営地下鉄' },
]

export function Overlay() {
  const hoveredLineId = useExplorerStore((s) => s.hoveredLineId)
  const selectedLineId = useExplorerStore((s) => s.selectedLineId)
  const focusedFloorId = useExplorerStore((s) => s.focusedFloorId)
  const setHovered = useExplorerStore((s) => s.setHovered)
  const toggleSelected = useExplorerStore((s) => s.toggleSelected)
  const toggleFocusedFloor = useExplorerStore((s) => s.toggleFocusedFloor)

  const activeId = activeLineId({ hoveredLineId, selectedLineId })
  const activeLine = LINES.find((l) => l.id === activeId) ?? null
  const activeFloor = activeLine
    ? FLOORS.find((f) => f.id === activeLine.floorId) ?? null
    : null
  const focusedFloor = FLOORS.find((f) => f.id === focusedFloorId) ?? null
  // 階層インジケータのハイライト: アクティブ路線の階層 > フォーカス階層
  const railFloorId = activeFloor?.id ?? focusedFloorId

  return (
    <div className="overlay">
      <div className="panel title-panel">
        <h1>シン・新宿駅</h1>
        <div className="sub">3D DUNGEON EXPLORER — SHINJUKU STATION</div>
      </div>

      <div className="panel legend">
        <div className="legend-heading">路線 LINES</div>
        {OPERATOR_GROUPS.map((group) => {
          const groupLines = LINES.filter((line) => line.operator === group.operator)
          if (groupLines.length === 0) return null
          return (
            <div key={group.operator}>
              <div className="legend-sub">{group.label}</div>
              {groupLines.map((line) => {
                const isActive = activeId === line.id
                const isDimmed = activeId !== null && !isActive
                return (
                  <button
                    key={line.id}
                    type="button"
                    className={`legend-item${isActive ? ' active' : ''}${isDimmed ? ' dimmed' : ''}`}
                    onPointerEnter={() => setHovered(line.id)}
                    onPointerLeave={() => setHovered(null)}
                    onClick={() => toggleSelected(line.id)}
                  >
                    <span
                      className="chip"
                      style={{
                        background: line.color,
                        boxShadow: isActive ? `0 0 10px 1px ${line.color}` : 'none',
                      }}
                    />
                    <span>{line.name}</span>
                    {selectedLineId === line.id && <span className="pin">固定中</span>}
                  </button>
                )
              })}
            </div>
          )
        })}
      </div>

      <div className="floors-rail">
        {FLOORS.map((floor) => (
          <button
            key={floor.id}
            type="button"
            className={`floor-step${railFloorId === floor.id ? ' active' : ''}${focusedFloorId === floor.id ? ' focused' : ''}`}
            onClick={() => toggleFocusedFloor(floor.id)}
          >
            {floor.short}
          </button>
        ))}
      </div>

      <div className="panel info-panel">
        {activeLine && activeFloor ? (
          <>
            <div className="info-line" style={{ color: activeLine.color }}>
              {activeLine.name}
            </div>
            <div className="info-en">{activeLine.nameEn}</div>
            <div className="info-floor">{activeFloor.label}</div>
            {activeLine.directions && (
              <div className="info-directions">
                {activeLine.directions[0]} ⇄ {activeLine.directions[1]}
              </div>
            )}
            {activeLine.note && <div className="info-note">{activeLine.note}</div>}
          </>
        ) : focusedFloor ? (
          <>
            <div className="info-line">{focusedFloor.label}</div>
            <div className="info-en">FLOOR {focusedFloor.short}</div>
            <div className="info-floor">
              {LINES.filter((l) => l.floorId === focusedFloor.id).map((l) => (
                <span key={l.id} className="info-floor-line" style={{ color: l.color }}>
                  {l.name}
                </span>
              ))}
            </div>
            <div className="info-note">もう一度クリック、または背景クリックで解除</div>
          </>
        ) : (
          <div className="info-hint">
            路線にカーソルを合わせると
            <br />
            その軌道だけが発光します
          </div>
        )}
      </div>

      <div className="help">
        <span>ドラッグ: 回転</span>
        <span>スクロール: ズーム</span>
        <span>右ドラッグ: 移動</span>
        <span>クリック: 路線を固定</span>
      </div>
    </div>
  )
}
