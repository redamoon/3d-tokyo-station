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
import { hasFocus, useExplorerStore } from '../store'

const HALL_OPACITY = 0.05
const HALL_DIM_OPACITY = 0.015

const DECK_OPACITY = 0.1
const DECK_DIM_OPACITY = 0.03

const PILLAR_OPACITY = 0.25
const PILLAR_DIM_OPACITY = 0.08

const EDGE_OPACITY = 0.4
const EDGE_DIM_OPACITY = 0.1

const PILLAR_POSITIONS: [number, number][] = [
  [0.5, 7],
  [4.5, 7],
]

export function Station() {
  const hallMatRef = useRef<MeshPhysicalMaterial>(null!)
  const hallEdgeMatRef = useRef<LineBasicMaterial>(null!)
  const deckMatRef = useRef<MeshPhysicalMaterial>(null!)
  const deckEdgeMatRef = useRef<LineBasicMaterial>(null!)

  const dimmed = useExplorerStore(hasFocus)

  const hallGeometry = useMemo(() => new BoxGeometry(7.5, 2.2, 12), [])
  const hallEdgesGeometry = useMemo(() => new EdgesGeometry(hallGeometry), [hallGeometry])

  const deckGeometry = useMemo(() => new BoxGeometry(6.5, 0.15, 4), [])
  const deckEdgesGeometry = useMemo(() => new EdgesGeometry(deckGeometry), [deckGeometry])

  const pillarGeometry = useMemo(() => new BoxGeometry(0.3, 2.3, 0.3), [])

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
      hallGeometry.dispose()
      hallEdgesGeometry.dispose()
      deckGeometry.dispose()
      deckEdgesGeometry.dispose()
      pillarGeometry.dispose()
      pillarMaterial.dispose()
    }
  }, [hallGeometry, hallEdgesGeometry, deckGeometry, deckEdgesGeometry, pillarGeometry, pillarMaterial])

  useFrame((_, dt) => {
    easing.damp(hallMatRef.current, 'opacity', dimmed ? HALL_DIM_OPACITY : HALL_OPACITY, 0.25, dt)
    easing.damp(
      hallEdgeMatRef.current,
      'opacity',
      dimmed ? EDGE_DIM_OPACITY : EDGE_OPACITY,
      0.25,
      dt,
    )
    easing.damp(deckMatRef.current, 'opacity', dimmed ? DECK_DIM_OPACITY : DECK_OPACITY, 0.25, dt)
    easing.damp(
      deckEdgeMatRef.current,
      'opacity',
      dimmed ? EDGE_DIM_OPACITY : EDGE_OPACITY,
      0.25,
      dt,
    )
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
      {/* 駅舎ホール（JR・小田急ホームを覆う大屋根） */}
      <mesh geometry={hallGeometry} position={[0.8, 1.1, -1]}>
        <meshPhysicalMaterial
          ref={hallMatRef}
          color="#9fc4ff"
          transparent
          opacity={HALL_OPACITY}
          roughness={0.1}
          depthWrite={false}
        />
      </mesh>
      <lineSegments geometry={hallEdgesGeometry} position={[0.8, 1.1, -1]}>
        <lineBasicMaterial
          ref={hallEdgeMatRef}
          color="#5f7fb8"
          transparent
          opacity={EDGE_OPACITY}
        />
      </lineSegments>

      {/* 南口人工地盤デッキ（バスタ新宿を支える床） */}
      <mesh geometry={deckGeometry} position={[2.2, 2.3, 7]}>
        <meshPhysicalMaterial
          ref={deckMatRef}
          color="#9fc4ff"
          transparent
          opacity={DECK_OPACITY}
          roughness={0.1}
          depthWrite={false}
        />
      </mesh>
      <lineSegments geometry={deckEdgesGeometry} position={[2.2, 2.3, 7]}>
        <lineBasicMaterial
          ref={deckEdgeMatRef}
          color="#5f7fb8"
          transparent
          opacity={EDGE_OPACITY}
        />
      </lineSegments>

      {/* デッキ支柱 */}
      {PILLAR_POSITIONS.map(([x, z]) => (
        <mesh
          key={`${x}-${z}`}
          geometry={pillarGeometry}
          material={pillarMaterial}
          position={[x, 1.15, z]}
        />
      ))}

      {/* 駅名ラベル */}
      <Html position={[0.8, 3.0, -1]} distanceFactor={30} style={{ pointerEvents: 'none' }}>
        <div className={`station-label${dimmed ? ' dimmed' : ''}`}>新宿駅</div>
      </Html>
    </>
  )
}
