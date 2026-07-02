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
import { effectiveFloorId, hasFocus, useExplorerStore, useStation } from '../store'
import type {
  CorridorData,
  EscalatorData,
  Floor,
  GateData,
  PillarRow,
  PlazaData,
} from '../types'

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

function useCorridorMaterialsByFloor(floors: Floor[]) {
  const materials = useMemo(() => {
    const map = new Map<string, { slab: MeshPhysicalMaterial; edge: LineBasicMaterial }>()
    for (const floor of floors) {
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
  }, [floors])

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
  floorById,
}: CorridorData & {
  slabMaterial: MeshPhysicalMaterial
  edgeMaterial: LineBasicMaterial
  floorById: Map<string, Floor>
}) {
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

function Corridors({
  corridors,
  floors,
  floorById,
}: {
  corridors: CorridorData[]
  floors: Floor[]
  floorById: Map<string, Floor>
}) {
  const materialsByFloor = useCorridorMaterialsByFloor(floors)
  return (
    <group>
      {corridors.map((corridor) => {
        const mats = materialsByFloor.get(corridor.floorId)!
        return (
          <Corridor
            key={corridor.id}
            {...corridor}
            slabMaterial={mats.slab}
            edgeMaterial={mats.edge}
            floorById={floorById}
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
  floorById,
}: GateData & { floorById: Map<string, Floor> }) {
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

function Gates({ gates, floorById }: { gates: GateData[]; floorById: Map<string, Floor> }) {
  return (
    <group>
      {gates.map((gate) => (
        <Gate key={gate.id} {...gate} floorById={floorById} />
      ))}
    </group>
  )
}

// ---- 駅前広場 ----
// 階層ごとの減光が必要なため、floorId ごとにマテリアルを共有する（corridors と同様）

function usePlazaMaterialsByFloor(floors: Floor[]) {
  const materials = useMemo(() => {
    const map = new Map<string, { slab: MeshPhysicalMaterial; edge: LineBasicMaterial }>()
    for (const floor of floors) {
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
  }, [floors])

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
  floorById,
}: PlazaData & {
  slabMaterial: MeshPhysicalMaterial
  edgeMaterial: LineBasicMaterial
  floorById: Map<string, Floor>
}) {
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

function Plazas({
  plazas,
  floors,
  floorById,
}: {
  plazas: PlazaData[]
  floors: Floor[]
  floorById: Map<string, Floor>
}) {
  const materialsByFloor = usePlazaMaterialsByFloor(floors)
  return (
    <group>
      {plazas.map((plaza) => {
        const mats = materialsByFloor.get(plaza.floorId)!
        return (
          <Plaza
            key={plaza.id}
            {...plaza}
            slabMaterial={mats.slab}
            edgeMaterial={mats.edge}
            floorById={floorById}
          />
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

function Pillars({
  pillarRows,
  floorById,
}: {
  pillarRows: PillarRow[]
  floorById: Map<string, Floor>
}) {
  const instances = useMemo<PillarInstance[]>(() => {
    const list: PillarInstance[] = []
    for (const row of pillarRows) {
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
  }, [pillarRows, floorById])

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

function Escalators({ escalators }: { escalators: EscalatorData[] }) {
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
      escalators.map(({ id, from, to }) => {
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
    [escalators],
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
  const station = useStation()
  const floorById = useMemo(
    () => new Map<string, Floor>(station.floors.map((f) => [f.id, f])),
    [station.floors],
  )

  return (
    <group>
      <Corridors corridors={station.corridors} floors={station.floors} floorById={floorById} />
      <Gates gates={station.gates} floorById={floorById} />
      <Plazas plazas={station.plazas} floors={station.floors} floorById={floorById} />
      <Pillars pillarRows={station.pillarRows} floorById={floorById} />
      <Escalators escalators={station.escalators} />
    </group>
  )
}
