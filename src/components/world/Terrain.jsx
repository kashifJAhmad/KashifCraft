import React, { useMemo, useRef, useEffect } from 'react'
import * as THREE from 'three'
import { BUILD_AREA } from '../../data/blockTypes'
import { getTexture } from '../../utils/textures'
import { getMountainTerrainHeight, WATER_BOUNDS } from '../../data/worldData'
import useGameStore from '../../store/gameStore'

const SHARED_BUILD_BORDER_GEO = new THREE.EdgesGeometry(new THREE.BoxGeometry(8.1, 0.1, 8.1))

export default function Terrain() {
  const normalMeshRef = useRef()
  const buildMeshRef = useRef()
  const pathMeshRef = useRef()
  const plazaMeshRef = useRef()
  const mountainMeshRef = useRef()
  const snowCapMeshRef = useRef()
  const flowerMeshRef = useRef()

  const graphicsQuality = useGameStore((s) => s.settings.graphicsQuality)

  // Generate expanded 81x81 terrain layout (-40 to +40)
  const {
    normalBlocks,
    buildBlocks,
    pathBlocks,
    plazaBlocks,
    mountainBlocks,
    snowCapBlocks,
    flowerTufts,
  } = useMemo(() => {
    const normal = []
    const build = []
    const paths = []
    const plaza = []
    const mountains = []
    const snowCaps = []
    const flowers = []

    const isPath = (x, z) => {
      // North-South main avenue (Library at z=-25 to Village at z=26)
      if (Math.abs(x) <= 1 && z >= -30 && z <= 27) return true
      // West boulevard (x=-24 to 0) + West district street (z=-14 to 16)
      if (Math.abs(z) <= 1 && x >= -28 && x <= 0) return true
      if (Math.abs(x + 24) <= 1 && z >= -14 && z <= 16) return true
      // East boulevard (x=0 to 24) + East district street (z=-14 to 4)
      if (Math.abs(z) <= 1 && x >= 0 && x <= 25) return true
      if (Math.abs(x - 24) <= 1 && z >= -14 && z <= 4) return true
      // Lakeside Pier walkway at z=20
      if (Math.abs(z - 20) <= 1 && x >= 0 && x <= 16) return true
      return false
    }

    const isSpawnPlaza = (x, z) => {
      return x >= -3 && x <= 3 && z >= 6 && z <= 11
    }

    const isWater = (x, z) => {
      return (
        x >= WATER_BOUNDS.minX &&
        x <= WATER_BOUNDS.maxX &&
        z >= WATER_BOUNDS.minZ &&
        z <= WATER_BOUNDS.maxZ
      )
    }

    const isBuildArea = (x, z) => {
      return x >= BUILD_AREA.minX && x <= BUILD_AREA.maxX && z >= BUILD_AREA.minZ && z <= BUILD_AREA.maxZ
    }

    let seed = 42
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0
      return seed / 4294967296
    }

    for (let x = -40; x <= 40; x += 1) {
      for (let z = -40; z <= 40; z += 1) {
        if (isWater(x, z)) continue

        if (isBuildArea(x, z)) {
          build.push([x, 0, z])
          continue
        }

        const mTop = getMountainTerrainHeight(x, z)
        if (mTop > 0.5) {
          const mHeight = Math.round(mTop - 0.5)
          for (let y = 0; y <= mHeight; y += 1) {
            if (y === mHeight && mHeight >= 3) {
              snowCaps.push([x, y, z])
            } else {
              mountains.push([x, y, z])
            }
          }
          continue
        }

        if (isSpawnPlaza(x, z)) {
          plaza.push([x, 0, z])
        } else if (isPath(x, z)) {
          paths.push([x, 0, z])
        } else {
          normal.push([x, 0, z])
          if (rand() > 0.92 && Math.abs(x) < 35 && Math.abs(z) < 35) {
            flowers.push([x + (rand() - 0.5) * 0.3, 0.62, z + (rand() - 0.5) * 0.3, rand()])
          }
        }
      }
    }

    return {
      normalBlocks: normal,
      buildBlocks: build,
      pathBlocks: paths,
      plazaBlocks: plaza,
      mountainBlocks: mountains,
      snowCapBlocks: snowCaps,
      flowerTufts: flowers,
    }
  }, [])

  const tempObject = useMemo(() => new THREE.Object3D(), [])

  useEffect(() => {
    const populate = (ref, list, scaleY = 1, tintVariation = 0) => {
      if (!ref.current) return
      const tint = new THREE.Color()
      list.forEach((pos, i) => {
        tempObject.position.set(pos[0], pos[1], pos[2])
        tempObject.scale.set(1, scaleY, 1)
        tempObject.updateMatrix()
        ref.current.setMatrixAt(i, tempObject.matrix)
        if (tintVariation > 0) {
          const shade = 1 + (((i * 37) % 13) - 6) * tintVariation
          tint.setRGB(shade, shade, shade)
          ref.current.setColorAt(i, tint)
        }
      })
      ref.current.instanceMatrix.needsUpdate = true
      if (ref.current.instanceColor) ref.current.instanceColor.needsUpdate = true
    }

    populate(normalMeshRef, normalBlocks, 1, 0.012)
    populate(buildMeshRef, buildBlocks)
    populate(pathMeshRef, pathBlocks, 1, 0.01)
    populate(plazaMeshRef, plazaBlocks)
    populate(mountainMeshRef, mountainBlocks, 1, 0.012)
    populate(snowCapMeshRef, snowCapBlocks, 1, 0.008)

    if (flowerMeshRef.current) {
      const color = new THREE.Color()
      flowerTufts.forEach((f, i) => {
        tempObject.position.set(f[0], f[1], f[2])
        tempObject.scale.set(1, 1, 1)
        tempObject.updateMatrix()
        flowerMeshRef.current.setMatrixAt(i, tempObject.matrix)
        color.set(f[3] > 0.66 ? '#fde047' : f[3] > 0.33 ? '#fb7185' : '#4ade80')
        flowerMeshRef.current.setColorAt(i, color)
      })
      flowerMeshRef.current.instanceMatrix.needsUpdate = true
      if (flowerMeshRef.current.instanceColor) {
        flowerMeshRef.current.instanceColor.needsUpdate = true
      }
    }
  }, [normalBlocks, buildBlocks, pathBlocks, plazaBlocks, mountainBlocks, snowCapBlocks, flowerTufts, tempObject])

  return (
    <group>
      {/* Normal Grass Terrain */}
      <instancedMesh ref={normalMeshRef} args={[null, null, normalBlocks.length]} receiveShadow>
        <boxGeometry args={[1, 1, 1]} />
        <meshLambertMaterial map={getTexture('#5ca832', 0.18)} color="white" />
      </instancedMesh>

      {/* Build Area Foundation */}
      <instancedMesh ref={buildMeshRef} args={[null, null, buildBlocks.length]} receiveShadow>
        <boxGeometry args={[1, 1, 1]} />
        <meshLambertMaterial map={getTexture('#3f7a22', 0.1)} color="white" />
      </instancedMesh>

      {/* Build Area Golden Border */}
      <lineSegments position={[-0.5, 0.52, -0.5]} geometry={SHARED_BUILD_BORDER_GEO}>
        <lineBasicMaterial color="#FFD700" linewidth={2} />
      </lineSegments>

      {/* Spawn Plaza Stone Tiles */}
      <instancedMesh ref={plazaMeshRef} args={[null, null, plazaBlocks.length]} receiveShadow>
        <boxGeometry args={[1, 1, 1]} />
        <meshLambertMaterial map={getTexture('#64748b', 0.12)} color="white" />
      </instancedMesh>

      {/* Cobblestone / Dirt Paths */}
      <instancedMesh ref={pathMeshRef} args={[null, null, pathBlocks.length]} receiveShadow>
        <boxGeometry args={[1, 0.96, 1]} />
        <meshLambertMaterial map={getTexture('#948065', 0.2)} color="white" />
      </instancedMesh>

      {/* Mountain & Hill Blocks */}
      <instancedMesh ref={mountainMeshRef} args={[null, null, mountainBlocks.length]} receiveShadow castShadow>
        <boxGeometry args={[1, 1, 1]} />
        <meshLambertMaterial map={getTexture('#7f8c8d', 0.2)} color="white" />
      </instancedMesh>

      {/* Snow / Granite Mountain Caps */}
      {snowCapBlocks.length > 0 && (
        <instancedMesh ref={snowCapMeshRef} args={[null, null, snowCapBlocks.length]} receiveShadow castShadow>
          <boxGeometry args={[1, 1, 1]} />
          <meshLambertMaterial map={getTexture('#e2e8f0', 0.08)} color="white" />
        </instancedMesh>
      )}

      {/* Decorative Grass & Wildflowers */}
      {graphicsQuality !== 'low' && flowerTufts.length > 0 && (
        <instancedMesh ref={flowerMeshRef} args={[null, null, flowerTufts.length]}>
          <boxGeometry args={[0.24, 0.28, 0.24]} />
          <meshLambertMaterial />
        </instancedMesh>
      )}
    </group>
  )
}
