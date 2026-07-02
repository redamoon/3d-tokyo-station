import { useEffect, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import { easing } from 'maath'
import { MeshStandardMaterial } from 'three'
import type { RoadData } from '../types'
import { hasFocus, useExplorerStore, useStation } from '../store'

const ROAD_OPACITY = 0.5
const ROAD_EMISSIVE = 0.25
const DIM_ROAD_OPACITY = 0.08
const DIM_ROAD_EMISSIVE = 0.03

const CENTERLINE_OPACITY = 0.4
const CENTERLINE_EMISSIVE = 0.5
const DIM_CENTERLINE_OPACITY = 0.05
const DIM_CENTERLINE_EMISSIVE = 0.06

function roadLength(road: RoadData): number {
  return road.to - road.from
}

function roadCenter(road: RoadData): number {
  return (road.from + road.to) / 2
}

function Road({
  road,
  roadMaterial,
  centerlineMaterial,
  dimmed,
}: {
  road: RoadData
  roadMaterial: MeshStandardMaterial
  centerlineMaterial: MeshStandardMaterial
  dimmed: boolean
}) {
  const length = roadLength(road)
  const center = roadCenter(road)

  const position: [number, number, number] =
    road.axis === 'ew' ? [center, -0.18, road.at] : [road.at, -0.18, center]
  const centerlinePosition: [number, number, number] =
    road.axis === 'ew' ? [center, -0.15, road.at] : [road.at, -0.15, center]

  const bodyArgs: [number, number, number] =
    road.axis === 'ew' ? [length, 0.04, road.width] : [road.width, 0.04, length]
  const centerlineArgs: [number, number, number] =
    road.axis === 'ew' ? [length, 0.01, 0.06] : [0.06, 0.01, length]

  const labelPosition: [number, number, number] =
    road.axis === 'ew' ? [17, 0.1, road.at] : [road.at, 0.1, 17]

  return (
    <>
      <mesh position={position} material={roadMaterial}>
        <boxGeometry args={bodyArgs} />
      </mesh>
      <mesh position={centerlinePosition} material={centerlineMaterial}>
        <boxGeometry args={centerlineArgs} />
      </mesh>
      {road.name && (
        <Html position={labelPosition} distanceFactor={30} style={{ pointerEvents: 'none' }}>
          <div className={`map-road-label${dimmed ? ' dimmed' : ''}`}>{road.name}</div>
        </Html>
      )}
    </>
  )
}

export function CityMap() {
  const roadMaterial = useMemo(
    () =>
      new MeshStandardMaterial({
        color: '#1c2942',
        emissive: '#2a3d66',
        emissiveIntensity: ROAD_EMISSIVE,
        transparent: true,
        opacity: ROAD_OPACITY,
      }),
    [],
  )

  const centerlineMaterial = useMemo(
    () =>
      new MeshStandardMaterial({
        color: '#1c2942',
        emissive: '#4a6396',
        emissiveIntensity: CENTERLINE_EMISSIVE,
        transparent: true,
        opacity: CENTERLINE_OPACITY,
      }),
    [],
  )

  useEffect(() => {
    return () => {
      roadMaterial.dispose()
      centerlineMaterial.dispose()
    }
  }, [roadMaterial, centerlineMaterial])

  const dimmed = useExplorerStore(hasFocus)
  const station = useStation()

  useFrame((_, dt) => {
    easing.damp(roadMaterial, 'opacity', dimmed ? DIM_ROAD_OPACITY : ROAD_OPACITY, 0.25, dt)
    easing.damp(
      roadMaterial,
      'emissiveIntensity',
      dimmed ? DIM_ROAD_EMISSIVE : ROAD_EMISSIVE,
      0.25,
      dt,
    )
    easing.damp(
      centerlineMaterial,
      'opacity',
      dimmed ? DIM_CENTERLINE_OPACITY : CENTERLINE_OPACITY,
      0.25,
      dt,
    )
    easing.damp(
      centerlineMaterial,
      'emissiveIntensity',
      dimmed ? DIM_CENTERLINE_EMISSIVE : CENTERLINE_EMISSIVE,
      0.25,
      dt,
    )
  })

  return (
    <group>
      {station.roads.map((road) => (
        <Road
          key={road.id}
          road={road}
          roadMaterial={roadMaterial}
          centerlineMaterial={centerlineMaterial}
          dimmed={dimmed}
        />
      ))}

      {station.districts.map((district) => (
        <Html
          key={district.id}
          position={[district.position[0], 0.4, district.position[1]]}
          distanceFactor={30}
          style={{ pointerEvents: 'none' }}
        >
          <div className={`district-label${dimmed ? ' dimmed' : ''}`}>{district.name}</div>
        </Html>
      ))}

      <group position={[-18, 0, -17]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <coneGeometry args={[0.35, 1, 4]} />
          <meshStandardMaterial
            color="#101828"
            emissive="#6ea8ff"
            emissiveIntensity={1.5}
            toneMapped={false}
          />
        </mesh>
        <Html position={[0, 0.6, 0]} distanceFactor={30} style={{ pointerEvents: 'none' }}>
          <div className={`compass-label${dimmed ? ' dimmed' : ''}`}>N</div>
        </Html>
      </group>
    </group>
  )
}
