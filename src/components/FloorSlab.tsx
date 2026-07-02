import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import { easing } from 'maath'
import {
  BoxGeometry,
  EdgesGeometry,
  type Group,
  type LineBasicMaterial,
  type MeshPhysicalMaterial,
} from 'three'
import type { Floor } from '../types'
import { effectiveFloorId, useExplorerStore } from '../store'

const SLAB_OPACITY = 0.13
const EDGE_OPACITY = 0.55

export function FloorSlab({ floor }: { floor: Floor }) {
  const groupRef = useRef<Group>(null!)
  const slabMatRef = useRef<MeshPhysicalMaterial>(null!)
  const edgeMatRef = useRef<LineBasicMaterial>(null!)

  const edgesGeometry = useMemo(() => {
    const box = new BoxGeometry(floor.size[0], 0.22, floor.size[1])
    const edges = new EdgesGeometry(box)
    box.dispose()
    return edges
  }, [floor])

  // アクティブ路線の階層 or フォーカス階層と不一致のとき、沈み込んで暗くなる
  const dimmed = useExplorerStore((s) => {
    const eff = effectiveFloorId(s)
    return eff !== null && eff !== floor.id
  })

  useFrame((_, dt) => {
    easing.damp(groupRef.current.position, 'y', floor.y - (dimmed ? 0.9 : 0), 0.25, dt)
    easing.damp(slabMatRef.current, 'opacity', dimmed ? 0.03 : SLAB_OPACITY, 0.25, dt)
    easing.damp(edgeMatRef.current, 'opacity', dimmed ? 0.08 : EDGE_OPACITY, 0.25, dt)
  })

  return (
    <group ref={groupRef} position={[floor.position[0], floor.y, floor.position[1]]}>
      <mesh>
        <boxGeometry args={[floor.size[0], 0.22, floor.size[1]]} />
        <meshPhysicalMaterial
          ref={slabMatRef}
          color="#8fb8ff"
          roughness={0.15}
          metalness={0.1}
          transparent
          opacity={SLAB_OPACITY}
          depthWrite={false}
        />
      </mesh>
      <lineSegments geometry={edgesGeometry}>
        <lineBasicMaterial
          ref={edgeMatRef}
          color="#5f7fb8"
          transparent
          opacity={EDGE_OPACITY}
        />
      </lineSegments>
      <Html
        position={[-floor.size[0] / 2 - 1.2, 0.4, 0]}
        distanceFactor={28}
        style={{ pointerEvents: 'none' }}
      >
        <div className={`floor-label${dimmed ? ' dimmed' : ''}`}>
          <span className="floor-short">{floor.short}</span>
          <span className="floor-name">{floor.label.replace(/^\S+\s/, '')}</span>
        </div>
      </Html>
    </group>
  )
}
