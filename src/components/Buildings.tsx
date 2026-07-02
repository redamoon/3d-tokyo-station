import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import { easing } from 'maath'
import {
  BoxGeometry,
  CanvasTexture,
  CylinderGeometry,
  EdgesGeometry,
  MeshStandardMaterial,
  RepeatWrapping,
  type Group,
  type LineBasicMaterial,
} from 'three'
import type { BuildingData } from '../types'
import { hasFocus, useExplorerStore, useStation } from '../store'

const BODY_OPACITY = 0.88
const BODY_EMISSIVE = 0.32
const EDGE_OPACITY = 0.35

const DIM_BODY_OPACITY = 0.12
const DIM_BODY_EMISSIVE = 0.04
const DIM_EDGE_OPACITY = 0.06

/** 窓テクスチャをモジュールスコープで1回だけ生成 */
function createWindowTexture(): CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 64
  canvas.height = 128
  const ctx = canvas.getContext('2d')!

  ctx.fillStyle = '#0b1220'
  ctx.fillRect(0, 0, canvas.width, canvas.height)

  const cellW = 6
  const cellH = 8
  const winW = 3
  const winH = 4

  for (let y = 0; y < canvas.height; y += cellH) {
    for (let x = 0; x < canvas.width; x += cellW) {
      const lit = Math.random() < 0.22
      if (lit) {
        ctx.fillStyle = Math.random() < 0.5 ? '#ffd9a0' : '#a8c8ff'
      } else {
        ctx.fillStyle = '#141d30'
      }
      ctx.fillRect(x, y, winW, winH)
    }
  }

  const texture = new CanvasTexture(canvas)
  return texture
}

let sharedWindowTexture: CanvasTexture | null = null
function getWindowTexture(): CanvasTexture {
  if (!sharedWindowTexture) {
    sharedWindowTexture = createWindowTexture()
  }
  return sharedWindowTexture
}

function Building({ building }: { building: BuildingData }) {
  const groupRef = useRef<Group>(null!)
  const bodyMatRef = useRef<MeshStandardMaterial>(null!)
  const edgeMatRef = useRef<LineBasicMaterial>(null!)
  const spireMatRef = useRef<MeshStandardMaterial>(null)

  const [w, d, h] = building.size
  const baseY = building.baseY ?? 0

  const edgesGeometry = useMemo(() => {
    const base =
      building.shape === 'cocoon'
        ? new CylinderGeometry(w * 0.25, w * 0.55, h, 12)
        : new BoxGeometry(w, h, d)
    const edges = new EdgesGeometry(base)
    base.dispose()
    return edges
  }, [building.shape, w, d, h])

  const bodyMaterial = useMemo(() => {
    const map = getWindowTexture().clone()
    map.wrapS = RepeatWrapping
    map.wrapT = RepeatWrapping
    map.repeat.set(Math.max(1, Math.round(w * 0.8)), Math.max(1, Math.round(h * 0.6)))
    map.needsUpdate = true

    return new MeshStandardMaterial({
      color: '#101828',
      map,
      emissiveMap: map,
      emissive: '#ffffff',
      emissiveIntensity: BODY_EMISSIVE,
      transparent: true,
      opacity: BODY_OPACITY,
    })
  }, [w, h])

  useEffect(() => {
    return () => {
      bodyMaterial.map?.dispose()
      bodyMaterial.dispose()
    }
  }, [bodyMaterial])

  bodyMatRef.current = bodyMaterial

  const dimmed = useExplorerStore(hasFocus)

  useFrame((_, dt) => {
    easing.damp(bodyMatRef.current, 'opacity', dimmed ? DIM_BODY_OPACITY : BODY_OPACITY, 0.25, dt)
    easing.damp(
      bodyMatRef.current,
      'emissiveIntensity',
      dimmed ? DIM_BODY_EMISSIVE : BODY_EMISSIVE,
      0.25,
      dt,
    )
    easing.damp(edgeMatRef.current, 'opacity', dimmed ? DIM_EDGE_OPACITY : EDGE_OPACITY, 0.25, dt)
    if (spireMatRef.current) {
      easing.damp(spireMatRef.current, 'emissiveIntensity', dimmed ? 0.05 : 1.2, 0.25, dt)
      easing.damp(spireMatRef.current, 'opacity', dimmed ? DIM_BODY_OPACITY : 1, 0.25, dt)
    }
  })

  return (
    <group
      ref={groupRef}
      position={[building.position[0], baseY, building.position[1]]}
    >
      {building.shape === 'cocoon' ? (
        <mesh position={[0, h / 2, 0]} material={bodyMaterial}>
          <cylinderGeometry args={[w * 0.25, w * 0.55, h, 12]} />
        </mesh>
      ) : (
        <mesh position={[0, h / 2, 0]} material={bodyMaterial}>
          <boxGeometry args={[w, h, d]} />
        </mesh>
      )}

      <lineSegments geometry={edgesGeometry} position={[0, h / 2, 0]}>
        <lineBasicMaterial ref={edgeMatRef} color="#3a4f7f" transparent opacity={EDGE_OPACITY} />
      </lineSegments>

      {building.shape === 'spire' && (
        <mesh position={[0, h + 0.7, 0]}>
          <coneGeometry args={[0.4, 1.4, 8]} />
          <meshStandardMaterial
            ref={spireMatRef}
            color="#101828"
            emissive="#ff6b6b"
            emissiveIntensity={1.2}
            transparent
          />
        </mesh>
      )}

      {building.name && (
        <Html
          position={[0, h + 0.6, 0]}
          distanceFactor={30}
          style={{ pointerEvents: 'none' }}
        >
          <div className={`building-label${dimmed ? ' dimmed' : ''}`}>{building.name}</div>
        </Html>
      )}
    </group>
  )
}

export function Buildings() {
  const station = useStation()
  return (
    <>
      {station.buildings.map((building) => (
        <Building key={building.id} building={building} />
      ))}
    </>
  )
}
