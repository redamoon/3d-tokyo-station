import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import { easing } from 'maath'
import {
  BoxGeometry,
  EdgesGeometry,
  MeshPhysicalMaterial,
  type LineBasicMaterial,
} from 'three'
import type { StationStructureVolume } from '../types'
import { hasFocus, useExplorerStore, useStation } from '../store'

const DIM_FACTOR = 0.3

const PILLAR_OPACITY = 0.25
const PILLAR_DIM_OPACITY = PILLAR_OPACITY * DIM_FACTOR

function StructureVolume({ structure, dimmed }: { structure: StationStructureVolume; dimmed: boolean }) {
  const matRef = useRef<MeshPhysicalMaterial>(null!)
  const edgeMatRef = useRef<LineBasicMaterial>(null!)

  const geometry = useMemo(() => new BoxGeometry(...structure.size), [structure.size])
  const edgesGeometry = useMemo(() => new EdgesGeometry(geometry), [geometry])

  useEffect(() => {
    return () => {
      geometry.dispose()
      edgesGeometry.dispose()
    }
  }, [geometry, edgesGeometry])

  useFrame((_, dt) => {
    easing.damp(
      matRef.current,
      'opacity',
      dimmed ? structure.opacity * DIM_FACTOR : structure.opacity,
      0.25,
      dt,
    )
    easing.damp(
      edgeMatRef.current,
      'opacity',
      dimmed ? structure.edgeOpacity * DIM_FACTOR : structure.edgeOpacity,
      0.25,
      dt,
    )
  })

  return (
    <>
      <mesh geometry={geometry} position={structure.position}>
        <meshPhysicalMaterial
          ref={matRef}
          color="#9fc4ff"
          transparent
          opacity={structure.opacity}
          roughness={0.1}
          depthWrite={false}
        />
      </mesh>
      <lineSegments geometry={edgesGeometry} position={structure.position}>
        <lineBasicMaterial
          ref={edgeMatRef}
          color="#5f7fb8"
          transparent
          opacity={structure.edgeOpacity}
        />
      </lineSegments>
    </>
  )
}

export function Station() {
  const station = useStation()
  const dimmed = useExplorerStore(hasFocus)

  const pillarGeometry = useMemo(() => new BoxGeometry(0.3, 1, 0.3), [])
  const pillarMaterial = useMemo(
    () =>
      new MeshPhysicalMaterial({
        color: '#9fc4ff',
        transparent: true,
        opacity: PILLAR_OPACITY,
        roughness: 0.1,
        depthWrite: false,
      }),
    [],
  )

  useEffect(() => {
    return () => {
      pillarGeometry.dispose()
      pillarMaterial.dispose()
    }
  }, [pillarGeometry, pillarMaterial])

  useFrame((_, dt) => {
    easing.damp(
      pillarMaterial,
      'opacity',
      dimmed ? PILLAR_DIM_OPACITY : PILLAR_OPACITY,
      0.25,
      dt,
    )
  })

  return (
    <>
      {station.structures.map((structure) => (
        <StructureVolume key={structure.id} structure={structure} dimmed={dimmed} />
      ))}

      {station.structurePillars.map((pillar, i) => {
        const baseY = pillar.baseY ?? 0
        const centerY = baseY + pillar.height / 2
        return (
          <mesh
            key={i}
            geometry={pillarGeometry}
            material={pillarMaterial}
            position={[pillar.x, centerY, pillar.z]}
            scale={[1, pillar.height, 1]}
          />
        )
      })}

      {/* 駅名ラベル */}
      <Html
        position={station.stationLabel.position}
        distanceFactor={30}
        style={{ pointerEvents: 'none' }}
      >
        <div className={`station-label${dimmed ? ' dimmed' : ''}`}>{station.stationLabel.text}</div>
      </Html>
    </>
  )
}
