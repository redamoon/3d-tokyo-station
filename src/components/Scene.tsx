import { Suspense } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Grid, OrbitControls } from '@react-three/drei'
import { easing } from 'maath'
import type { Vector3 } from 'three'
import { FLOORS, LINES, PLATFORMS } from '../data/shinjuku'
import { useExplorerStore } from '../store'
import { FloorSlab } from './FloorSlab'
import { RailLine } from './RailLine'
import { Platform } from './Platform'
import { Shafts } from './Shafts'
import { Buildings } from './Buildings'
import { Station } from './Station'
import { CityMap } from './CityMap'
import { Interior } from './Interior'
import { Effects } from './Effects'

const DEFAULT_TARGET_Y = -5

/** フォーカス中の階層へ OrbitControls の注視点をスムーズに移動させる */
function FloorFocusRig() {
  const controls = useThree((s) => s.controls) as { target: Vector3 } | null

  useFrame((_, dt) => {
    if (!controls) return
    const focusedFloorId = useExplorerStore.getState().focusedFloorId
    const targetY = focusedFloorId
      ? (FLOORS.find((f) => f.id === focusedFloorId)?.y ?? DEFAULT_TARGET_Y)
      : DEFAULT_TARGET_Y
    easing.damp(controls.target, 'y', targetY, 0.4, dt)
  })

  return null
}

export function Scene() {
  const clearFocus = useExplorerStore((s) => s.clearFocus)

  return (
    <Canvas
      dpr={[1, 2]}
      camera={{ position: [30, 20, 34], fov: 40 }}
      onPointerMissed={clearFocus}
    >
      <color attach="background" args={['#070b16']} />
      <fog attach="fog" args={['#070b16', 62, 150]} />

      <ambientLight intensity={0.55} />
      <directionalLight position={[12, 22, 8]} intensity={0.9} />
      <pointLight position={[0, -6, 0]} intensity={40} color="#3d5aff" />

      <Suspense fallback={null}>
        {FLOORS.map((floor) => (
          <FloorSlab key={floor.id} floor={floor} />
        ))}
        {LINES.map((line) => (
          <RailLine key={line.id} line={line} />
        ))}
        {PLATFORMS.map((platform) => (
          <Platform key={platform.lineId} platform={platform} />
        ))}
        <Shafts />
        <Buildings />
        <Station />
        <CityMap />
        <Interior />
      </Suspense>

      <Grid
        position={[0, -13.8, 0]}
        cellSize={2}
        sectionSize={10}
        cellColor="#16203a"
        sectionColor="#24345c"
        fadeDistance={95}
        fadeStrength={1.5}
        infiniteGrid
      />

      <OrbitControls
        makeDefault
        target={[0, DEFAULT_TARGET_Y, 0]}
        enableDamping
        dampingFactor={0.08}
        minDistance={10}
        maxDistance={85}
        maxPolarAngle={Math.PI * 0.55}
      />
      <FloorFocusRig />

      <Effects />
    </Canvas>
  )
}
