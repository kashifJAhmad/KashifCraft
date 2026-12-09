import React, { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import useGameStore from '../../store/gameStore'
import { WORLD_SIGNS } from '../../data/worldData'
import useReducedMotion from '../../utils/useReducedMotion'

function SignPost({ sign, isNear, hideLabel }) {
  return (
    <group position={sign.position} rotation={[0, sign.rotationY, 0]}>
      {/* Wooden Post */}
      <mesh position={[0, 0.6, 0]} castShadow>
        <boxGeometry args={[0.18, 1.2, 0.18]} />
        <meshLambertMaterial color="#5c4033" />
      </mesh>
      {/* Sign Board */}
      <mesh position={[0, 1.15, 0]} castShadow>
        <boxGeometry args={[1.4, 0.72, 0.14]} />
        <meshLambertMaterial color={isNear ? '#c89b3c' : '#a0783c'} />
      </mesh>
      {/* Text Trim */}
      <mesh position={[0, 1.15, 0.08]}>
        <boxGeometry args={[1.15, 0.48, 0.02]} />
        <meshLambertMaterial color="#f5e6c8" />
      </mesh>
      {!hideLabel && isNear && (
        <Html position={[0, 1.85, 0]} center distanceFactor={14} zIndexRange={[14, 0]}>
          <div className="pointer-events-none select-none rounded bg-black/85 border border-yellow-300 px-2 py-1 text-[8px] font-pixel text-yellow-200 whitespace-nowrap">
            🪧 {sign.title} [E]
          </div>
        </Html>
      )}
    </group>
  )
}

function StreetLantern({ position, isNight }) {
  return (
    <group position={position}>
      <mesh position={[0, 1.35, 0]} castShadow>
        <boxGeometry args={[0.18, 2.7, 0.18]} />
        <meshLambertMaterial color="#334155" />
      </mesh>
      <mesh position={[0.25, 2.6, 0]}>
        <boxGeometry args={[0.6, 0.14, 0.16]} />
        <meshLambertMaterial color="#334155" />
      </mesh>
      <mesh position={[0.45, 2.35, 0]}>
        <boxGeometry args={[0.32, 0.36, 0.32]} />
        <meshStandardMaterial
          color="#fde68a"
          emissive="#f59e0b"
          emissiveIntensity={isNight ? 1.4 : 0.25}
        />
      </mesh>
      {isNight && (
        <pointLight
          position={[0.45, 2.2, 0]}
          color="#fbbf24"
          intensity={3.5}
          distance={12}
          decay={2}
        />
      )}
    </group>
  )
}

function SpawnWelcomeArch({ hideLabel }) {
  return (
    <group position={[0, 0.5, 10.6]}>
      {/* Left Pillar */}
      <mesh position={[-2.6, 1.8, 0]} castShadow>
        <boxGeometry args={[0.65, 3.6, 0.65]} />
        <meshLambertMaterial color="#475569" />
      </mesh>
      <mesh position={[-2.6, 3.8, 0]}>
        <boxGeometry args={[0.85, 0.45, 0.85]} />
        <meshLambertMaterial color="#5da832" />
      </mesh>
      {/* Right Pillar */}
      <mesh position={[2.6, 1.8, 0]} castShadow>
        <boxGeometry args={[0.65, 3.6, 0.65]} />
        <meshLambertMaterial color="#475569" />
      </mesh>
      <mesh position={[2.6, 3.8, 0]}>
        <boxGeometry args={[0.85, 0.45, 0.85]} />
        <meshLambertMaterial color="#5da832" />
      </mesh>
      {/* Top Arch Beam */}
      <mesh position={[0, 3.55, 0]} castShadow>
        <boxGeometry args={[6.0, 0.75, 0.7]} />
        <meshLambertMaterial color="#1e293b" />
      </mesh>
      <mesh position={[0, 4.05, 0]}>
        <boxGeometry args={[4.4, 0.28, 0.5]} />
        <meshStandardMaterial color="#f59e0b" emissive="#f59e0b" emissiveIntensity={0.35} />
      </mesh>

      {!hideLabel && (
        <Html position={[0, 3.55, 0.4]} center distanceFactor={16} zIndexRange={[14, 0]}>
          <div className="pointer-events-none select-none rounded border-2 border-yellow-400 bg-black/85 px-3 py-1 text-center shadow-xl whitespace-nowrap">
            <div className="font-pixel text-[9px] text-yellow-300">Welcome to KashifCraft</div>
            <div className="font-sans text-[9px] text-emerald-300 mt-0.5">
              Walk, Jump &amp; Press E to Explore
            </div>
          </div>
        </Html>
      )}
    </group>
  )
}

function Campfire({ position, isNight }) {
  const flameRef = useRef()
  const reducedMotion = useReducedMotion()

  useFrame(({ clock }) => {
    if (!reducedMotion && flameRef.current) {
      const s = 1 + Math.sin(clock.getElapsedTime() * 10) * 0.15
      flameRef.current.scale.set(1, s, 1)
    }
  })

  return (
    <group position={position}>
      {/* Stone Ring */}
      {[
        [-0.45, 0],
        [0.45, 0],
        [0, -0.45],
        [0, 0.45],
      ].map(([x, z], i) => (
        <mesh key={i} position={[x, 0.12, z]}>
          <boxGeometry args={[0.3, 0.24, 0.3]} />
          <meshLambertMaterial color="#64748b" />
        </mesh>
      ))}
      {/* Logs */}
      <mesh position={[0, 0.16, 0]} rotation={[0, 0.4, 0]}>
        <boxGeometry args={[0.8, 0.18, 0.22]} />
        <meshLambertMaterial color="#5c4033" />
      </mesh>
      <mesh position={[0, 0.16, 0]} rotation={[0, -1.1, 0]}>
        <boxGeometry args={[0.8, 0.18, 0.22]} />
        <meshLambertMaterial color="#4a3525" />
      </mesh>
      {/* Flame */}
      <mesh ref={flameRef} position={[0, 0.42, 0]}>
        <boxGeometry args={[0.34, 0.48, 0.34]} />
        <meshStandardMaterial color="#fb923c" emissive="#f97316" emissiveIntensity={1.2} />
      </mesh>
      {isNight && (
        <pointLight position={[0, 0.9, 0]} color="#fb923c" intensity={4} distance={10} decay={2} />
      )}
    </group>
  )
}

function Workbench({ position }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.45, 0]} castShadow>
        <boxGeometry args={[1.1, 0.9, 1.1]} />
        <meshLambertMaterial color="#8B6914" />
      </mesh>
      <mesh position={[0, 0.92, 0]}>
        <boxGeometry args={[1.14, 0.1, 1.14]} />
        <meshLambertMaterial color="#A0783C" />
      </mesh>
      <mesh position={[0.25, 1.0, -0.2]}>
        <boxGeometry args={[0.3, 0.12, 0.4]} />
        <meshLambertMaterial color="#94a3b8" />
      </mesh>
    </group>
  )
}

export default function WorldProps({ isNight }) {
  const nearbyTarget = useGameStore((s) => s.nearbyTarget)
  const activePanel = useGameStore((s) => s.activePanel)
  const settingsOpen = useGameStore((s) => s.settingsOpen)
  const dialogueOpen = useGameStore((s) => s.dialogueOpen)
  const creativeInventoryOpen = useGameStore((s) => s.creativeInventoryOpen)
  const hideLabel = Boolean(activePanel || settingsOpen || dialogueOpen || creativeInventoryOpen)

  const lanternPositions = [
    [-2.5, 0.5, 5.2],
    [2.5, 0.5, 5.2],
    [-2.5, 0.5, -10.5],
    [2.5, 0.5, -10.5],
    [-10.5, 0.5, -2.5],
    [10.5, 0.5, 2.5],
    [-2.5, 0.5, 14.5],
    [2.5, 0.5, 14.5],
  ]

  return (
    <group>
      <SpawnWelcomeArch hideLabel={hideLabel} />

      {WORLD_SIGNS.map((sign) => (
        <SignPost
          key={sign.id}
          sign={sign}
          isNear={nearbyTarget?.id === sign.id}
          hideLabel={hideLabel}
        />
      ))}

      {lanternPositions.map((pos, i) => (
        <StreetLantern key={i} position={pos} isNight={isNight} />
      ))}

      <Campfire position={[3.2, 0.5, 9.8]} isNight={isNight} />
      <Workbench position={[-4.8, 0.5, -2.5]} />
    </group>
  )
}
