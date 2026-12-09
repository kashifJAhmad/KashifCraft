import React, { useRef, useEffect, useCallback } from 'react'
import { useFrame } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import * as THREE from 'three'
import useGameStore from '../../store/gameStore'
import { STRUCTURE_INFO, BUILD_AREA, BLOCK_TYPES } from '../../data/blockTypes'
import {
  BUILDING_COLLIDERS,
  TREE_POSITIONS,
  WORLD_BOUNDS,
  WATER_BOUNDS,
  NPC_GUIDE,
  CHECKPOINTS,
  COLLECTIBLES,
  WORLD_SIGNS,
  INTERACTIVE_PROPS,
  getMountainTerrainHeight,
} from '../../data/worldData'
import { playerRuntime } from '../../utils/playerInput'
import { soundManager } from '../../utils/sounds'
import useReducedMotion from '../../utils/useReducedMotion'

const PLAYER_RADIUS = 0.42
const WALK_SPEED = 6.2
const RUN_SPEED = 10.2
const JUMP_VELOCITY = 8.4
const GRAVITY = 22.0

function normalizeAngle(angle) {
  let a = angle
  while (a > Math.PI) a -= Math.PI * 2
  while (a < -Math.PI) a += Math.PI * 2
  return a
}

function shortestAngleDiff(from, to) {
  return normalizeAngle(to - from)
}

// Compute ground height at (x, z) including placed blocks, water pier, and terrain
function getGroundHeightAt(x, z, placedBlocks) {
  let groundY = 0.5 // Top surface of y=0 blocks

  // Mountain terrain check
  const mountainTop = getMountainTerrainHeight(x, z)
  if (mountainTop > groundY) {
    groundY = mountainTop
  }

  // Water pond basin (with extended wooden pier)
  if (
    x >= WATER_BOUNDS.minX - 0.5 &&
    x <= WATER_BOUNDS.maxX + 0.5 &&
    z >= WATER_BOUNDS.minZ - 0.5 &&
    z <= WATER_BOUNDS.maxZ + 0.5
  ) {
    const p = WATER_BOUNDS.pier
    const onPier = x >= p.minX && x <= p.maxX && z >= p.minZ && z <= p.maxZ
    groundY = onPier ? 0.56 : -0.2
  }

  // Check placed blocks in Build Area so player can jump onto placed blocks
  const gx = Math.round(x)
  const gz = Math.round(z)
  if (
    gx >= BUILD_AREA.minX &&
    gx <= BUILD_AREA.maxX &&
    gz >= BUILD_AREA.minZ &&
    gz <= BUILD_AREA.maxZ
  ) {
    for (let y = 1; y <= 6; y += 1) {
      if (placedBlocks[`${gx},${y},${gz}`] !== undefined) {
        const blockTop = y + 0.5
        if (blockTop > groundY) groundY = blockTop
      }
    }
  }

  return groundY
}

// Resolve horizontal collisions against buildings, trees, NPC, props, tall cliffs, and world bounds
function collidesAt(x, z, currentY, placedBlocks) {
  // World boundary
  if (
    x - PLAYER_RADIUS < WORLD_BOUNDS.minX ||
    x + PLAYER_RADIUS > WORLD_BOUNDS.maxX ||
    z - PLAYER_RADIUS < WORLD_BOUNDS.minZ ||
    z + PLAYER_RADIUS > WORLD_BOUNDS.maxZ
  ) {
    return true
  }

  // Buildings
  for (let i = 0; i < BUILDING_COLLIDERS.length; i += 1) {
    const c = BUILDING_COLLIDERS[i]
    if (
      x + PLAYER_RADIUS > c.minX &&
      x - PLAYER_RADIUS < c.maxX &&
      z + PLAYER_RADIUS > c.minZ &&
      z - PLAYER_RADIUS < c.maxZ &&
      currentY < c.maxY
    ) {
      return true
    }
  }

  // Tree trunks
  for (let i = 0; i < TREE_POSITIONS.length; i += 1) {
    const [tx, tz] = TREE_POSITIONS[i].pos
    const dx = x - tx
    const dz = z - tz
    if (dx * dx + dz * dz < (PLAYER_RADIUS + 0.45) * (PLAYER_RADIUS + 0.45)) {
      return true
    }
  }

  // NPC Guide personal space
  const ndx = x - NPC_GUIDE.position[0]
  const ndz = z - NPC_GUIDE.position[2]
  if (ndx * ndx + ndz * ndz < (PLAYER_RADIUS + 0.42) * (PLAYER_RADIUS + 0.42)) {
    return true
  }

  // Tall step-up prevention (> 1.15 blocks higher than player feet)
  const targetGround = getGroundHeightAt(x, z, placedBlocks)
  if (targetGround - currentY > 1.15) {
    return true
  }

  return false
}

export function triggerNearbyInteraction() {
  const state = useGameStore.getState()
  const target = state.nearbyTarget
  if (!target) return false

  soundManager.init()

  if (target.type === 'building') {
    soundManager.play('open')
    state.setActivePanel(target.panel)
    return true
  }
  if (target.type === 'npc') {
    soundManager.play('npc')
    state.openDialogue()
    return true
  }
  if (target.type === 'sign' || target.type === 'prop') {
    soundManager.play('open')
    state.showToast(`${target.title}: ${target.description}`)
    return true
  }
  if (target.type === 'checkpoint') {
    soundManager.play('checkpoint')
    state.activateCheckpoint(target.payload.id)
    state.showToast(`🚩 Checkpoint Saved: ${target.payload.name}`)
    return true
  }
  return false
}

export default function Player() {
  const groupRef = useRef()
  const visualRef = useRef()
  const headRef = useRef()
  const torsoRef = useRef()
  const leftArmRef = useRef()
  const rightArmRef = useRef()
  const leftLegRef = useRef()
  const rightLegRef = useRef()

  const activePanel = useGameStore((s) => s.activePanel)
  const settingsOpen = useGameStore((s) => s.settingsOpen)
  const controlsHelpOpen = useGameStore((s) => s.controlsHelpOpen)
  const dialogueOpen = useGameStore((s) => s.dialogueOpen)
  const creativeInventoryOpen = useGameStore((s) => s.creativeInventoryOpen)
  const hotbar = useGameStore((s) => s.hotbar)
  const selectedSlot = useGameStore((s) => s.selectedSlot)
  const reducedMotion = useReducedMotion()

  const activeSlot = hotbar[selectedSlot]
  const holdingPickaxe = activeSlot?.kind === 'tool' && activeSlot?.id === 'pickaxe'
  const heldBlock = activeSlot?.kind === 'block' ? BLOCK_TYPES[activeSlot.blockIndex] : null

  const walkCycleRef = useRef(0)
  const stepSoundTimerRef = useRef(0)
  const proximityTimerRef = useRef(0)
  const landingSquashRef = useRef(0)

  const isMenuBlocking = Boolean(
    activePanel || settingsOpen || controlsHelpOpen || dialogueOpen || creativeInventoryOpen
  )

  // Keyboard listener for WASD / Arrow Keys / Space / Shift / E
  useEffect(() => {
    const onKeyDown = (e) => {
      const target = e.target
      if (
        target?.isContentEditable ||
        ['INPUT', 'TEXTAREA', 'SELECT'].includes(target?.tagName)
      ) {
        return
      }

      const code = e.code
      playerRuntime.keys[code] = true

      if (isMenuBlocking) return

      if (code === 'Space') {
        e.preventDefault()
        if (playerRuntime.isGrounded) {
          playerRuntime.velocity.y = JUMP_VELOCITY
          playerRuntime.isGrounded = false
          soundManager.init()
          soundManager.play('jump')
        }
      } else if (code === 'KeyE') {
        e.preventDefault()
        triggerNearbyInteraction()
      }
    }

    const onKeyUp = (e) => {
      playerRuntime.keys[e.code] = false
    }

    const onBlur = () => {
      Object.keys(playerRuntime.keys).forEach((k) => {
        playerRuntime.keys[k] = false
      })
      playerRuntime.joystick.x = 0
      playerRuntime.joystick.y = 0
      playerRuntime.joystick.active = false
    }

    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)
    window.addEventListener('blur', onBlur)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
      window.removeEventListener('blur', onBlur)
    }
  }, [isMenuBlocking])

  // Check proximity to buildings, NPC, signs, props, checkpoints, collectibles
  const updateWorldInteractions = useCallback((px, py, pz) => {
    const state = useGameStore.getState()

    // 1. Auto-collect nearby crystals
    for (let i = 0; i < COLLECTIBLES.length; i += 1) {
      const item = COLLECTIBLES[i]
      if (state.collectedIds[item.id]) continue
      const dx = px - item.position[0]
      const dz = pz - item.position[2]
      const dy = py - (item.position[1] - 0.8)
      if (dx * dx + dz * dz < 1.85 * 1.85 && Math.abs(dy) < 2.2) {
        state.collectCrystal(item.id)
        soundManager.init()
        soundManager.play('collect')
        state.showToast(`✨ ${item.title}: ${item.fact}`)
      }
    }

    // 2. Auto-activate checkpoint pads when stepping onto them
    for (let i = 0; i < CHECKPOINTS.length; i += 1) {
      const cp = CHECKPOINTS[i]
      const dx = px - cp.position[0]
      const dz = pz - cp.position[2]
      if (dx * dx + dz * dz < 1.75 * 1.75) {
        if (!state.unlockedCheckpoints[cp.id]) {
          state.activateCheckpoint(cp.id)
          soundManager.init()
          soundManager.play('checkpoint')
          state.showToast(`🚩 Checkpoint Unlocked: ${cp.name}`)
        } else if (state.lastCheckpoint !== cp.id) {
          state.activateCheckpoint(cp.id)
        }
      }
    }

    // 3. Find closest interactive target for the [E] prompt
    let closest = null
    let bestDistSq = Infinity

    // NPC Guide
    {
      const dx = px - NPC_GUIDE.position[0]
      const dz = pz - NPC_GUIDE.position[2]
      const dSq = dx * dx + dz * dz
      if (dSq < NPC_GUIDE.radius * NPC_GUIDE.radius && dSq < bestDistSq) {
        bestDistSq = dSq
        closest = {
          id: NPC_GUIDE.id,
          type: 'npc',
          title: `${NPC_GUIDE.name} (${NPC_GUIDE.role})`,
          description: 'Talk to Aria for an interactive tour of KashifCraft.',
          actionLabel: 'Talk',
        }
      }
    }

    // Portfolio Buildings
    for (let i = 0; i < STRUCTURE_INFO.length; i += 1) {
      const s = STRUCTURE_INFO[i]
      const dx = px - s.position[0]
      const dz = pz - s.position[2]
      const dSq = dx * dx + dz * dz
      const range = 5.4
      if (dSq < range * range && dSq < bestDistSq) {
        bestDistSq = dSq
        // Mark area as explored just by discovering the structure up close
        if (!state.exploredAreas[s.panel]) {
          state.markAreaExplored(s.panel)
        }
        closest = {
          id: `building-${s.id}`,
          type: 'building',
          title: `${s.emoji} ${s.name}`,
          description: `Open ${s.subtitle} portfolio section.`,
          actionLabel: 'Explore',
          panel: s.panel,
        }
      }
    }

    // Signs
    for (let i = 0; i < WORLD_SIGNS.length; i += 1) {
      const sign = WORLD_SIGNS[i]
      const dx = px - sign.position[0]
      const dz = pz - sign.position[2]
      const dSq = dx * dx + dz * dz
      if (dSq < 2.8 * 2.8 && dSq < bestDistSq) {
        bestDistSq = dSq
        closest = {
          id: sign.id,
          type: 'sign',
          title: `🪧 ${sign.title}`,
          description: sign.text,
          actionLabel: 'Read',
        }
      }
    }

    // Decorative interactive props
    for (let i = 0; i < INTERACTIVE_PROPS.length; i += 1) {
      const prop = INTERACTIVE_PROPS[i]
      const dx = px - prop.position[0]
      const dz = pz - prop.position[2]
      const dSq = dx * dx + dz * dz
      if (dSq < prop.radius * prop.radius && dSq < bestDistSq) {
        bestDistSq = dSq
        closest = {
          id: prop.id,
          type: 'prop',
          title: prop.title,
          description: prop.description,
          actionLabel: 'Inspect',
        }
      }
    }

    state.setNearbyTarget(closest)
  }, [])

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05) // Clamp delta for stability on tab switch
    const state = useGameStore.getState()
    const placedBlocks = state.placedBlocks

    // Handle pending teleport (e.g. Return to Checkpoint)
    if (playerRuntime.teleportTo) {
      const [tx, ty, tz] = playerRuntime.teleportTo
      playerRuntime.position.set(tx, ty, tz)
      playerRuntime.velocity.set(0, 0, 0)
      playerRuntime.isGrounded = true
      playerRuntime.teleportTo = null
    }

    // Process mobile queued jump
    if (!isMenuBlocking && playerRuntime.mobileJumpQueued) {
      playerRuntime.mobileJumpQueued = false
      if (playerRuntime.isGrounded) {
        playerRuntime.velocity.y = JUMP_VELOCITY
        playerRuntime.isGrounded = false
        soundManager.init()
        soundManager.play('jump')
      }
    }

    // Gather movement input (WASD + Arrows + Virtual Joystick)
    let inputX = 0
    let inputZ = 0

    if (!isMenuBlocking) {
      const k = playerRuntime.keys
      if (k.KeyW || k.ArrowUp) inputZ -= 1
      if (k.KeyS || k.ArrowDown) inputZ += 1
      if (k.KeyA || k.ArrowLeft) inputX -= 1
      if (k.KeyD || k.ArrowRight) inputX += 1

      if (Math.abs(playerRuntime.joystick.x) > 0.05 || Math.abs(playerRuntime.joystick.y) > 0.05) {
        inputX += playerRuntime.joystick.x
        inputZ += playerRuntime.joystick.y
      }
    }

    const inputMag = Math.hypot(inputX, inputZ)
    const hasInput = inputMag > 0.05
    if (hasInput && inputMag > 1) {
      inputX /= inputMag
      inputZ /= inputMag
    }

    const isRunning =
      !isMenuBlocking &&
      hasInput &&
      Boolean(playerRuntime.keys.ShiftLeft || playerRuntime.keys.ShiftRight || playerRuntime.mobileRun)

    playerRuntime.isMoving = hasInput
    playerRuntime.isRunning = isRunning

    // Convert input relative to third-person camera yaw
    const camYaw = playerRuntime.cameraYaw
    const sinY = Math.sin(camYaw)
    const cosY = Math.cos(camYaw)
    // Forward direction projected on XZ = (-sinY, -cosY); Right = (cosY, -sinY)
    const worldDirX = inputX * cosY + inputZ * sinY
    const worldDirZ = -inputX * sinY + inputZ * cosY

    const targetSpeed = hasInput ? (isRunning ? RUN_SPEED : WALK_SPEED) * Math.min(1, inputMag) : 0
    const accel = playerRuntime.isGrounded ? 14 : 6
    playerRuntime.velocity.x = THREE.MathUtils.lerp(
      playerRuntime.velocity.x,
      worldDirX * targetSpeed,
      Math.min(1, accel * delta)
    )
    playerRuntime.velocity.z = THREE.MathUtils.lerp(
      playerRuntime.velocity.z,
      worldDirZ * targetSpeed,
      Math.min(1, accel * delta)
    )

    // Sliding collision resolution on X then Z
    const pos = playerRuntime.position
    const nextX = pos.x + playerRuntime.velocity.x * delta
    if (!collidesAt(nextX, pos.z, pos.y, placedBlocks)) {
      pos.x = nextX
    } else {
      playerRuntime.velocity.x = 0
    }

    const nextZ = pos.z + playerRuntime.velocity.z * delta
    if (!collidesAt(pos.x, nextZ, pos.y, placedBlocks)) {
      pos.z = nextZ
    } else {
      playerRuntime.velocity.z = 0
    }

    // Gravity & Vertical Ground Detection
    const wasGrounded = playerRuntime.isGrounded
    playerRuntime.velocity.y -= GRAVITY * delta
    pos.y += playerRuntime.velocity.y * delta

    const groundY = getGroundHeightAt(pos.x, pos.z, placedBlocks)
    if (pos.y <= groundY) {
      if (!wasGrounded && playerRuntime.velocity.y < -4) {
        landingSquashRef.current = 0.22
      }
      pos.y = groundY
      playerRuntime.velocity.y = 0
      playerRuntime.isGrounded = true
    } else if (pos.y > groundY + 0.08) {
      playerRuntime.isGrounded = false
    }

    // Smooth character rotation to face movement direction
    const horizSpeed = Math.hypot(playerRuntime.velocity.x, playerRuntime.velocity.z)
    if (horizSpeed > 0.35) {
      const targetYaw = Math.atan2(playerRuntime.velocity.x, playerRuntime.velocity.z)
      const diff = shortestAngleDiff(playerRuntime.yaw, targetYaw)
      playerRuntime.yaw = normalizeAngle(playerRuntime.yaw + diff * Math.min(1, 14 * delta))
    }

    // Gentle camera follow when steering left/right (A/D) without active mouse drag, plus Q/R manual camera turn
    if (!isMenuBlocking) {
      const k = playerRuntime.keys
      const turnRate = 1.9 * (state.settings?.cameraSensitivity || 1)
      if (k.KeyQ) playerRuntime.cameraYaw += turnRate * delta
      if (k.KeyR) playerRuntime.cameraYaw -= turnRate * delta

      // When moving left/right via keyboard/joystick and not dragging camera, softly swing camera toward travel heading
      if (hasInput && !playerRuntime.isDraggingCamera && Math.abs(inputX) > 0.25 && inputZ <= 0.25) {
        const desiredCamYaw = normalizeAngle(playerRuntime.yaw + Math.PI)
        const camDiff = shortestAngleDiff(playerRuntime.cameraYaw, desiredCamYaw)
        if (Math.abs(camDiff) < 2.3) {
          playerRuntime.cameraYaw = normalizeAngle(
            playerRuntime.cameraYaw + camDiff * Math.min(1, 1.35 * delta)
          )
        }
      }
    }

    // Apply transform to character group
    if (groupRef.current) {
      groupRef.current.position.copy(pos)
      groupRef.current.rotation.y = playerRuntime.yaw
    }

    // Smooth animation blending (Idle, Walk, Run, Jump)
    if (visualRef.current && leftArmRef.current && rightArmRef.current && leftLegRef.current && rightLegRef.current && torsoRef.current && headRef.current) {
      const speedRatio = Math.min(1.5, horizSpeed / WALK_SPEED)
      const freq = isRunning ? 14 : 9.5

      if (hasInput && playerRuntime.isGrounded) {
        walkCycleRef.current += delta * freq
        stepSoundTimerRef.current += delta * (isRunning ? 2.8 : 1.9)
        if (stepSoundTimerRef.current >= 1) {
          stepSoundTimerRef.current = 0
          soundManager.play('step')
        }
      } else {
        stepSoundTimerRef.current = 0.7
      }

      const swingAmp = !playerRuntime.isGrounded
        ? 0.65
        : hasInput
        ? (isRunning ? 0.9 : 0.62) * Math.min(1, speedRatio)
        : 0

      const swing = Math.sin(walkCycleRef.current) * swingAmp
      const targetLegL = !playerRuntime.isGrounded ? 0.5 : swing
      const targetLegR = !playerRuntime.isGrounded ? -0.45 : -swing
      const targetArmL = !playerRuntime.isGrounded ? -0.85 : -swing * 0.9
      const targetArmR = !playerRuntime.isGrounded ? -0.85 : swing * 0.9

      const blend = Math.min(1, 14 * delta)
      leftLegRef.current.rotation.x = THREE.MathUtils.lerp(leftLegRef.current.rotation.x, targetLegL, blend)
      rightLegRef.current.rotation.x = THREE.MathUtils.lerp(rightLegRef.current.rotation.x, targetLegR, blend)
      leftArmRef.current.rotation.x = THREE.MathUtils.lerp(leftArmRef.current.rotation.x, targetArmL, blend)

      // Right arm includes held-item pose + mining/placing swing
      let rightArmTargetX = targetArmR
      let rightArmTargetZ = 0
      if (holdingPickaxe && !hasInput && playerRuntime.isGrounded) {
        rightArmTargetX = -0.32
      }
      if (playerRuntime.swingTimer > 0) {
        playerRuntime.swingTimer = Math.max(0, playerRuntime.swingTimer - delta)
        const swingProgress = 1 - playerRuntime.swingTimer / 0.28
        const chop = Math.sin(swingProgress * Math.PI)
        rightArmTargetX = -0.5 - chop * 1.35
        rightArmTargetZ = -chop * 0.25
      }
      rightArmRef.current.rotation.x = THREE.MathUtils.lerp(
        rightArmRef.current.rotation.x,
        rightArmTargetX,
        Math.min(1, 22 * delta)
      )
      rightArmRef.current.rotation.z = THREE.MathUtils.lerp(
        rightArmRef.current.rotation.z,
        rightArmTargetZ,
        Math.min(1, 22 * delta)
      )

      // Subtle forward lean while running & idle breathing
      const lean = !playerRuntime.isGrounded ? 0.12 : isRunning ? 0.18 : hasInput ? 0.06 : 0
      torsoRef.current.rotation.x = THREE.MathUtils.lerp(torsoRef.current.rotation.x, lean, blend)

      const idleBob = !reducedMotion && !hasInput && playerRuntime.isGrounded
        ? Math.sin(performance.now() * 0.003) * 0.03
        : 0
      const runBob = !reducedMotion && hasInput && playerRuntime.isGrounded
        ? Math.abs(Math.sin(walkCycleRef.current)) * (isRunning ? 0.11 : 0.06)
        : 0

      // Landing squash & stretch recovery
      landingSquashRef.current = THREE.MathUtils.lerp(landingSquashRef.current, 0, Math.min(1, 12 * delta))
      const sy = 1 - landingSquashRef.current
      const sxz = 1 + landingSquashRef.current * 0.5
      visualRef.current.scale.set(sxz, sy, sxz)
      visualRef.current.position.y = idleBob + runBob

      // Subtle head counter-tilt
      headRef.current.rotation.y = THREE.MathUtils.lerp(
        headRef.current.rotation.y,
        hasInput ? 0 : Math.sin(performance.now() * 0.0012) * 0.12,
        blend * 0.5
      )
    }

    // Proximity checks (every ~90ms for minimal overhead)
    proximityTimerRef.current += delta
    if (proximityTimerRef.current >= 0.09) {
      proximityTimerRef.current = 0
      updateWorldInteractions(pos.x, pos.y, pos.z)
    }
  })

  return (
    <group ref={groupRef} position={[0, 0.5, 8]} rotation={[0, Math.PI, 0]}>
      <group ref={visualRef}>
        {/* Torso + Backpack */}
        <group ref={torsoRef} position={[0, 1.35, 0]}>
          {/* Developer Hoodie Torso */}
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.72, 0.88, 0.42]} />
            <meshLambertMaterial color="#0284c7" />
          </mesh>
          {/* Hoodie Accent Stripe */}
          <mesh position={[0, 0.02, 0.22]}>
            <boxGeometry args={[0.45, 0.22, 0.02]} />
            <meshLambertMaterial color="#f59e0b" />
          </mesh>
          {/* Explorer Backpack */}
          <mesh position={[0, 0.05, -0.28]} castShadow>
            <boxGeometry args={[0.52, 0.62, 0.2]} />
            <meshLambertMaterial color="#5c4033" />
          </mesh>
          <mesh position={[0, 0.18, -0.39]}>
            <boxGeometry args={[0.38, 0.18, 0.04]} />
            <meshLambertMaterial color="#fbbf24" />
          </mesh>

          {/* Head */}
          <group ref={headRef} position={[0, 0.78, 0]}>
            {/* Face / Skin */}
            <mesh castShadow>
              <boxGeometry args={[0.64, 0.64, 0.64]} />
              <meshLambertMaterial color="#d49a6a" />
            </mesh>
            {/* Styled Hair */}
            <mesh position={[0, 0.24, -0.02]} castShadow>
              <boxGeometry args={[0.68, 0.24, 0.68]} />
              <meshLambertMaterial color="#1f1610" />
            </mesh>
            <mesh position={[0, 0.12, -0.28]}>
              <boxGeometry args={[0.66, 0.42, 0.14]} />
              <meshLambertMaterial color="#1f1610" />
            </mesh>
            {/* Eyes (facing +Z in local player space) */}
            <mesh position={[-0.14, 0.02, 0.33]}>
              <boxGeometry args={[0.1, 0.1, 0.02]} />
              <meshBasicMaterial color="#111827" />
            </mesh>
            <mesh position={[0.14, 0.02, 0.33]}>
              <boxGeometry args={[0.1, 0.1, 0.02]} />
              <meshBasicMaterial color="#111827" />
            </mesh>
            {/* Smile */}
            <mesh position={[0, -0.14, 0.33]}>
              <boxGeometry args={[0.2, 0.05, 0.02]} />
              <meshBasicMaterial color="#7c2d12" />
            </mesh>
            {/* Developer Headset */}
            <mesh position={[-0.35, 0.04, 0]}>
              <boxGeometry args={[0.08, 0.24, 0.24]} />
              <meshLambertMaterial color="#10b981" />
            </mesh>
            <mesh position={[0.35, 0.04, 0]}>
              <boxGeometry args={[0.08, 0.24, 0.24]} />
              <meshLambertMaterial color="#10b981" />
            </mesh>
            <mesh position={[0, 0.38, 0]}>
              <boxGeometry args={[0.72, 0.07, 0.1]} />
              <meshLambertMaterial color="#111827" />
            </mesh>
          </group>

          {/* Left Arm (pivoted at shoulder) */}
          <group ref={leftArmRef} position={[-0.51, 0.32, 0]}>
            <mesh position={[0, -0.35, 0]} castShadow>
              <boxGeometry args={[0.26, 0.78, 0.28]} />
              <meshLambertMaterial color="#0369a1" />
            </mesh>
            <mesh position={[0, -0.74, 0]}>
              <boxGeometry args={[0.24, 0.16, 0.26]} />
              <meshLambertMaterial color="#d49a6a" />
            </mesh>
          </group>

          {/* Right Arm (pivoted at shoulder) + Equipped Pickaxe or Held Block */}
          <group ref={rightArmRef} position={[0.51, 0.32, 0]}>
            <mesh position={[0, -0.35, 0]} castShadow>
              <boxGeometry args={[0.26, 0.78, 0.28]} />
              <meshLambertMaterial color="#0369a1" />
            </mesh>
            <mesh position={[0, -0.74, 0]}>
              <boxGeometry args={[0.24, 0.16, 0.26]} />
              <meshLambertMaterial color="#d49a6a" />
            </mesh>

            {/* 3D Pickaxe visibly held in hand when Pickaxe slot is selected */}
            {holdingPickaxe && (
              <group position={[0.02, -0.76, 0.22]} rotation={[0.45, 0, 0]}>
                {/* Wooden Handle */}
                <mesh position={[0, 0.1, 0.16]} rotation={[Math.PI / 2.2, 0, 0]} castShadow>
                  <boxGeometry args={[0.09, 0.85, 0.09]} />
                  <meshLambertMaterial color="#784212" />
                </mesh>
                {/* Pickaxe Head Crossbar */}
                <mesh position={[0, 0.2, 0.56]} castShadow>
                  <boxGeometry args={[0.12, 0.66, 0.14]} />
                  <meshStandardMaterial color="#4AEDD9" emissive="#06b6d4" emissiveIntensity={0.22} metalness={0.35} roughness={0.3} />
                </mesh>
                {/* Curved Tips */}
                <mesh position={[0, 0.52, 0.45]} rotation={[0.5, 0, 0]}>
                  <boxGeometry args={[0.1, 0.22, 0.11]} />
                  <meshStandardMaterial color="#7DF9F1" emissive="#06b6d4" emissiveIntensity={0.2} />
                </mesh>
                <mesh position={[0, -0.12, 0.45]} rotation={[-0.5, 0, 0]}>
                  <boxGeometry args={[0.1, 0.22, 0.11]} />
                  <meshStandardMaterial color="#7DF9F1" emissive="#06b6d4" emissiveIntensity={0.2} />
                </mesh>
              </group>
            )}

            {/* Held Torch or Block in hand when a block slot is selected */}
            {heldBlock && heldBlock.id === 'torch' && (
              <group position={[0, -0.74, 0.22]} rotation={[0.45, 0, 0]}>
                <mesh position={[0, 0.12, 0.05]}>
                  <boxGeometry args={[0.1, 0.48, 0.1]} />
                  <meshLambertMaterial color="#784212" />
                </mesh>
                <mesh position={[0, 0.4, 0.05]}>
                  <boxGeometry args={[0.14, 0.16, 0.14]} />
                  <meshStandardMaterial color="#fde047" emissive="#f59e0b" emissiveIntensity={1.2} />
                </mesh>
              </group>
            )}

            {heldBlock && heldBlock.id !== 'torch' && (
              <mesh position={[0, -0.74, 0.22]} rotation={[0.25, 0.35, 0]} castShadow>
                <boxGeometry args={[0.26, 0.26, 0.26]} />
                <meshStandardMaterial
                  color={heldBlock.color}
                  emissive={heldBlock.isLight ? heldBlock.color : '#000000'}
                  emissiveIntensity={heldBlock.isLight ? 0.6 : 0}
                  transparent={Boolean(heldBlock.transparent)}
                  opacity={heldBlock.transparent ? 0.65 : 1}
                />
              </mesh>
            )}
          </group>
        </group>

        {/* Left Leg (pivoted at hip) */}
        <group ref={leftLegRef} position={[-0.19, 0.9, 0]}>
          <mesh position={[0, -0.38, 0]} castShadow>
            <boxGeometry args={[0.3, 0.76, 0.32]} />
            <meshLambertMaterial color="#1e293b" />
          </mesh>
          {/* Sneaker */}
          <mesh position={[0, -0.81, 0.04]} castShadow>
            <boxGeometry args={[0.32, 0.16, 0.4]} />
            <meshLambertMaterial color="#e2e8f0" />
          </mesh>
        </group>

        {/* Right Leg (pivoted at hip) */}
        <group ref={rightLegRef} position={[0.19, 0.9, 0]}>
          <mesh position={[0, -0.38, 0]} castShadow>
            <boxGeometry args={[0.3, 0.76, 0.32]} />
            <meshLambertMaterial color="#1e293b" />
          </mesh>
          {/* Sneaker */}
          <mesh position={[0, -0.81, 0.04]} castShadow>
            <boxGeometry args={[0.32, 0.16, 0.4]} />
            <meshLambertMaterial color="#e2e8f0" />
          </mesh>
        </group>
      </group>

      {/* Player Name Tag */}
      {!isMenuBlocking && (
        <Html position={[0, 2.95, 0]} center distanceFactor={14} zIndexRange={[15, 0]}>
          <div className="pointer-events-none select-none bg-black/75 px-2 py-0.5 rounded text-[8px] font-pixel text-emerald-300 whitespace-nowrap border border-emerald-500/80 shadow">
            Kashif
          </div>
        </Html>
      )}
    </group>
  )
}
