import React, { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import useReducedMotion from '../../utils/useReducedMotion'
import useGameStore from '../../store/gameStore'

function Cloud({ position, scale = [4, 1, 3], color, opacity }) {
  return (
    <group position={position}>
      <mesh>
        <boxGeometry args={scale} />
        <meshBasicMaterial color={color} transparent opacity={opacity * 0.92} />
      </mesh>
      <mesh position={[-scale[0] * 0.24, scale[1] * 0.35, 0]}>
        <boxGeometry args={[scale[0] * 0.42, scale[1] * 1.25, scale[2] * 0.78]} />
        <meshBasicMaterial color={color} transparent opacity={opacity} />
      </mesh>
      <mesh position={[scale[0] * 0.25, scale[1] * 0.25, 0]}>
        <boxGeometry args={[scale[0] * 0.38, scale[1] * 1.1, scale[2] * 0.72]} />
        <meshBasicMaterial color={color} transparent opacity={opacity * 0.96} />
      </mesh>
    </group>
  )
}

export default function SkyEnvironment({ dayFactor = 1 }) {
  const cloudsRef = useRef()
  const starsRef = useRef()
  const reducedMotion = useReducedMotion()
  const graphicsQuality = useGameStore((s) => s.settings.graphicsQuality)

  // Deterministic starfield for night sky
  const starGeo = useMemo(() => {
    const count = 180
    const positions = new Float32Array(count * 3)
    let seed = 1337
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0
      return seed / 4294967296
    }
    for (let i = 0; i < count; i += 1) {
      const theta = rand() * Math.PI * 2
      const phi = rand() * Math.PI * 0.42
      const r = 108
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta)
      positions[i * 3 + 1] = r * Math.cos(phi) + 8
      positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta)
    }
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    return geo
  }, [])

  useFrame((_, delta) => {
    if (reducedMotion) return
    if (cloudsRef.current) {
      cloudsRef.current.position.x += delta * 0.65
      if (cloudsRef.current.position.x > 50) {
        cloudsRef.current.position.x = -50
      }
    }
    if (starsRef.current && dayFactor < 0.7) {
      starsRef.current.rotation.y += delta * 0.008
    }
  })

  const isNight = dayFactor < 0.45
  const nightVisibility = Math.max(0, 1 - dayFactor * 1.6)
  const cloudColor = dayFactor > 0.5 ? '#ffffff' : '#334155'
  const cloudOpacity = dayFactor > 0.5 ? 0.85 : 0.45

  // Sun rises during day, moon rises at night
  const sunY = THREE.MathUtils.lerp(-18, 45, dayFactor)
  const moonY = THREE.MathUtils.lerp(42, -20, dayFactor)

  return (
    <group>
      {/* Sun - iconic Minecraft cubic sun */}
      {dayFactor > 0.08 && (
        <group position={[35, sunY, -35]}>
          <mesh>
            <boxGeometry args={[6, 6, 6]} />
            <meshBasicMaterial color="#FFF9C4" />
          </mesh>
          <mesh>
            <boxGeometry args={[7.4, 7.4, 7.4]} />
            <meshBasicMaterial color="#FFEB3B" transparent opacity={0.25 * dayFactor} />
          </mesh>
        </group>
      )}

      {/* Moon - visible during night */}
      {isNight && (
        <group position={[-32, moonY, -36]}>
          <mesh>
            <boxGeometry args={[5, 5, 5]} />
            <meshBasicMaterial color="#e2e8f0" />
          </mesh>
          <mesh>
            <boxGeometry args={[6.4, 6.4, 6.4]} />
            <meshBasicMaterial color="#93c5fd" transparent opacity={0.18 * nightVisibility} />
          </mesh>
        </group>
      )}

      {/* Twinkling Starfield */}
      {nightVisibility > 0.05 && (
        <points ref={starsRef} geometry={starGeo}>
          <pointsMaterial
            color="#f8fafc"
            size={graphicsQuality === 'low' ? 0.9 : 1.15}
            transparent
            opacity={nightVisibility * 0.9}
            sizeAttenuation
          />
        </points>
      )}

      {/* Drifting Clouds */}
      <group ref={cloudsRef}>
        <Cloud position={[-30, 28, -20]} scale={[10, 1.2, 6]} color={cloudColor} opacity={cloudOpacity} />
        <Cloud position={[-10, 30, 15]} scale={[12, 1.2, 8]} color={cloudColor} opacity={cloudOpacity} />
        <Cloud position={[20, 27, -10]} scale={[9, 1.2, 5]} color={cloudColor} opacity={cloudOpacity} />
        <Cloud position={[35, 31, 25]} scale={[14, 1.2, 7]} color={cloudColor} opacity={cloudOpacity} />
        <Cloud position={[0, 29, -35]} scale={[11, 1.2, 6]} color={cloudColor} opacity={cloudOpacity} />
        <Cloud position={[-25, 26, 30]} scale={[8, 1.2, 5]} color={cloudColor} opacity={cloudOpacity} />
      </group>
    </group>
  )
}
