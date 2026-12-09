import React, { useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import useGameStore from '../../store/gameStore'
import { NPC_GUIDE } from '../../data/worldData'
import { playerRuntime } from '../../utils/playerInput'
import { soundManager } from '../../utils/sounds'
import useReducedMotion from '../../utils/useReducedMotion'

export default function NPCGuide() {
  const groupRef = useRef()
  const rightArmRef = useRef()
  const [hovered, setHovered] = useState(false)
  const nearbyTarget = useGameStore((s) => s.nearbyTarget)
  const activePanel = useGameStore((s) => s.activePanel)
  const dialogueOpen = useGameStore((s) => s.dialogueOpen)
  const settingsOpen = useGameStore((s) => s.settingsOpen)
  const creativeInventoryOpen = useGameStore((s) => s.creativeInventoryOpen)
  const openDialogue = useGameStore((s) => s.openDialogue)
  const reducedMotion = useReducedMotion()

  const isNear = nearbyTarget?.id === NPC_GUIDE.id
  const hideLabels = Boolean(activePanel || dialogueOpen || settingsOpen || creativeInventoryOpen)

  useFrame(({ clock }) => {
    if (reducedMotion) return
    const t = clock.getElapsedTime()
    if (groupRef.current) {
      groupRef.current.position.y = NPC_GUIDE.position[1] + Math.sin(t * 2.2) * 0.04
      // Gently turn toward player when player is nearby
      const dx = playerRuntime.position.x - NPC_GUIDE.position[0]
      const dz = playerRuntime.position.z - NPC_GUIDE.position[2]
      if (dx * dx + dz * dz < 49) {
        const targetYaw = Math.atan2(dx, dz)
        groupRef.current.rotation.y += (targetYaw - groupRef.current.rotation.y) * 0.08
      }
    }
    if (rightArmRef.current) {
      // Friendly wave when player is nearby
      rightArmRef.current.rotation.z = isNear
        ? -2.3 + Math.sin(t * 6) * 0.25
        : -0.15
    }
  })

  const handleClick = (e) => {
    e.stopPropagation()
    if (playerRuntime.isDraggingCamera) return
    soundManager.init()
    soundManager.play('npc')
    openDialogue()
  }

  return (
    <group
      ref={groupRef}
      position={NPC_GUIDE.position}
      rotation={[0, 0.5, 0]}
      onClick={handleClick}
      onPointerOver={(e) => {
        e.stopPropagation()
        setHovered(true)
        document.body.style.cursor = 'pointer'
      }}
      onPointerOut={() => {
        setHovered(false)
        document.body.style.cursor = 'auto'
      }}
    >
      {/* Torso (Explorer Emerald Tunic) */}
      <mesh position={[0, 1.35, 0]} castShadow>
        <boxGeometry args={[0.68, 0.85, 0.38]} />
        <meshLambertMaterial color={isNear || hovered ? '#10b981' : '#059669'} />
      </mesh>
      {/* Scarf */}
      <mesh position={[0, 1.72, 0.03]}>
        <boxGeometry args={[0.72, 0.16, 0.42]} />
        <meshLambertMaterial color="#f59e0b" />
      </mesh>

      {/* Head */}
      <group position={[0, 2.1, 0]}>
        <mesh castShadow>
          <boxGeometry args={[0.6, 0.6, 0.6]} />
          <meshLambertMaterial color="#eac096" />
        </mesh>
        {/* Hair & Explorer Hat */}
        <mesh position={[0, 0.24, -0.05]}>
          <boxGeometry args={[0.64, 0.2, 0.64]} />
          <meshLambertMaterial color="#78350f" />
        </mesh>
        <mesh position={[0, 0.36, 0]}>
          <boxGeometry args={[0.88, 0.08, 0.88]} />
          <meshLambertMaterial color="#b45309" />
        </mesh>
        <mesh position={[0, 0.48, 0]}>
          <boxGeometry args={[0.56, 0.22, 0.56]} />
          <meshLambertMaterial color="#92400e" />
        </mesh>
        {/* Eyes */}
        <mesh position={[-0.13, 0.02, 0.31]}>
          <boxGeometry args={[0.09, 0.09, 0.02]} />
          <meshBasicMaterial color="#1f2937" />
        </mesh>
        <mesh position={[0.13, 0.02, 0.31]}>
          <boxGeometry args={[0.09, 0.09, 0.02]} />
          <meshBasicMaterial color="#1f2937" />
        </mesh>
      </group>

      {/* Left Arm */}
      <mesh position={[-0.47, 1.35, 0]} castShadow>
        <boxGeometry args={[0.24, 0.78, 0.26]} />
        <meshLambertMaterial color="#047857" />
      </mesh>

      {/* Right Arm (Waves when player is near) */}
      <group ref={rightArmRef} position={[0.47, 1.65, 0]}>
        <mesh position={[0, -0.32, 0]} castShadow>
          <boxGeometry args={[0.24, 0.78, 0.26]} />
          <meshLambertMaterial color="#047857" />
        </mesh>
      </group>

      {/* Legs */}
      <mesh position={[-0.18, 0.46, 0]} castShadow>
        <boxGeometry args={[0.28, 0.9, 0.3]} />
        <meshLambertMaterial color="#334155" />
      </mesh>
      <mesh position={[0.18, 0.46, 0]} castShadow>
        <boxGeometry args={[0.28, 0.9, 0.3]} />
        <meshLambertMaterial color="#334155" />
      </mesh>

      {/* Invisible click box */}
      <mesh position={[0, 1.4, 0]} visible={false}>
        <boxGeometry args={[1.6, 2.8, 1.6]} />
        <meshBasicMaterial />
      </mesh>

      {!hideLabels && (
        <Html position={[0, 3.15, 0]} center distanceFactor={14} zIndexRange={[16, 0]}>
          <div
            className={`pointer-events-none select-none px-2.5 py-1 rounded border text-center whitespace-nowrap shadow-lg transition-transform ${
              isNear || hovered
                ? 'bg-emerald-700/95 border-yellow-300 scale-110'
                : 'bg-black/80 border-emerald-400'
            }`}
          >
            <div className="font-pixel text-[8px] text-yellow-300">💬 Aria (Guide)</div>
            {isNear && (
              <div className="font-sans text-[10px] text-white mt-0.5">Press E to Talk</div>
            )}
          </div>
        </Html>
      )}
    </group>
  )
}
