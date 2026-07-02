import { useStation } from '../store'

/** 階層間をつなぐ縦シャフト（エスカレーター・EV相当）。空間のつながりを示す装飾。 */
export function Shafts() {
  const station = useStation()
  return (
    <group>
      {station.shafts.map((shaft, i) => {
        const height = shaft.topY - shaft.bottomY
        const centerY = (shaft.topY + shaft.bottomY) / 2
        return (
          <mesh key={i} position={[shaft.x, centerY, shaft.z]}>
            <boxGeometry args={[0.5, height, 0.5]} />
            <meshStandardMaterial
              color="#9fc4ff"
              emissive="#9fc4ff"
              emissiveIntensity={0.12}
              transparent
              opacity={0.14}
              depthWrite={false}
            />
          </mesh>
        )
      })}
    </group>
  )
}
