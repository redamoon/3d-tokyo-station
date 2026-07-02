import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import { easing } from 'maath'
import {
  BoxGeometry,
  EdgesGeometry,
  type Group,
  InstancedMesh,
  LineBasicMaterial,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  Object3D,
  Quaternion,
  Vector3,
} from 'three'
import {
  CORRIDORS,
  ESCALATORS,
  GATES,
  PILLAR_ROWS,
  PLAZAS,
  type CorridorData,
  type GateData,
  type PlazaData,
} from '../data/interior'
import { FLOORS } from '../data/shinjuku'
import { effectiveFloorId, hasFocus, useExplorerStore } from '../store'
import type { Floor } from '../types'

const floorById = new Map<string, Floor>(FLOORS.map((f) => [f.id, f]))

const dummy = new Object3D()
const UP = new Vector3(0, 1, 0)

/** 対象 floorId が沈静化すべきか（アクティブ路線の階層 or フォーカス階層と不一致） */
function useFloorDimmed(floorId: string): boolean {
  return useExplorerStore((s) => {
    const eff = effectiveFloorId(s)
    return eff !== null && eff !== floorId
  })
}

// ---- 通路 ----
// 階層ごとの減光が必要なため、floorId ごとにマテリアルを共有する

function useCorridorMaterialsByFloor() {
  const materials = useMemo(() => {
    const map = new Map<string, { slab: MeshPhysicalMaterial; edge: LineBasicMaterial }>()
    for (const floor of FLOORS) {
      map.set(floor.id, {
        slab: new MeshPhysicalMaterial({
          color: '#9fd8ff',
          transparent: true,
          opacity: 0.1,
          roughness: 0.2,
          depthWrite: false,
        }),
        edge: new LineBasicMaterial({ color: '#67a8d8', transparent: true, opacity: 0.5 }),
      })
    }
    return map
  }, [])

  useEffect(
    () => () => {
      materials.forEach(({ slab, edge }) => {
        slab.dispose()
        edge.dispose()
      })
    },
    [materials],
  )

  return materials
}

function Corridor({
  name,
  floorId,
  position,
  size,
  slabMaterial,
  edgeMaterial,
}: CorridorData & { slabMaterial: MeshPhysicalMaterial; edgeMaterial: LineBasicMaterial }) {
  const floor = floorById.get(floorId)!

  const edgesGeometry = useMemo(() => {
    const box = new BoxGeometry(size[0], 0.9, size[1])
    const edges = new EdgesGeometry(box)
    box.dispose()
    return edges
  }, [size])
  useEffect(() => () => edgesGeometry.dispose(), [edgesGeometry])

  const dimmed = useFloorDimmed(floorId)

  useFrame((_, dt) => {
    easing.damp(slabMaterial, 'opacity', dimmed ? 0.025 : 0.1, 0.25, dt)
    easing.damp(edgeMaterial, 'opacity', dimmed ? 0.12 : 0.5, 0.25, dt)
  })

  const centerY = floor.y + 0.11 + 0.45

  return (
    <group position={[position[0], centerY, position[1]]}>
      <mesh material={slabMaterial}>
        <boxGeometry args={[size[0], 0.9, size[1]]} />
      </mesh>
      <lineSegments geometry={edgesGeometry} material={edgeMaterial} />
      {name ? (
        <Html position={[0, 0.55, 0]} distanceFactor={28} style={{ pointerEvents: 'none' }}>
          <div className={`interior-label${dimmed ? ' dimmed' : ''}`}>{name}</div>
        </Html>
      ) : null}
    </group>
  )
}

function Corridors() {
  const materialsByFloor = useCorridorMaterialsByFloor()
  return (
    <group>
      {CORRIDORS.map((corridor) => {
        const mats = materialsByFloor.get(corridor.floorId)!
        return (
          <Corridor
            key={corridor.id}
            {...corridor}
            slabMaterial={mats.slab}
            edgeMaterial={mats.edge}
          />
        )
      })}
    </group>
  )
}

// ---- 改札 ----
// 発光色が改札（事業者）ごとに異なるため、改札ごとにマテリアルを生成する

const GATE_SPACING = 0.4

function useGateMaterial(color: string) {
  const material = useMemo(
    () =>
      new MeshStandardMaterial({
        color: '#22304f',
        emissive: color,
        emissiveIntensity: 0.9,
        toneMapped: false,
        transparent: true,
      }),
    [color],
  )

  useEffect(() => () => material.dispose(), [material])

  return material
}

function Gate({
  name,
  floorId,
  position,
  count,
  rotationY = 0,
  color,
}: GateData) {
  const material = useGateMaterial(color)
  const floor = floorById.get(floorId)!
  const groupRef = useRef<Group>(null!)

  const dimmed = useFloorDimmed(floorId)

  useFrame((_, dt) => {
    easing.damp(material, 'opacity', dimmed ? 0.25 : 1, 0.25, dt)
    easing.damp(material, 'emissiveIntensity', dimmed ? 0.2 : 0.9, 0.25, dt)
  })

  const baseY = floor.y + 0.11
  const totalWidth = (count - 1) * GATE_SPACING
  const offsets = useMemo(
    () => Array.from({ length: count }, (_, i) => i * GATE_SPACING - totalWidth / 2),
    [count, totalWidth],
  )

  return (
    <group ref={groupRef} position={[position[0], 0, position[1]]} rotation={[0, rotationY, 0]}>
      {offsets.map((offset, i) => (
        <mesh key={i} position={[offset, baseY + 0.25, 0]} material={material}>
          <boxGeometry args={[0.14, 0.5, 0.4]} />
        </mesh>
      ))}
      <Html position={[0, baseY + 1.0, 0]} distanceFactor={28} style={{ pointerEvents: 'none' }}>
        <div className={`gate-label${dimmed ? ' dimmed' : ''}`}>{name}</div>
      </Html>
    </group>
  )
}

function Gates() {
  return (
    <group>
      {GATES.map((gate) => (
        <Gate key={gate.id} {...gate} />
      ))}
    </group>
  )
}

// ---- 駅前広場 ----
// 階層ごとの減光が必要なため、floorId ごとにマテリアルを共有する（corridors と同様）

function usePlazaMaterialsByFloor() {
  const materials = useMemo(() => {
    const map = new Map<string, { slab: MeshPhysicalMaterial; edge: LineBasicMaterial }>()
    for (const floor of FLOORS) {
      map.set(floor.id, {
        slab: new MeshPhysicalMaterial({
          color: '#ffd9a0',
          emissive: '#ffd9a0',
          emissiveIntensity: 0.18,
          transparent: true,
          opacity: 0.13,
          depthWrite: false,
        }),
        edge: new LineBasicMaterial({ color: '#d8b078', transparent: true, opacity: 0.3 }),
      })
    }
    return map
  }, [])

  useEffect(
    () => () => {
      materials.forEach(({ slab, edge }) => {
        slab.dispose()
        edge.dispose()
      })
    },
    [materials],
  )

  return materials
}

function Plaza({
  name,
  floorId,
  position,
  size,
  slabMaterial,
  edgeMaterial,
}: PlazaData & { slabMaterial: MeshPhysicalMaterial; edgeMaterial: LineBasicMaterial }) {
  const floor = floorById.get(floorId)!

  const edgesGeometry = useMemo(() => {
    const box = new BoxGeometry(size[0], 0.06, size[1])
    const edges = new EdgesGeometry(box)
    box.dispose()
    return edges
  }, [size])
  useEffect(() => () => edgesGeometry.dispose(), [edgesGeometry])

  const dimmed = useFloorDimmed(floorId)

  useFrame((_, dt) => {
    easing.damp(slabMaterial, 'opacity', dimmed ? 0.13 / 4 : 0.13, 0.25, dt)
    easing.damp(edgeMaterial, 'opacity', dimmed ? 0.3 / 4 : 0.3, 0.25, dt)
  })

  const centerY = floor.y + 0.16

  return (
    <group position={[position[0], centerY, position[1]]}>
      <mesh material={slabMaterial}>
        <boxGeometry args={[size[0], 0.06, size[1]]} />
      </mesh>
      <lineSegments geometry={edgesGeometry} material={edgeMaterial} />
      <Html position={[0, 0.5, 0]} distanceFactor={28} style={{ pointerEvents: 'none' }}>
        <div className={`plaza-label${dimmed ? ' dimmed' : ''}`}>{name}</div>
      </Html>
    </group>
  )
}

function Plazas() {
  const materialsByFloor = usePlazaMaterialsByFloor()
  return (
    <group>
      {PLAZAS.map((plaza) => {
        const mats = materialsByFloor.get(plaza.floorId)!
        return (
          <Plaza key={plaza.id} {...plaza} slabMaterial={mats.slab} edgeMaterial={mats.edge} />
        )
      })}
    </group>
  )
}

// ---- 柱（InstancedMesh 一括） ----

interface PillarInstance {
  x: number
  z: number
  centerY: number
  height: number
}

function Pillars() {
  const instances = useMemo<PillarInstance[]>(() => {
    const list: PillarInstance[] = []
    for (const row of PILLAR_ROWS) {
      const floor = floorById.get(row.floorId)!
      const bottomY = floor.y + 0.11
      const topY = row.topY - 0.11
      const height = topY - bottomY
      const centerY = (bottomY + topY) / 2
      for (const [x, z] of row.positions) {
        list.push({ x, z, centerY, height })
      }
    }
    return list
  }, [])

  const material = useMemo(
    () =>
      new MeshStandardMaterial({
        color: '#2c3d63',
        emissive: '#3a5488',
        emissiveIntensity: 0.15,
        transparent: true,
        opacity: 0.55,
      }),
    [],
  )
  useEffect(() => () => material.dispose(), [material])

  const meshRef = useRef<InstancedMesh>(null!)

  useLayoutEffect(() => {
    const mesh = meshRef.current
    if (!mesh) return
    instances.forEach((inst, i) => {
      dummy.position.set(inst.x, inst.centerY, inst.z)
      dummy.rotation.set(0, 0, 0)
      dummy.scale.set(1, inst.height, 1)
      dummy.updateMatrix()
      mesh.setMatrixAt(i, dummy.matrix)
    })
    mesh.instanceMatrix.needsUpdate = true
  }, [instances])

  useFrame((_, dt) => {
    const focused = hasFocus(useExplorerStore.getState())
    easing.damp(material, 'opacity', focused ? 0.275 : 0.55, 0.25, dt)
  })

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, instances.length]} material={material}>
      <cylinderGeometry args={[0.09, 0.11, 1, 8]} />
    </instancedMesh>
  )
}

// ---- エスカレーター ----

interface EscalatorItem {
  id: string
  mid: [number, number, number]
  length: number
  quaternion: [number, number, number, number]
}

function Escalators() {
  const material = useMemo(
    () =>
      new MeshStandardMaterial({
        color: '#67a8d8',
        emissive: '#67a8d8',
        emissiveIntensity: 0.4,
        transparent: true,
        opacity: 0.35,
        toneMapped: false,
      }),
    [],
  )
  useEffect(() => () => material.dispose(), [material])

  useFrame((_, dt) => {
    const focused = hasFocus(useExplorerStore.getState())
    easing.damp(material, 'opacity', focused ? 0.175 : 0.35, 0.25, dt)
  })

  const items = useMemo<EscalatorItem[]>(
    () =>
      ESCALATORS.map(({ id, from, to }) => {
        const start = new Vector3(...from)
        const end = new Vector3(...to)
        const mid = start.clone().lerp(end, 0.5)
        const length = start.distanceTo(end)
        const direction = end.clone().sub(start).normalize()
        const quaternion = new Quaternion().setFromUnitVectors(UP, direction)
        return {
          id,
          mid: [mid.x, mid.y, mid.z],
          length,
          quaternion: [quaternion.x, quaternion.y, quaternion.z, quaternion.w],
        }
      }),
    [],
  )

  return (
    <group>
      {items.map(({ id, mid, length, quaternion }) => (
        <mesh key={id} position={mid} quaternion={quaternion} material={material}>
          {/* setFromUnitVectors(UP, direction) はY軸を進行方向に向けるため、長辺はY */}
          <boxGeometry args={[0.7, length, 0.12]} />
        </mesh>
      ))}
    </group>
  )
}

export function Interior() {
  return (
    <group>
      <Corridors />
      <Gates />
      <Plazas />
      <Pillars />
      <Escalators />
    </group>
  )
}
