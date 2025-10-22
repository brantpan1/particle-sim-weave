import { Canvas } from '@react-three/fiber'
import { Stats, OrbitControls } from '@react-three/drei'
import { Leva, useControls } from 'leva'
import { Suspense, useEffect } from 'react'
import { useWeaving } from '@weaving/store'
import ParticleSim from '@weaving/ParticleSim'
import { loadProfile } from '@weaving/profileLoader'
import './styles.css'

export default function App() {
  const { setProfileName } = useWeaving()
  const { profile } = useControls('Profile', {
    profile: { options: ['akan_kente', 'chinese_brocade', 'japanese_kasuri'] },
  })

  useEffect(() => {
    setProfileName(profile)
    loadProfile(profile)
  }, [profile])

  return (
    <>
      <Leva collapsed />
      <Canvas
        camera={{ position: [0, 0, 3], fov: 45 }}
        gl={{ antialias: true }}
      >
        <Suspense fallback={null}>
          <ambientLight intensity={0.4} />
          <directionalLight position={[3, 4, 2]} intensity={1.2} />
          <ParticleSim />
          <OrbitControls
            enablePan={false}
            enableRotate={false}
            enableZoom={false}
          />
        </Suspense>
      </Canvas>
      <Stats />
    </>
  )
}
