import { Suspense, useEffect, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import useGameStore from '../../store/gameStore'
import Terrain from './Terrain'
import Water from './Water'
import Trees from './Trees'
import SkyEnvironment from './SkyEnvironment'
import Structures from './Structures'
import Player from './Player'
import ThirdPersonCamera from './ThirdPersonCamera'
import NPCGuide from './NPCGuide'
import Checkpoints from './Checkpoints'
import Collectibles from './Collectibles'
import WorldProps from './WorldProps'
import BlockManager from '../blocks/BlockManager'

function Loader() {
  return (
    <mesh position={[0, 2, 0]}>
      <boxGeometry args={[1, 1, 1]} />
      <meshLambertMaterial color="#5da832" />
    </mesh>
  )
}

const DAY_SKY = new THREE.Color('#87CEEB')
const NIGHT_SKY = new THREE.Color('#0f172a')
const DAY_SUN = new THREE.Color('#fff8e7')
const NIGHT_MOON = new THREE.Color('#93c5fd')

function AtmosphereController({ onNightChange }) {
  const { scene, gl } = useThree()
  const dayNightMode = useGameStore((s) => s.settings.dayNightMode)
  const graphicsQuality = useGameStore((s) => s.settings.graphicsQuality)
  const factorRef = useRef(dayNightMode === 'night' ? 0 : 1)
  const dirLightRef = useRef()
  const ambLightRef = useRef()
  const hemiLightRef = useRef()
  const fogRef = useRef()
  const skyScratch = useRef(new THREE.Color())
  const lastNightFlag = useRef(dayNightMode === 'night')
  const [dayFactorState, setDayFactorState] = useState(dayNightMode === 'night' ? 0 : 1)
  const tickAccumRef = useRef(0)

  const lastDayFactorSent = useRef(dayNightMode === 'night' ? 0 : 1)

  useFrame(({ clock }, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05)
    let target = 1
    if (dayNightMode === 'night') {
      target = 0
    } else if (dayNightMode === 'auto') {
      // Smooth 70-second full day/night cycle
      target = 0.5 + 0.5 * Math.cos(clock.getElapsedTime() * ((Math.PI * 2) / 70))
    }

    factorRef.current = THREE.MathUtils.lerp(factorRef.current, target, Math.min(1, delta * 3))
    const f = factorRef.current

    skyScratch.current.copy(NIGHT_SKY).lerp(DAY_SKY, f)
    gl.setClearColor(skyScratch.current)
    if (fogRef.current) {
      fogRef.current.color.copy(skyScratch.current)
    }
    if (scene.background) {
      scene.background = skyScratch.current
    }

    if (ambLightRef.current) {
      ambLightRef.current.intensity = THREE.MathUtils.lerp(0.28, 0.6, f)
    }
    if (hemiLightRef.current) {
      hemiLightRef.current.intensity = THREE.MathUtils.lerp(0.18, 0.35, f)
    }
    if (dirLightRef.current) {
      dirLightRef.current.intensity = THREE.MathUtils.lerp(0.35, 0.9, f)
      dirLightRef.current.color.copy(NIGHT_MOON).lerp(DAY_SUN, f)
    }

    const nightNow = f < 0.45
    if (nightNow !== lastNightFlag.current) {
      lastNightFlag.current = nightNow
      onNightChange?.(nightNow)
    }

    tickAccumRef.current += delta
    if (tickAccumRef.current > 0.25 && Math.abs(f - lastDayFactorSent.current) > 0.01) {
      tickAccumRef.current = 0
      lastDayFactorSent.current = f
      setDayFactorState(f)
    }
  })

  const shadowMapSize = graphicsQuality === 'high' ? 2048 : 1024
  const shadowsEnabled = graphicsQuality !== 'low'
  const fogFar = graphicsQuality === 'low' ? 125 : 165

  return (
    <>
      <fog ref={fogRef} attach="fog" args={['#87CEEB', 60, fogFar]} />
      <ambientLight ref={ambLightRef} intensity={0.6} />
      <directionalLight
        ref={dirLightRef}
        position={[30, 42, 20]}
        intensity={0.9}
        color="#fff8e7"
        castShadow={shadowsEnabled}
        shadow-mapSize-width={shadowMapSize}
        shadow-mapSize-height={shadowMapSize}
        shadow-camera-near={1}
        shadow-camera-far={105}
        shadow-camera-left={-38}
        shadow-camera-right={38}
        shadow-camera-top={38}
        shadow-camera-bottom={-38}
        shadow-bias={-0.0002}
      />
      <hemisphereLight ref={hemiLightRef} args={['#87CEEB', '#5da832', 0.35]} />
      <SkyEnvironment dayFactor={dayFactorState} />
    </>
  )
}

export default function GameWorld() {
  const graphicsQuality = useGameStore((s) => s.settings.graphicsQuality)
  const dayNightMode = useGameStore((s) => s.settings.dayNightMode)
  const [isNight, setIsNight] = useState(dayNightMode === 'night')
  const [tabVisible, setTabVisible] = useState(
    typeof document === 'undefined' ? true : document.visibilityState === 'visible'
  )

  useEffect(() => {
    const onVisChange = () => {
      setTabVisible(document.visibilityState === 'visible')
    }
    document.addEventListener('visibilitychange', onVisChange)
    return () => document.removeEventListener('visibilitychange', onVisChange)
  }, [])

  const dpr =
    graphicsQuality === 'low' ? [1, 1] : graphicsQuality === 'medium' ? [1, 1.35] : [1, 1.85]
  const shadowsEnabled = graphicsQuality !== 'low'

  return (
    <Canvas
      shadows={shadowsEnabled}
      dpr={dpr}
      frameloop={tabVisible ? 'always' : 'never'}
      camera={{ position: [0, 8, 20], fov: 55, near: 0.1, far: 250 }}
      gl={{ antialias: graphicsQuality !== 'low', alpha: false, powerPreference: 'high-performance' }}
      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
      onCreated={({ gl }) => {
        gl.setClearColor('#87CEEB')
      }}
    >
      <AtmosphereController onNightChange={setIsNight} />

      <Suspense fallback={<Loader />}>
        <Terrain />
        <Water />
        <Trees />
        <Structures isNight={isNight} />
        <WorldProps isNight={isNight} />
        <Checkpoints />
        <Collectibles />
        <NPCGuide />
        <Player />
        <BlockManager />
      </Suspense>

      <ThirdPersonCamera />
    </Canvas>
  )
}
