import React, { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import useReducedMotion from '../../utils/useReducedMotion'
import { WATER_BOUNDS } from '../../data/worldData'

export default function Water() {
  const waterRef = useRef()
  const reducedMotion = useReducedMotion()

  useFrame(({ clock }) => {
    if (!reducedMotion && waterRef.current) {
      waterRef.current.position.y = -0.05 + Math.sin(clock.getElapsedTime() * 1.6) * 0.04
    }
  })

  return (
    <group position={WATER_BOUNDS.center}>
      {/* Animated Water Surface (13x13 Lagoon) */}
      <mesh ref={waterRef} position={[0, -0.05, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[13, 13]} />
        <meshStandardMaterial
          color="#0284c7"
          roughness={0.12}
          metalness={0.15}
          transparent
          opacity={0.74}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Water bed / sandy basin floor */}
      <mesh position={[0, -0.45, 0]} receiveShadow>
        <boxGeometry args={[13, 0.5, 13]} />
        <meshLambertMaterial color="#c2b280" />
      </mesh>

      {/* Extended Wooden Lakeside Pier (walkable!) */}
      <group position={[-4.2, 0.45, -2.9]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[5.4, 0.16, 2.2]} />
          <meshLambertMaterial color="#8B6914" />
        </mesh>
        {[
          [-2.2, -0.5, -0.85],
          [-2.2, -0.5, 0.85],
          [0, -0.5, -0.85],
          [0, -0.5, 0.85],
          [2.2, -0.5, -0.85],
          [2.2, -0.5, 0.85],
        ].map(([x, y, z], i) => (
          <mesh key={i} position={[x, y, z]}>
            <boxGeometry args={[0.25, 1.0, 0.25]} />
            <meshLambertMaterial color="#5c4033" />
          </mesh>
        ))}
      </group>

      {/* Lily pads */}
      <mesh position={[2.2, 0.01, 2.4]} rotation={[-Math.PI / 2, 0, 0.4]}>
        <circleGeometry args={[0.6, 7]} />
        <meshLambertMaterial color="#27ae60" side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[3.2, 0.01, -2.0]} rotation={[-Math.PI / 2, 0, 1.2]}>
        <circleGeometry args={[0.5, 7]} />
        <meshLambertMaterial color="#27ae60" side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[-1.4, 0.01, 3.6]} rotation={[-Math.PI / 2, 0, 2.1]}>
        <circleGeometry args={[0.45, 7]} />
        <meshLambertMaterial color="#22c55e" side={THREE.DoubleSide} />
      </mesh>
    </group>
  )
}
