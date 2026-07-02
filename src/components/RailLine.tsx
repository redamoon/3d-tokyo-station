import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { easing } from 'maath'
import {
  CatmullRomCurve3,
  InstancedMesh,
  MeshStandardMaterial,
  Object3D,
  Vector3,
} from 'three'
import type { RailLineData } from '../types'
import { activeLineId, useExplorerStore } from '../store'

const RAIL_OFFSET = 0.22
const RAIL_SAMPLES = 100
const SLEEPER_SPACING = 0.55
const SLEEPER_Y_DROP = 0.06

const dummy = new Object3D()

export function RailLine({ line }: { line: RailLineData }) {
  const curve = useMemo(
    () => new CatmullRomCurve3(line.points.map((p) => new Vector3(...p))),
    [line],
  )

  const { leftCurve, rightCurve } = useMemo(() => {
    const leftPoints: Vector3[] = []
    const rightPoints: Vector3[] = []
    for (let i = 0; i <= RAIL_SAMPLES; i++) {
      const t = i / RAIL_SAMPLES
      const point = curve.getPointAt(t)
      const tangent = curve.getTangentAt(t)
      const normal = tangent.clone().cross(new Vector3(0, 1, 0)).normalize()
      leftPoints.push(point.clone().addScaledVector(normal, RAIL_OFFSET))
      rightPoints.push(point.clone().addScaledVector(normal, -RAIL_OFFSET))
    }
    return {
      leftCurve: new CatmullRomCurve3(leftPoints),
      rightCurve: new CatmullRomCurve3(rightPoints),
    }
  }, [curve])

  const railMat = useMemo(
    () =>
      new MeshStandardMaterial({
        color: line.color,
        emissive: line.color,
        transparent: true,
        toneMapped: false,
      }),
    [line.color],
  )
  useEffect(() => () => railMat.dispose(), [railMat])

  const sleeperMat = useMemo(
    () =>
      new MeshStandardMaterial({
        color: '#26304a',
        emissive: line.color,
        emissiveIntensity: 0.08,
        transparent: true,
      }),
    [line.color],
  )
  useEffect(() => () => sleeperMat.dispose(), [sleeperMat])

  const sleeperCount = useMemo(
    () => Math.ceil(curve.getLength() / SLEEPER_SPACING),
    [curve],
  )

  const sleeperRef = useRef<InstancedMesh>(null!)

  useLayoutEffect(() => {
    const mesh = sleeperRef.current
    if (!mesh) return
    for (let i = 0; i < sleeperCount; i++) {
      const t = sleeperCount > 1 ? i / (sleeperCount - 1) : 0
      const point = curve.getPointAt(t)
      const tangent = curve.getTangentAt(t)
      const rotationY = Math.atan2(tangent.x, tangent.z)
      dummy.position.set(point.x, point.y - SLEEPER_Y_DROP, point.z)
      dummy.rotation.set(0, rotationY, 0)
      dummy.scale.set(1, 1, 1)
      dummy.updateMatrix()
      mesh.setMatrixAt(i, dummy.matrix)
    }
    mesh.instanceMatrix.needsUpdate = true
  }, [curve, sleeperCount])

  const setHovered = useExplorerStore((s) => s.setHovered)
  const toggleSelected = useExplorerStore((s) => s.toggleSelected)

  useFrame((_, dt) => {
    const s = useExplorerStore.getState()
    const active = activeLineId(s)
    const isActive = active === line.id
    // 路線ホバー/固定が最優先。なければ階層フォーカスに属する路線を軽く強調
    const onFocusedFloor =
      active === null && s.focusedFloorId !== null && line.floorId === s.focusedFloorId
    const dimmed =
      (active !== null && !isActive) ||
      (active === null && s.focusedFloorId !== null && !onFocusedFloor)

    easing.damp(
      railMat,
      'emissiveIntensity',
      isActive ? 4.0 : onFocusedFloor ? 1.6 : dimmed ? 0.1 : 0.8,
      0.18,
      dt,
    )
    easing.damp(railMat, 'opacity', dimmed ? 0.12 : 1, 0.22, dt)

    easing.damp(
      sleeperMat,
      'emissiveIntensity',
      isActive ? 0.5 : onFocusedFloor ? 0.2 : dimmed ? 0.02 : 0.08,
      0.18,
      dt,
    )
    easing.damp(sleeperMat, 'opacity', dimmed ? 0.08 : 0.85, 0.22, dt)
  })

  return (
    <group>
      <mesh material={railMat}>
        <tubeGeometry args={[leftCurve, 160, 0.06, 8, false]} />
      </mesh>
      <mesh material={railMat}>
        <tubeGeometry args={[rightCurve, 160, 0.06, 8, false]} />
      </mesh>
      <instancedMesh
        ref={sleeperRef}
        args={[undefined, undefined, sleeperCount]}
        material={sleeperMat}
      >
        <boxGeometry args={[0.62, 0.05, 0.16]} />
      </instancedMesh>
      {/* 当たり判定用の太い不可視チューブ */}
      <mesh
        visible={false}
        onPointerOver={(e) => {
          e.stopPropagation()
          setHovered(line.id)
          document.body.style.cursor = 'pointer'
        }}
        onPointerOut={() => {
          if (useExplorerStore.getState().hoveredLineId === line.id) {
            setHovered(null)
          }
          document.body.style.cursor = 'auto'
        }}
        onClick={(e) => {
          e.stopPropagation()
          toggleSelected(line.id)
        }}
      >
        <tubeGeometry args={[curve, 64, 0.6, 8, false]} />
      </mesh>
    </group>
  )
}
