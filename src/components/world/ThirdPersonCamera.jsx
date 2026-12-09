import { useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import useGameStore from '../../store/gameStore'
import { BUILDING_COLLIDERS, getMountainTerrainHeight } from '../../data/worldData'
import { playerRuntime } from '../../utils/playerInput'

const MIN_DISTANCE = 5.5
const MAX_DISTANCE = 24
const MIN_PITCH = 0.08
const MAX_PITCH = 1.25

function isInsideBuildingCollider(x, y, z) {
  for (let i = 0; i < BUILDING_COLLIDERS.length; i += 1) {
    const b = BUILDING_COLLIDERS[i]
    if (
      x > b.minX - 0.3 &&
      x < b.maxX + 0.3 &&
      z > b.minZ - 0.3 &&
      z < b.maxZ + 0.3 &&
      y < b.maxY + 0.4
    ) {
      return true
    }
  }
  return false
}

export default function ThirdPersonCamera() {
  const { camera, gl, size } = useThree()
  const targetRef = useRef(new THREE.Vector3(0, 2.3, 8))
  const camPosRef = useRef(new THREE.Vector3(0, 8, 20))
  const activePointerRef = useRef(null)
  const dragStartRef = useRef({ x: 0, y: 0 })
  const lastPosRef = useRef({ x: 0, y: 0 })

  // Adapt FOV on narrow mobile viewports so the player + surroundings remain clear
  useEffect(() => {
    const aspect = size.width / Math.max(size.height, 1)
    camera.fov = aspect < 0.7 ? 68 : aspect < 1.0 ? 62 : 55
    camera.updateProjectionMatrix()
  }, [camera, size.width, size.height])

  // Pointer drag rotation + mouse wheel zoom on the WebGL canvas
  useEffect(() => {
    const dom = gl.domElement

    const onPointerDown = (e) => {
      // Allow both Left-Click drag and Right-Click drag (Roblox style) to rotate camera
      if (e.button !== 0 && e.button !== 2) return
      if (activePointerRef.current !== null) return

      activePointerRef.current = e.pointerId
      dragStartRef.current = { x: e.clientX, y: e.clientY }
      lastPosRef.current = { x: e.clientX, y: e.clientY }
      playerRuntime.isDraggingCamera = false
    }

    const onContextMenu = (e) => {
      e.preventDefault()
    }

    const onPointerMove = (e) => {
      if (activePointerRef.current !== e.pointerId) return
      const dx = e.clientX - lastPosRef.current.x
      const dy = e.clientY - lastPosRef.current.y
      lastPosRef.current = { x: e.clientX, y: e.clientY }

      const totalDist = Math.hypot(
        e.clientX - dragStartRef.current.x,
        e.clientY - dragStartRef.current.y
      )
      if (totalDist >= 6) {
        playerRuntime.isDraggingCamera = true
      }

      const settings = useGameStore.getState().settings
      const sens =
        (settings.cameraSensitivity || 1) *
        (settings.mouseSensitivity || 1) *
        (e.pointerType === 'touch' ? 0.0075 : 0.0055)

      playerRuntime.cameraYaw -= dx * sens
      playerRuntime.cameraPitch = THREE.MathUtils.clamp(
        playerRuntime.cameraPitch + dy * sens,
        MIN_PITCH,
        MAX_PITCH
      )
    }

    const onPointerUp = (e) => {
      if (activePointerRef.current !== e.pointerId) return
      activePointerRef.current = null
      // Reset drag flag slightly after click events bubble
      window.setTimeout(() => {
        playerRuntime.isDraggingCamera = false
      }, 40)
    }

    const onWheel = (e) => {
      const state = useGameStore.getState()
      if (
        state.activePanel ||
        state.settingsOpen ||
        state.controlsHelpOpen ||
        state.dialogueOpen ||
        state.creativeInventoryOpen
      ) {
        return
      }
      e.preventDefault()
      playerRuntime.cameraDistance = THREE.MathUtils.clamp(
        playerRuntime.cameraDistance + e.deltaY * 0.012,
        MIN_DISTANCE,
        MAX_DISTANCE
      )
    }

    dom.addEventListener('pointerdown', onPointerDown)
    dom.addEventListener('contextmenu', onContextMenu)
    window.addEventListener('pointermove', onPointerMove)
    window.addEventListener('pointerup', onPointerUp)
    window.addEventListener('pointercancel', onPointerUp)
    dom.addEventListener('wheel', onWheel, { passive: false })

    return () => {
      dom.removeEventListener('pointerdown', onPointerDown)
      dom.removeEventListener('contextmenu', onContextMenu)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerup', onPointerUp)
      window.removeEventListener('pointercancel', onPointerUp)
      dom.removeEventListener('wheel', onWheel)
    }
  }, [gl])

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05)

    // Camera reset command: align behind player's facing yaw
    if (playerRuntime.resetCameraQueued) {
      playerRuntime.resetCameraQueued = false
      playerRuntime.cameraYaw = playerRuntime.yaw + Math.PI
      playerRuntime.cameraPitch = 0.42
      playerRuntime.cameraDistance = 12
    }

    // Desired focus point slightly above player's torso/head
    const desiredTargetX = playerRuntime.position.x
    const desiredTargetY = playerRuntime.position.y + 2.0
    const desiredTargetZ = playerRuntime.position.z

    const followAlpha = 1 - Math.exp(-10 * delta)
    targetRef.current.x = THREE.MathUtils.lerp(targetRef.current.x, desiredTargetX, followAlpha)
    targetRef.current.y = THREE.MathUtils.lerp(targetRef.current.y, desiredTargetY, followAlpha)
    targetRef.current.z = THREE.MathUtils.lerp(targetRef.current.z, desiredTargetZ, followAlpha)

    const dist = playerRuntime.cameraDistance
    const pitch = playerRuntime.cameraPitch
    const yaw = playerRuntime.cameraYaw

    const horizDist = dist * Math.cos(pitch)
    const vertOffset = dist * Math.sin(pitch)

    const dirX = Math.sin(yaw) * horizDist
    const dirZ = Math.cos(yaw) * horizDist

    // Ray-step collision clamp from target toward desired camera position
    let safeScale = 1
    const steps = 10
    for (let i = 1; i <= steps; i += 1) {
      const t = i / steps
      const sx = targetRef.current.x + dirX * t
      const sy = targetRef.current.y + vertOffset * t
      const sz = targetRef.current.z + dirZ * t
      const groundAtSample = getMountainTerrainHeight(sx, sz)
      if (isInsideBuildingCollider(sx, sy, sz) || sy < groundAtSample + 0.55) {
        safeScale = Math.max(0.28, (i - 1) / steps)
        break
      }
    }

    const desiredCamX = targetRef.current.x + dirX * safeScale
    const desiredCamZ = targetRef.current.z + dirZ * safeScale
    const minGroundAtCam = getMountainTerrainHeight(desiredCamX, desiredCamZ) + 0.75
    const desiredCamY = Math.max(minGroundAtCam, targetRef.current.y + vertOffset * safeScale)

    const camAlpha = 1 - Math.exp(-12 * delta)
    camPosRef.current.x = THREE.MathUtils.lerp(camPosRef.current.x, desiredCamX, camAlpha)
    camPosRef.current.y = THREE.MathUtils.lerp(camPosRef.current.y, desiredCamY, camAlpha)
    camPosRef.current.z = THREE.MathUtils.lerp(camPosRef.current.z, desiredCamZ, camAlpha)

    camera.position.copy(camPosRef.current)
    camera.lookAt(targetRef.current)
  })

  return null
}
