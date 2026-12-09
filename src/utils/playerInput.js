import * as THREE from 'three'

/**
 * High-frequency mutable game state shared between HUD controls,
 * keyboard listeners, Player physics, and ThirdPersonCamera.
 * Kept outside React/Zustand state to prevent 60fps re-renders.
 */
export const playerRuntime = {
  // Player world position (feet center at ground y = 0.5)
  position: new THREE.Vector3(0, 0.5, 8),
  velocity: new THREE.Vector3(0, 0, 0),
  yaw: Math.PI, // Facing north (-Z) toward the Build Area & World
  isGrounded: true,
  isRunning: false,
  isMoving: false,

  // Camera spherical coordinates relative to player
  cameraYaw: 0, // 0 means camera sits behind +Z looking toward -Z
  cameraPitch: 0.42, // radians above horizon
  cameraDistance: 12,
  isDraggingCamera: false,

  // Virtual joystick vector (-1 to 1)
  joystick: { x: 0, y: 0, active: false },

  // Mobile button flags
  mobileRun: false,
  mobileJumpQueued: false,

  // Keyboard state map
  keys: Object.create(null),

  // Pending commands
  teleportTo: null, // [x, y, z]
  resetCameraQueued: false,
  swingTimer: 0, // Right-arm tool/block swing animation timer
}

export function resetPlayerRuntime(spawn = [0, 0.5, 8]) {
  playerRuntime.position.set(spawn[0], spawn[1], spawn[2])
  playerRuntime.velocity.set(0, 0, 0)
  playerRuntime.yaw = Math.PI
  playerRuntime.cameraYaw = 0
  playerRuntime.cameraPitch = 0.42
  playerRuntime.isGrounded = true
  playerRuntime.isMoving = false
}
