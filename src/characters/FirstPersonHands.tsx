import React, { useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { HeroCharacter } from '../store/useGameStore'

interface FirstPersonHandsProps {
  hero: HeroCharacter
}

export const FirstPersonHands: React.FC<FirstPersonHandsProps> = ({ hero }) => {
  const groupRef = useRef<THREE.Group>(null)
  const { camera } = useThree()

  useFrame((state) => {
    if (!groupRef.current) return
    const t = state.clock.elapsedTime
    groupRef.current.position.copy(camera.position)
    groupRef.current.quaternion.copy(camera.quaternion)
    // Subtle breathing bob in eye-view
    groupRef.current.translateY(-0.28 + Math.sin(t * 2.5) * 0.008)
    groupRef.current.translateZ(-0.48)
  })

  return (
    <group ref={groupRef}>
      {/* Left Hand / Shield / Bow */}
      <group position={[-0.32, -0.05, 0]} rotation={[0.25, 0.2, 0]}>
        <mesh>
          <boxGeometry args={[0.11, 0.11, 0.34]} />
          <meshPhysicalMaterial
            color={hero.primaryColor}
            metalness={hero.metalness}
            roughness={hero.roughness}
            clearcoat={hero.clearcoat}
          />
        </mesh>
        {hero.id === 'captain_america' && (
          <mesh position={[-0.08, 0.04, -0.08]} rotation={[0, 0.6, 0]}>
            <cylinderGeometry args={[0.28, 0.28, 0.03, 32]} />
            <meshPhysicalMaterial color="#b91c1c" metalness={0.92} roughness={0.14} clearcoat={1} />
          </mesh>
        )}
      </group>

      {/* Right Hand / Repulsor / Mjolnir / Web-Shooter */}
      <group position={[0.32, -0.05, 0]} rotation={[0.25, -0.2, 0]}>
        <mesh>
          <boxGeometry args={[0.11, 0.11, 0.34]} />
          <meshPhysicalMaterial
            color={hero.secondaryColor}
            metalness={hero.metalness}
            roughness={hero.roughness}
            clearcoat={hero.clearcoat}
          />
        </mesh>
        {(hero.hasJarvis || hero.id.includes('spider')) && (
          <mesh position={[0, 0, -0.18]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.04, 0.04, 0.02, 16]} />
            <meshStandardMaterial
              color={hero.accentColor}
              emissive={hero.accentColor}
              emissiveIntensity={3}
              toneMapped={false}
            />
          </mesh>
        )}
        {hero.id === 'thor_odinson' && (
          <group position={[0, 0.12, -0.18]} rotation={[0.3, 0, 0]}>
            <mesh>
              <cylinderGeometry args={[0.02, 0.02, 0.42, 8]} />
              <meshStandardMaterial color="#78350f" />
            </mesh>
            <mesh position={[0, 0.2, 0]}>
              <boxGeometry args={[0.14, 0.12, 0.22]} />
              <meshPhysicalMaterial color="#94a3b8" metalness={0.95} roughness={0.15} />
            </mesh>
          </group>
        )}
      </group>
    </group>
  )
}
