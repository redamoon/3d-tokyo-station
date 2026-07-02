import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { easing } from 'maath'
import type { MeshStandardMaterial } from 'three'
import type { PlatformData } from '../types'
import { activeLineId, useExplorerStore, useStation } from '../store'

export function Platform({ platform }: { platform: PlatformData }) {
  const matRef = useRef<MeshStandardMaterial>(null!)
  const station = useStation()
  const line = station.lines.find((l) => l.id === platform.lineId)
  const color = line?.color ?? '#ffffff'

  useFrame((_, dt) => {
    const s = useExplorerStore.getState()
    const active = activeLineId(s)
    const isActive = active === platform.lineId
    const floorId = line?.floorId
    const onFocusedFloor =
      active === null && s.focusedFloorId !== null && floorId === s.focusedFloorId
    const dimmed =
      (active !== null && !isActive) ||
      (active === null && s.focusedFloorId !== null && !onFocusedFloor)
    easing.damp(
      matRef.current,
      'emissiveIntensity',
      isActive ? 0.9 : onFocusedFloor ? 0.35 : dimmed ? 0.02 : 0.15,
      0.2,
      dt,
    )
    easing.damp(matRef.current, 'opacity', dimmed ? 0.1 : 0.75, 0.22, dt)
  })

  return (
    <mesh position={platform.position} rotation={[0, platform.rotationY ?? 0, 0]}>
      <boxGeometry args={platform.size} />
      <meshStandardMaterial
        ref={matRef}
        color={color}
        emissive={color}
        emissiveIntensity={0.15}
        transparent
        opacity={0.75}
        toneMapped={false}
      />
    </mesh>
  )
}
