import React from 'react'
import { getTexture } from '../../utils/textures'
import { TREE_POSITIONS } from '../../data/worldData'
import useGameStore from '../../store/gameStore'

function Tree({ position, height = 4, leafColor = '#2e7d32', trunkColor = '#5c4033', variant = 0, showShadows }) {
  const [x, z] = position
  const canopyLayers = [
    [[3, 1, 3], [2.5, 1, 2.5], [1.5, 0.8, 1.5]],
    [[3.6, 1, 3.6], [2.8, 1, 2.8], [1.8, 0.8, 1.8]],
    [[2.5, 1, 2.5], [2.2, 1, 2.2], [2, 0.8, 2]],
  ][variant % 3]

  return (
    <group position={[x, 0.5, z]}>
      {/* Trunk */}
      <mesh position={[0, height / 2, 0]} castShadow={showShadows}>
        <boxGeometry args={[variant === 2 ? 0.75 : 0.9, height, variant === 2 ? 0.75 : 0.9]} />
        <meshLambertMaterial map={getTexture(trunkColor, 0.2)} color="white" />
      </mesh>

      {/* Canopy Layer 1 */}
      <mesh position={[0, height - 0.5, 0]} castShadow={showShadows}>
        <boxGeometry args={canopyLayers[0]} />
        <meshLambertMaterial map={getTexture(leafColor, 0.12)} color="white" />
      </mesh>

      {/* Canopy Layer 2 */}
      <mesh position={[0, height + 0.5, 0]} castShadow={showShadows}>
        <boxGeometry args={canopyLayers[1]} />
        <meshLambertMaterial map={getTexture(leafColor, 0.12)} color="white" />
      </mesh>

      {/* Canopy Layer 3 */}
      <mesh position={[0, height + 1.3, 0]} castShadow={showShadows}>
        <boxGeometry args={canopyLayers[2]} />
        <meshLambertMaterial map={getTexture(leafColor, 0.12)} color="white" />
      </mesh>
    </group>
  )
}

export default function Trees() {
  const graphicsQuality = useGameStore((s) => s.settings.graphicsQuality)
  const showShadows = graphicsQuality !== 'low'

  return (
    <group>
      {TREE_POSITIONS.map((t, idx) => (
        <Tree
          key={idx}
          position={t.pos}
          height={t.h}
          leafColor={t.leaves}
          variant={idx % 3}
          showShadows={showShadows}
        />
      ))}
    </group>
  )
}
