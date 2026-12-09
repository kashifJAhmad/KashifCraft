import React, { useState, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { soundManager } from '../../utils/sounds'
import { playerRuntime } from '../../utils/playerInput'
import useReducedMotion from '../../utils/useReducedMotion'

const SHARED_CRACK_EDGE_GEO = new THREE.EdgesGeometry(new THREE.BoxGeometry(0.99, 0.99, 0.99))

export default function BreakableBlock({
  position,
  color,
  blockType,
  blockKey,
  isPickaxeEquipped,
  onBreak,
  onPlaceAbove,
  onHoverAbove,
  onHoverOut,
}) {
  const [stage, setStage] = useState(0) // 0 to 3
  const [isHovered, setIsHovered] = useState(false)
  const meshRef = useRef()
  const groupRef = useRef()
  const reducedMotion = useReducedMotion()
  const scaleRef = useRef(reducedMotion ? 1 : 0.3)

  // Placement bounce animation
  useFrame((_, delta) => {
    if (!groupRef.current) return
    scaleRef.current = reducedMotion ? 1 : Math.min(1, scaleRef.current + delta * 5)
    groupRef.current.scale.setScalar(scaleRef.current)
  })

  const handleClick = (e) => {
    e.stopPropagation()
    if (playerRuntime.isDraggingCamera) return
    soundManager.init()

    if (!isPickaxeEquipped && e.shiftKey) {
      playerRuntime.swingTimer = 0.22
      onPlaceAbove(position)
      return
    }

    if (isPickaxeEquipped) {
      playerRuntime.swingTimer = 0.28
      soundManager.play('break')
      onBreak(blockKey, position, color)
      return
    }

    playerRuntime.swingTimer = 0.2
    const nextStage = stage + 1
    if (nextStage >= 3) {
      soundManager.play('break')
      onBreak(blockKey, position, color)
    } else {
      setStage(nextStage)
      soundManager.play('crack')
    }
  }

  const displayColor = new THREE.Color(color)
  if (stage > 0) {
    displayColor.multiplyScalar(1 - stage * 0.15)
  }

  const isTorch = blockType?.id === 'torch'
  const isTransparent = Boolean(blockType?.transparent)
  const isLight = Boolean(blockType?.isLight)

  return (
    <group ref={groupRef} position={position} scale={reducedMotion ? 1 : scaleRef.current}>
      {isTorch ? (
        <group
          onClick={handleClick}
          onPointerOver={(e) => {
            e.stopPropagation()
            setIsHovered(true)
            document.body.style.cursor = 'crosshair'
          }}
          onPointerMove={(e) => {
            e.stopPropagation()
            onHoverAbove(position)
          }}
          onPointerOut={() => {
            setIsHovered(false)
            document.body.style.cursor = 'auto'
            onHoverOut()
          }}
        >
          {/* Wooden torch post */}
          <mesh position={[0, -0.15, 0]} castShadow>
            <boxGeometry args={[0.2, 0.7, 0.2]} />
            <meshLambertMaterial color="#784212" />
          </mesh>
          {/* Glowing ember top */}
          <mesh position={[0, 0.28, 0]}>
            <boxGeometry args={[0.26, 0.24, 0.26]} />
            <meshStandardMaterial
              color="#fde047"
              emissive="#f59e0b"
              emissiveIntensity={isHovered ? 1.8 : 1.3}
            />
          </mesh>
          <pointLight position={[0, 0.45, 0]} color="#fbbf24" intensity={2.2} distance={8} decay={2} />
        </group>
      ) : (
        <mesh
          ref={meshRef}
          onClick={handleClick}
          onPointerOver={(e) => {
            e.stopPropagation()
            setIsHovered(true)
            document.body.style.cursor = 'crosshair'
          }}
          onPointerMove={(e) => {
            e.stopPropagation()
            onHoverAbove(position)
          }}
          onPointerOut={() => {
            setIsHovered(false)
            document.body.style.cursor = 'auto'
            onHoverOut()
          }}
          castShadow={!isTransparent}
          receiveShadow
        >
          <boxGeometry args={[0.98, 0.98, 0.98]} />
          <meshStandardMaterial
            color={displayColor}
            emissive={isLight ? displayColor : isHovered ? displayColor : '#000000'}
            emissiveIntensity={isLight ? 0.65 : isHovered ? 0.22 : 0}
            transparent={isTransparent}
            opacity={isTransparent ? 0.62 : 1}
            roughness={isTransparent ? 0.15 : 0.8}
          />

          {/* Crack lines overlay when damaged */}
          {stage > 0 && (
            <lineSegments geometry={SHARED_CRACK_EDGE_GEO}>
              <lineBasicMaterial
                color="#000000"
                linewidth={stage * 2}
                transparent
                opacity={0.3 + stage * 0.25}
              />
            </lineSegments>
          )}
        </mesh>
      )}
    </group>
  )
}
