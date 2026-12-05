import React from 'react'
import { VehicleType } from '../store/useGameStore'

interface VehicleMeshProps {
  type: VehicleType
  position?: [number, number, number]
  rotationY?: number
}

export const VehicleMesh: React.FC<VehicleMeshProps> = ({ type, position = [0, 0, 0], rotationY = 0 }) => {
  if (type === 'none') return null

  const isMoto = type === 'moto'
  const isSupercar = type === 'supercar'
  const bodyColor = isSupercar ? '#b91c1c' : isMoto ? '#1e293b' : '#0f172a'

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Chassis */}
      <mesh position={[0, isMoto ? 0.55 : 0.65, 0]} castShadow receiveShadow>
        <boxGeometry args={[isMoto ? 0.55 : 1.9, isMoto ? 0.45 : 0.65, isMoto ? 2.1 : 4.2]} />
        <meshPhysicalMaterial color={bodyColor} metalness={0.85} roughness={0.14} clearcoat={1} envMapIntensity={1.6} />
      </mesh>

      {/* Cabin / Windshield (Car & SUV) */}
      {!isMoto && (
        <mesh position={[0, 1.18, -0.2]} castShadow>
          <boxGeometry args={[1.65, 0.55, isSupercar ? 1.9 : 2.5]} />
          <meshPhysicalMaterial color="#020617" metalness={0.2} roughness={0.05} clearcoat={1} transmission={0.35} />
        </mesh>
      )}

      {/* Headlights (Selective Bloom) */}
      <mesh position={[isMoto ? 0 : -0.65, isMoto ? 0.68 : 0.68, isMoto ? 1.06 : 2.12]}>
        <boxGeometry args={[isMoto ? 0.25 : 0.35, 0.14, 0.05]} />
        <meshStandardMaterial color="#fef08a" emissive="#fef08a" emissiveIntensity={3.2} toneMapped={false} />
      </mesh>
      {!isMoto && (
        <mesh position={[0.65, 0.68, 2.12]}>
          <boxGeometry args={[0.35, 0.14, 0.05]} />
          <meshStandardMaterial color="#fef08a" emissive="#fef08a" emissiveIntensity={3.2} toneMapped={false} />
        </mesh>
      )}

      {/* Wheels */}
      {(isMoto ? [[0, 0.35, 0.75], [0, 0.35, -0.75]] : [[-0.95, 0.35, 1.3], [0.95, 0.35, 1.3], [-0.95, 0.35, -1.3], [0.95, 0.35, -1.3]]).map(
        (pos, i) => (
          <mesh key={i} position={pos as [number, number, number]} rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.35, 0.35, 0.26, 20]} />
            <meshStandardMaterial color="#18181b" roughness={0.85} />
          </mesh>
        )
      )}
    </group>
  )
}
