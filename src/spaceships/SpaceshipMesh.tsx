import React, { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { VehicleType } from '../store/useGameStore'

interface SpaceshipMeshProps {
  type: VehicleType
  position?: [number, number, number]
  rotationY?: number
}

export const SpaceshipMesh: React.FC<SpaceshipMeshProps> = ({ type, position = [0, 0, 0], rotationY = 0 }) => {
  const shipRef = useRef<THREE.Group>(null)

  useFrame((state) => {
    if (shipRef.current) {
      shipRef.current.position.y = Math.sin(state.clock.elapsedTime * 2) * 0.15
    }
  })

  const hullColor =
    type === 'benatar' ? '#ea580c' : type === 'chitauri_skiff' ? '#71717a' : type === 'helicarrier' ? '#334155' : '#1e293b'
  const glowColor = type === 'benatar' ? '#fb923c' : type === 'chitauri_skiff' ? '#a855f7' : '#38bdf8'

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <group ref={shipRef}>
        {/* Main Fuselage */}
        <mesh castShadow>
          <boxGeometry args={[2.2, 0.85, 5.2]} />
          <meshPhysicalMaterial color={hullColor} metalness={0.88} roughness={0.22} clearcoat={0.8} envMapIntensity={1.5} />
        </mesh>

        {/* Swept Wings */}
        <mesh position={[-2.6, 0, -0.4]} rotation={[0, 0.3, 0]} castShadow>
          <boxGeometry args={[3.4, 0.14, 1.8]} />
          <meshPhysicalMaterial color={hullColor} metalness={0.85} roughness={0.25} clearcoat={0.7} />
        </mesh>
        <mesh position={[2.6, 0, -0.4]} rotation={[0, -0.3, 0]} castShadow>
          <boxGeometry args={[3.4, 0.14, 1.8]} />
          <meshPhysicalMaterial color={hullColor} metalness={0.85} roughness={0.25} clearcoat={0.7} />
        </mesh>

        {/* Cockpit Canopy */}
        <mesh position={[0, 0.45, 1.6]}>
          <boxGeometry args={[1.3, 0.45, 1.6]} />
          <meshPhysicalMaterial color="#0284c7" metalness={0.2} roughness={0.05} clearcoat={1} transmission={0.4} />
        </mesh>

        {/* Thruster Engines (Selective Bloom) */}
        {[-0.7, 0.7].map((x, idx) => (
          <mesh key={idx} position={[x, 0, -2.65]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.32, 0.25, 0.3, 16]} />
            <meshStandardMaterial color={glowColor} emissive={glowColor} emissiveIntensity={3.5} toneMapped={false} />
          </mesh>
        ))}
      </group>
    </group>
  )
}
