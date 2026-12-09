import React, { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import useGameStore from '../../store/gameStore'
import { CHECKPOINTS } from '../../data/worldData'
import useReducedMotion from '../../utils/useReducedMotion'

function CheckpointPad({ cp, isUnlocked, isCurrent, hideLabel }) {
  const ringRef = useRef()
  const reducedMotion = useReducedMotion()

  useFrame(({ clock }) => {
    if (!reducedMotion && ringRef.current) {
      ringRef.current.rotation.y = clock.getElapsedTime() * 1.4
      ringRef.current.position.y = 0.75 + Math.sin(clock.getElapsedTime() * 2.5) * 0.08
    }
  })

  const padColor = isCurrent ? '#22c55e' : isUnlocked ? '#38bdf8' : '#64748b'

  return (
    <group position={cp.position}>
      {/* Base Platform */}
      <mesh receiveShadow>
        <boxGeometry args={[2.2, 0.14, 2.2]} />
        <meshLambertMaterial color="#334155" />
      </mesh>
      {/* Glowing Pad Center */}
      <mesh position={[0, 0.08, 0]}>
        <boxGeometry args={[1.6, 0.06, 1.6]} />
        <meshStandardMaterial
          color={padColor}
          emissive={padColor}
          emissiveIntensity={isUnlocked ? 0.65 : 0.15}
        />
      </mesh>
      {/* Corner Marker Pillars */}
      {[
        [-0.95, -0.95],
        [0.95, -0.95],
        [-0.95, 0.95],
        [0.95, 0.95],
      ].map(([cx, cz], i) => (
        <mesh key={i} position={[cx, 0.25, cz]}>
          <boxGeometry args={[0.18, 0.45, 0.18]} />
          <meshStandardMaterial
            color={padColor}
            emissive={padColor}
            emissiveIntensity={isUnlocked ? 0.5 : 0.1}
          />
        </mesh>
      ))}

      {/* Floating Checkpoint Beacon */}
      <mesh ref={ringRef} position={[0, 0.75, 0]}>
        <octahedronGeometry args={[0.24, 0]} />
        <meshStandardMaterial
          color={padColor}
          emissive={padColor}
          emissiveIntensity={isUnlocked ? 0.85 : 0.2}
        />
      </mesh>

      {!hideLabel && (
        <Html position={[0, 1.45, 0]} center distanceFactor={16} zIndexRange={[12, 0]}>
          <div className="pointer-events-none select-none rounded bg-black/70 px-2 py-0.5 text-[7px] font-pixel whitespace-nowrap border border-gray-600 text-gray-200">
            {isCurrent ? '🚩 Active: ' : isUnlocked ? '✓ ' : '○ '}
            {cp.name}
          </div>
        </Html>
      )}
    </group>
  )
}

export default function Checkpoints() {
  const unlockedCheckpoints = useGameStore((s) => s.unlockedCheckpoints)
  const lastCheckpoint = useGameStore((s) => s.lastCheckpoint)
  const activePanel = useGameStore((s) => s.activePanel)
  const settingsOpen = useGameStore((s) => s.settingsOpen)
  const dialogueOpen = useGameStore((s) => s.dialogueOpen)
  const creativeInventoryOpen = useGameStore((s) => s.creativeInventoryOpen)
  const hideLabel = Boolean(activePanel || settingsOpen || dialogueOpen || creativeInventoryOpen)

  return (
    <group>
      {CHECKPOINTS.map((cp) => (
        <CheckpointPad
          key={cp.id}
          cp={cp}
          isUnlocked={Boolean(unlockedCheckpoints[cp.id])}
          isCurrent={lastCheckpoint === cp.id}
          hideLabel={hideLabel}
        />
      ))}
    </group>
  )
}
