import { EffectComposer, Bloom } from '@react-three/postprocessing'

export function Effects() {
  return (
    <EffectComposer>
      <Bloom
        intensity={0.9}
        luminanceThreshold={1}
        luminanceSmoothing={0.25}
        mipmapBlur
      />
    </EffectComposer>
  )
}
