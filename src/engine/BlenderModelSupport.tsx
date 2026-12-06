import React, { useEffect, useState } from 'react'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import * as THREE from 'three'

interface BlenderModelProps {
  url: string
  position?: [number, number, number]
  rotationY?: number
  scale?: number
  onFailed?: () => void
}

export const BlenderGLBModel: React.FC<BlenderModelProps> = ({
  url,
  position = [0, 0, 0],
  rotationY = 0,
  scale = 1,
  onFailed,
}) => {
  const [scene, setScene] = useState<THREE.Group | null>(null)

  useEffect(() => {
    let active = true
    const loader = new GLTFLoader()
    loader.load(
      url,
      (gltf) => {
        if (!active) return
        gltf.scene.traverse((obj) => {
          if ((obj as THREE.Mesh).isMesh) {
            obj.castShadow = true
            obj.receiveShadow = true
          }
        })
        setScene(gltf.scene)
      },
      undefined,
      () => {
        if (active) onFailed?.()
      }
    )
    return () => {
      active = false
    }
  }, [url, onFailed])

  if (!scene) return null

  return <primitive object={scene} position={position} rotation={[0, rotationY, 0]} scale={[scale, scale, scale]} />
}
