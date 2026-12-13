import React, { useState, useRef, useEffect } from 'react'
import { useFrame } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import { STRUCTURE_INFO } from '../../data/blockTypes'
import useGameStore from '../../store/gameStore'
import { soundManager } from '../../utils/sounds'
import { getTexture } from '../../utils/textures'
import { playerRuntime } from '../../utils/playerInput'
import useReducedMotion from '../../utils/useReducedMotion'

// Floating Label for 3D structures
function FloatingLabel({ name, subtitle, emoji, isHighlighted, isNearby }) {
  return (
    <Html
      position={[0, 5.4, 0]}
      center
      distanceFactor={18}
      zIndexRange={[20, 0]}
      style={{
        pointerEvents: 'none',
        userSelect: 'none',
        transition: 'transform 0.2s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
        transform: `scale(${isHighlighted ? 1.14 : 1})`,
      }}
    >
      <div className="flex flex-col items-center whitespace-nowrap">
        <div
          className={`flex items-center gap-2 px-3 py-1.5 rounded-sm font-pixel text-[10px] text-white shadow-xl border-2 ${
            isHighlighted
              ? 'bg-[#14532d] border-yellow-200 ring-2 ring-yellow-300'
              : 'bg-[#090d12] border-gray-200'
          }`}
          style={{ imageRendering: 'pixelated' }}
        >
          <span className="text-sm">{emoji}</span>
          <div className="text-left">
            <div className="font-sans text-sm font-bold text-yellow-100">{name}</div>
            <div className="font-sans text-xs text-white">
              {isNearby ? `${subtitle} • Press [E]` : subtitle}
            </div>
          </div>
        </div>
        <div className="w-0 h-0 border-l-[6px] border-l-transparent border-r-[6px] border-r-transparent border-t-[6px] border-t-black/80"></div>
      </div>
    </Html>
  )
}

// 1. Wooden House: About Me
function WoodenHouse({ isHighlighted, isNight }) {
  return (
    <group>
      <mesh position={[0, 1.75, 0]} castShadow receiveShadow>
        <boxGeometry args={[4.5, 3.5, 4.5]} />
        <meshLambertMaterial map={getTexture(isHighlighted ? '#a37a1e' : '#8B6914')} color="white" />
      </mesh>
      {[-2.2, 2.2].map((x) =>
        [-2.2, 2.2].map((z) => (
          <mesh key={`${x}-${z}`} position={[x, 1.75, z]} castShadow>
            <boxGeometry args={[0.7, 3.6, 0.7]} />
            <meshLambertMaterial color="#5c4033" />
          </mesh>
        ))
      )}
      <mesh position={[0, 3.9, 0]} castShadow>
        <coneGeometry args={[3.8, 1.8, 4]} />
        <meshLambertMaterial color="#4a3525" />
      </mesh>
      <mesh position={[0, 1.1, 2.28]}>
        <boxGeometry args={[1, 2.2, 0.1]} />
        <meshLambertMaterial color="#332211" />
      </mesh>
      {/* Glowing windows at night */}
      <mesh position={[-1.3, 1.8, 2.28]}>
        <boxGeometry args={[0.9, 0.9, 0.05]} />
        <meshStandardMaterial
          color={isNight ? '#fde68a' : '#add8e6'}
          emissive={isNight ? '#f59e0b' : '#000000'}
          emissiveIntensity={isNight ? 0.9 : 0}
          transparent
          opacity={0.85}
        />
      </mesh>
      <mesh position={[1.3, 1.8, 2.28]}>
        <boxGeometry args={[0.9, 0.9, 0.05]} />
        <meshStandardMaterial
          color={isNight ? '#fde68a' : '#add8e6'}
          emissive={isNight ? '#f59e0b' : '#000000'}
          emissiveIntensity={isNight ? 0.9 : 0}
          transparent
          opacity={0.85}
        />
      </mesh>
      <mesh position={[0.8, 2.3, 2.35]}>
        <boxGeometry args={[0.14, 0.45, 0.14]} />
        <meshStandardMaterial color="#ffaa00" emissive="#ff9900" emissiveIntensity={isNight ? 1.2 : 0.4} />
      </mesh>
    </group>
  )
}

// 2. Mining Area: Technical Skills
function MiningArea({ isHighlighted, isNight }) {
  return (
    <group>
      <mesh position={[0, 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[5, 4, 4.5]} />
        <meshLambertMaterial map={getTexture(isHighlighted ? '#95a5a6' : '#7f8c8d')} color="white" />
      </mesh>
      <mesh position={[0, 1.3, 1.8]}>
        <boxGeometry args={[2.4, 2.6, 1.2]} />
        <meshLambertMaterial color="#1c2833" />
      </mesh>
      <mesh position={[-1.25, 1.3, 2.35]}>
        <boxGeometry args={[0.35, 2.7, 0.35]} />
        <meshLambertMaterial color="#5c4033" />
      </mesh>
      <mesh position={[1.25, 1.3, 2.35]}>
        <boxGeometry args={[0.35, 2.7, 0.35]} />
        <meshLambertMaterial color="#5c4033" />
      </mesh>
      <mesh position={[0, 2.6, 2.35]}>
        <boxGeometry args={[2.85, 0.35, 0.35]} />
        <meshLambertMaterial color="#5c4033" />
      </mesh>
      <mesh position={[0, 0.05, 2.5]}>
        <boxGeometry args={[1.4, 0.1, 1.8]} />
        <meshLambertMaterial color="#4a4a4a" />
      </mesh>
      <mesh position={[1.8, 3, 2.27]}>
        <boxGeometry args={[0.6, 0.6, 0.1]} />
        <meshStandardMaterial color="#d4ac0d" emissive="#d4ac0d" emissiveIntensity={isNight ? 0.5 : 0.1} />
      </mesh>
      <mesh position={[-1.7, 2.8, 2.27]}>
        <boxGeometry args={[0.6, 0.6, 0.1]} />
        <meshStandardMaterial color="#e74c3c" emissive="#e74c3c" emissiveIntensity={isNight ? 0.5 : 0.1} />
      </mesh>
    </group>
  )
}

// 3. Construction Zone: Projects
function ConstructionZone({ isHighlighted }) {
  return (
    <group>
      <mesh position={[0, 1.2, 0]} castShadow receiveShadow>
        <boxGeometry args={[4.8, 2.4, 4.8]} />
        <meshLambertMaterial map={getTexture(isHighlighted ? '#e67e22' : '#d35400')} color="white" />
      </mesh>
      <mesh position={[1.6, 3.2, 1.6]} castShadow>
        <boxGeometry args={[1, 4.4, 1]} />
        <meshLambertMaterial color="#f1c40f" />
      </mesh>
      <mesh position={[0.8, 5.2, 1.6]} castShadow>
        <boxGeometry args={[3.2, 0.35, 0.35]} />
        <meshLambertMaterial color="#f39c12" />
      </mesh>
      <mesh position={[-0.6, 4.2, 1.6]} castShadow>
        <boxGeometry args={[0.8, 0.8, 0.8]} />
        <meshLambertMaterial color="#8e44ad" />
      </mesh>
      {[-1.8, -0.6, 0.6, 1.8].map((x, i) => (
        <mesh key={i} position={[x, 0.3, 2.5]}>
          <boxGeometry args={[0.5, 0.6, 0.5]} />
          <meshLambertMaterial color={i % 2 === 0 ? '#f1c40f' : '#2c3e50'} />
        </mesh>
      ))}
    </group>
  )
}

// 4. Diamond Palace: Achievements
function DiamondPalace({ isHighlighted, isNight }) {
  const crystalRef = useRef()
  const reducedMotion = useReducedMotion()

  useFrame(({ clock }) => {
    if (!reducedMotion && crystalRef.current) {
      crystalRef.current.rotation.y = clock.getElapsedTime() * 1.5
    }
  })

  return (
    <group>
      <mesh position={[0, 1.8, 0]} castShadow receiveShadow>
        <boxGeometry args={[4.6, 3.6, 4.6]} />
        <meshLambertMaterial map={getTexture(isHighlighted ? '#6ef5e3' : '#4AEDD9')} color="white" />
      </mesh>
      {[-2.2, 2.2].map((x) =>
        [-2.2, 2.2].map((z) => (
          <mesh key={`${x}-${z}`} position={[x, 2.6, z]} castShadow>
            <boxGeometry args={[0.7, 5.2, 0.7]} />
            <meshLambertMaterial color="#f1c40f" />
          </mesh>
        ))
      )}
      <mesh position={[0, 3.9, 0]}>
        <boxGeometry args={[3.2, 0.8, 3.2]} />
        <meshLambertMaterial color="#1abc9c" />
      </mesh>
      <mesh ref={crystalRef} position={[0, 5, 0]}>
        <octahedronGeometry args={[0.9, 0]} />
        <meshStandardMaterial
          color="#00ffff"
          emissive="#06b6d4"
          emissiveIntensity={isNight ? 0.9 : 0.35}
          roughness={0.1}
          metalness={0.8}
        />
      </mesh>
    </group>
  )
}

// 5. Library: Education
function Library({ isHighlighted, isNight }) {
  return (
    <group>
      <mesh position={[0, 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[5, 4, 4.5]} />
        <meshLambertMaterial map={getTexture(isHighlighted ? '#ba7a47' : '#9c5b2a')} color="white" />
      </mesh>
      <mesh position={[0, 4.2, 0]} castShadow>
        <boxGeometry args={[5.4, 0.6, 4.9]} />
        <meshLambertMaterial color="#4a2e18" />
      </mesh>
      <mesh position={[-1.4, 2, 2.28]}>
        <boxGeometry args={[1.2, 1.8, 0.05]} />
        <meshStandardMaterial
          color={isNight ? '#fde68a' : '#8a5a36'}
          emissive={isNight ? '#f59e0b' : '#000000'}
          emissiveIntensity={isNight ? 0.45 : 0}
        />
      </mesh>
      <mesh position={[1.4, 2, 2.28]}>
        <boxGeometry args={[1.2, 1.8, 0.05]} />
        <meshStandardMaterial
          color={isNight ? '#fde68a' : '#8a5a36'}
          emissive={isNight ? '#f59e0b' : '#000000'}
          emissiveIntensity={isNight ? 0.45 : 0}
        />
      </mesh>
      <mesh position={[0, 0.7, 2.6]}>
        <boxGeometry args={[0.6, 1.2, 0.6]} />
        <meshLambertMaterial color="#5c4033" />
      </mesh>
      <mesh position={[0, 1.35, 2.6]} rotation={[-0.3, 0, 0]}>
        <boxGeometry args={[0.8, 0.1, 0.6]} />
        <meshLambertMaterial color="#e74c3c" />
      </mesh>
    </group>
  )
}

// 6. Village: Contact
function Village({ isHighlighted, isNight }) {
  return (
    <group>
      <mesh position={[-1.5, 1.5, 0]} castShadow receiveShadow>
        <boxGeometry args={[3, 3, 3]} />
        <meshLambertMaterial map={getTexture(isHighlighted ? '#f39c12' : '#d68910')} color="white" />
      </mesh>
      <mesh position={[-1.5, 3.3, 0]} castShadow>
        <coneGeometry args={[2.5, 1.5, 4]} />
        <meshLambertMaterial color="#784212" />
      </mesh>
      <mesh position={[1.8, 1.2, 0]} castShadow>
        <boxGeometry args={[2.2, 2.4, 2.2]} />
        <meshLambertMaterial color="#e59866" />
      </mesh>
      <mesh position={[1.8, 2.7, 0]} castShadow>
        <coneGeometry args={[1.8, 1.2, 4]} />
        <meshLambertMaterial color="#b9770e" />
      </mesh>
      <mesh position={[0, 1.6, 2]}>
        <boxGeometry args={[0.2, 3.2, 0.2]} />
        <meshLambertMaterial color="#4a4a4a" />
      </mesh>
      <mesh position={[0, 3.2, 2]}>
        <boxGeometry args={[0.5, 0.5, 0.5]} />
        <meshStandardMaterial
          color="#f39c12"
          emissive="#fbbf24"
          emissiveIntensity={isNight ? 1.4 : 0.4}
        />
      </mesh>
    </group>
  )
}

// 7. Emerald Shrine: Career Goals
function EmeraldShrine({ isHighlighted, isNight }) {
  const gemRef = useRef()
  const reducedMotion = useReducedMotion()

  useFrame(({ clock }) => {
    if (!reducedMotion && gemRef.current) {
      gemRef.current.rotation.y = clock.getElapsedTime() * 1.4
      gemRef.current.position.y = 3.6 + Math.sin(clock.getElapsedTime() * 2) * 0.14
    }
  })

  return (
    <group>
      {/* Stone & Emerald Pedestal */}
      <mesh position={[0, 0.65, 0]} castShadow receiveShadow>
        <boxGeometry args={[3.2, 0.7, 3.2]} />
        <meshLambertMaterial color="#475569" />
      </mesh>
      <mesh position={[0, 1.35, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.2, 0.7, 2.2]} />
        <meshLambertMaterial map={getTexture(isHighlighted ? '#72e89d' : '#2e8b57')} color="white" />
      </mesh>
      {/* 4 Mini Obelisks */}
      {[
        [-1.25, -1.25],
        [1.25, -1.25],
        [-1.25, 1.25],
        [1.25, 1.25],
      ].map(([x, z], i) => (
        <mesh key={i} position={[x, 1.6, z]} castShadow>
          <boxGeometry args={[0.38, 2.2, 0.38]} />
          <meshLambertMaterial color="#334155" />
        </mesh>
      ))}
      {/* Floating Emerald Beacon */}
      <mesh ref={gemRef} position={[0, 3.6, 0]}>
        <octahedronGeometry args={[0.75, 0]} />
        <meshStandardMaterial
          color="#50C878"
          emissive="#22c55e"
          emissiveIntensity={isNight ? 1.0 : 0.45}
          roughness={0.15}
          metalness={0.5}
        />
      </mesh>
    </group>
  )
}

// Single Interactive Structure Container
function InteractiveStructure({ info, labelsVisible, isNight }) {
  const [isHovered, setIsHovered] = useState(false)
  const setActivePanel = useGameStore((s) => s.setActivePanel)
  const nearbyTarget = useGameStore((s) => s.nearbyTarget)

  const isNearby = nearbyTarget?.id === `building-${info.id}`
  const isHighlighted = isHovered || isNearby

  useEffect(() => {
    if (!labelsVisible) {
      setIsHovered(false)
      document.body.style.cursor = 'auto'
    }
  }, [labelsVisible])

  const handleClick = (e) => {
    e.stopPropagation()
    if (playerRuntime.isDraggingCamera) return
    soundManager.init()
    soundManager.play('open')
    setActivePanel(info.panel)
  }

  const renderModel = () => {
    switch (info.id) {
      case 'about':
        return <WoodenHouse isHighlighted={isHighlighted} isNight={isNight} />
      case 'skills':
        return <MiningArea isHighlighted={isHighlighted} isNight={isNight} />
      case 'projects':
        return <ConstructionZone isHighlighted={isHighlighted} />
      case 'achievements':
        return <DiamondPalace isHighlighted={isHighlighted} isNight={isNight} />
      case 'education':
        return <Library isHighlighted={isHighlighted} isNight={isNight} />
      case 'contact':
        return <Village isHighlighted={isHighlighted} isNight={isNight} />
      case 'goals':
        return <EmeraldShrine isHighlighted={isHighlighted} isNight={isNight} />
      default:
        return null
    }
  }

  return (
    <group
      position={info.position}
      onClick={handleClick}
      onPointerOver={(e) => {
        e.stopPropagation()
        setIsHovered(true)
        document.body.style.cursor = 'pointer'
      }}
      onPointerOut={() => {
        setIsHovered(false)
        document.body.style.cursor = 'auto'
      }}
    >
      {renderModel()}
      {labelsVisible && (
        <FloatingLabel
          name={info.name}
          subtitle={info.subtitle}
          emoji={info.emoji}
          isHighlighted={isHighlighted}
          isNearby={isNearby}
        />
      )}
      <mesh position={[0, 2, 0]} visible={false}>
        <boxGeometry args={[info.id === 'goals' ? 3.8 : 6, 5, info.id === 'goals' ? 3.8 : 6]} />
        <meshBasicMaterial />
      </mesh>
    </group>
  )
}

export default function Structures({ isNight = false }) {
  const activePanel = useGameStore((s) => s.activePanel)
  const settingsOpen = useGameStore((s) => s.settingsOpen)
  const dialogueOpen = useGameStore((s) => s.dialogueOpen)
  const creativeInventoryOpen = useGameStore((s) => s.creativeInventoryOpen)
  const labelsVisible = !activePanel && !settingsOpen && !dialogueOpen && !creativeInventoryOpen

  return (
    <group>
      {STRUCTURE_INFO.map((info) => (
        <InteractiveStructure
          key={info.id}
          info={info}
          labelsVisible={labelsVisible}
          isNight={isNight}
        />
      ))}
    </group>
  )
}
