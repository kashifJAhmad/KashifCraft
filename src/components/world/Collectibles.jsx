import React, { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import useGameStore from '../../store/gameStore'
import { COLLECTIBLES } from '../../data/worldData'
import useReducedMotion from '../../utils/useReducedMotion'

function Crystal({ item, index }) {
  const meshRef = useRef()
  const ringRef = useRef()
  const reducedMotion = useReducedMotion()

  useFrame(({ clock }) => {
    if (reducedMotion) return
    const t = clock.getElapsedTime() + index * 0.9
    if (meshRef.current) {
      meshRef.current.rotation.y = t * 1.8
      meshRef.current.position.y = item.position[1] + Math.sin(t * 2.4) * 0.18
    }
    if (ringRef.current) {
      ringRef.current.rotation.z = t * 1.1
    }
  })

  return (
    <group>
      <mesh ref={meshRef} position={item.position} castShadow>
        <octahedronGeometry args={[0.42, 0]} />
        <meshStandardMaterial
          color={item.color}
          emissive={item.color}
          emissiveIntensity={0.65}
          roughness={0.2}
          metalness={0.5}
        />
      </mesh>
      <mesh ref={ringRef} position={[item.position[0], 0.56, item.position[2]]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.45, 0.58, 12]} />
        <meshBasicMaterial color={item.color} transparent opacity={0.55} />
      </mesh>
    </group>
  )
}

export default function Collectibles() {
  const collectedIds = useGameStore((s) => s.collectedIds)

  return (
    <group>
      {COLLECTIBLES.map((item, idx) =>
        collectedIds[item.id] ? null : <Crystal key={item.id} item={item} index={idx} />
      )}
    </group>
  )
}
