import { Bloom, EffectComposer, Vignette } from '@react-three/postprocessing'

/** Nozik Bloom — faqat emissive (LED, signal) nuqtalarda (luminanceThreshold = 1) */
export default function Effects() {
  return (
    <EffectComposer multisampling={4}>
      <Bloom mipmapBlur luminanceThreshold={1} luminanceSmoothing={0.2} intensity={0.55} radius={0.6} />
      <Vignette eskil={false} offset={0.25} darkness={0.55} />
    </EffectComposer>
  )
}
