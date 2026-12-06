import React, { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import { RigidBody } from '@react-three/rapier'
import * as THREE from 'three'
import { useGameStore } from '../store/useGameStore'
import { BlenderGLBModel } from '../engine/BlenderModelSupport'

export const WorldEnvironment3D: React.FC = () => {
  const { location, isNight, setActiveModal, playWithKidsAtPark, setLocation } = useGameStore()
  const ferrisRef = useRef<THREE.Group>(null)
  const carouselRef = useRef<THREE.Group>(null)

  useFrame((_, delta) => {
    if (ferrisRef.current) ferrisRef.current.rotation.z += delta * 0.35
    if (carouselRef.current) carouselRef.current.rotation.y += delta * 0.7
  })

  const isCosmic =
    location === 'deep_space' ||
    location === 'knowhere' ||
    location === 'vormir' ||
    location === 'titan' ||
    location === 'quantum_realm'

  const groundColor =
    location === 'stark_tower_hq'
      ? '#0f172a'
      : location === 'cave'
      ? '#292524'
      : location === 'asgard'
      ? '#475569'
      : location === 'titan'
      ? '#7c2d12'
      : location === 'vormir'
      ? '#1e1b4b'
      : location === 'knowhere'
      ? '#31102f'
      : location === 'deep_space'
      ? '#030712'
      : location === 'quantum_realm'
      ? '#3b0764'
      : location === 'wakanda'
      ? '#14532d'
      : isNight
      ? '#0f172a'
      : '#1e293b'

  return (
    <group>
      {/* Physics Ground Plane */}
      <RigidBody type="fixed" colliders="cuboid">
        <mesh position={[0, -0.5, 0]} receiveShadow>
          <boxGeometry args={[240, 1, 240]} />
          <meshPhysicalMaterial
            color={groundColor}
            roughness={location === 'stark_tower_hq' ? 0.16 : 0.78}
            metalness={location === 'stark_tower_hq' ? 0.35 : 0.08}
          />
        </mesh>
      </RigidBody>

      {/* BLENDER-GENERATED INTERIOR BUILDING (Stark Tower / Avengers HQ + Hall of Armor) */}
      {(location === 'stark_tower_hq' || location === 'hometown' || location === 'malibu' || location === 'compound') && (
        <group>
          <BlenderGLBModel url="./models/stark_interior_hq.glb" position={[0, 0, 0]} />
          <Html position={[0, 4.5, -28]} center distanceFactor={22}>
            <button
              onClick={() => setLocation(location === 'stark_tower_hq' ? 'hometown' : 'stark_tower_hq')}
              className="px-3 py-1 rounded-full bg-sky-600/90 hover:bg-sky-500 text-white text-xs font-bold shadow-lg whitespace-nowrap"
            >
              {location === 'stark_tower_hq'
                ? '🏙️ Bay Ra Ngoài Thành Phố'
                : '🏢 Đi Vào Bên Trong Tòa Nhà Stark HQ (Blender Interior)'}
            </button>
          </Html>
        </group>
      )}

      {/* BLENDER-GENERATED EXTERIOR SKYLINE */}
      {!isCosmic && location !== 'cave' && (
        <BlenderGLBModel url="./models/exterior_world_city.glb" position={[0, 0, 0]} />
      )}

      {/* BLENDER-GENERATED COSMIC DEEP SPACE / KNOWHERE / VORMIR / TITAN */}
      {isCosmic && (
        <group>
          <BlenderGLBModel url="./models/cosmic_deep_space.glb" position={[0, 0, 0]} />
          {/* Giant Ringed Planet & Nebula Sun */}
          <group position={[-42, 34, -75]}>
            <mesh>
              <sphereGeometry args={[14, 32, 32]} />
              <meshPhysicalMaterial
                color={location === 'vormir' ? '#6d28d9' : location === 'titan' ? '#c2410c' : '#0284c7'}
                roughness={0.55}
                metalness={0.15}
              />
            </mesh>
            <mesh rotation={[1.15, 0.3, 0]}>
              <ringGeometry args={[18, 27, 48]} />
              <meshStandardMaterial
                color="#38bdf8"
                emissive="#38bdf8"
                emissiveIntensity={0.8}
                side={THREE.DoubleSide}
                transparent
                opacity={0.55}
              />
            </mesh>
          </group>
        </group>
      )}

      {/* CAVE ESCAPE ENVIRONMENT (Afghanistan Cave Forge) */}
      {location === 'cave' && (
        <group>
          {/* Rocky Cave Walls & Ceiling Arch */}
          <mesh position={[-14, 5, -2]} rotation={[0, 0.2, 0]} castShadow receiveShadow>
            <dodecahedronGeometry args={[7, 1]} />
            <meshStandardMaterial color="#44403c" roughness={0.95} />
          </mesh>
          <mesh position={[14, 5, -2]} rotation={[0, -0.2, 0]} castShadow receiveShadow>
            <dodecahedronGeometry args={[7, 1]} />
            <meshStandardMaterial color="#44403c" roughness={0.95} />
          </mesh>
          <mesh position={[0, 12, -4]} scale={[2.6, 0.7, 2.2]}>
            <dodecahedronGeometry args={[7, 1]} />
            <meshStandardMaterial color="#292524" roughness={0.95} />
          </mesh>

          {/* Glowing Arc Reactor Forge & Anvil */}
          <group position={[-4, 0, 5]}>
            <mesh position={[0, 0.6, 0]} castShadow>
              <cylinderGeometry args={[0.9, 1.1, 1.2, 12]} />
              <meshPhysicalMaterial color="#1c1917" metalness={0.8} roughness={0.5} />
            </mesh>
            <pointLight position={[0, 2, 0]} color="#fb923c" intensity={8} distance={18} />
            <mesh position={[0, 1.25, 0]}>
              <sphereGeometry args={[0.35, 16, 16]} />
              <meshStandardMaterial color="#fb923c" emissive="#f97316" emissiveIntensity={3.5} toneMapped={false} />
            </mesh>
          </group>

          {/* Cave Exit Light Gate */}
          <mesh position={[0, 3.5, -18]}>
            <torusGeometry args={[4.5, 0.45, 12, 28, Math.PI]} />
            <meshStandardMaterial color="#f59e0b" emissive="#f59e0b" emissiveIntensity={2.2} toneMapped={false} />
          </mesh>
          <pointLight position={[0, 4, -18]} color="#fef08a" intensity={10} distance={26} />
        </group>
      )}

      {/* Main Road / Boulevard */}
      <mesh position={[0, 0.01, 0]} receiveShadow>
        <boxGeometry args={[12, 0.03, 140]} />
        <meshStandardMaterial color="#1e293b" roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.02, 0]} receiveShadow>
        <boxGeometry args={[140, 0.03, 12]} />
        <meshStandardMaterial color="#1e293b" roughness={0.8} />
      </mesh>

      {/* HOMETOWN (Vietnam - Hanoi Peaceful City) */}
      {(location === 'hometown' || location === 'malibu' || location === 'queens' || location === 'compound') && (
        <group>
          {/* Family Home (Living Room, Kitchen, Bedroom - NO Bathroom!) */}
          <group position={[-14, 0, -10]}>
            <RigidBody type="fixed" colliders="cuboid">
              <mesh position={[0, 2.5, 0]} castShadow receiveShadow>
                <boxGeometry args={[10, 5, 8]} />
                <meshPhysicalMaterial color="#f8fafc" roughness={0.4} clearcoat={0.2} />
              </mesh>
            </RigidBody>
            <mesh position={[0, 5.6, 0]} castShadow>
              <coneGeometry args={[7.2, 2.2, 4]} />
              <meshStandardMaterial color="#991b1b" roughness={0.6} />
            </mesh>
            <Html position={[0, 7.2, 0]} center distanceFactor={18}>
              <button
                onClick={() => setActiveModal('family_home')}
                className="px-3 py-1 rounded-full bg-rose-600/90 hover:bg-rose-500 text-white text-xs font-bold shadow-lg whitespace-nowrap"
              >
                🏠 Nhà Riêng & Gia Đình (Ăn/Ngủ/Nấu)
              </button>
            </Html>
          </group>

          {/* Company Tower (Stark / Family CEO Office) */}
          <group position={[18, 0, -14]}>
            <RigidBody type="fixed" colliders="cuboid">
              <mesh position={[0, 8, 0]} castShadow receiveShadow>
                <boxGeometry args={[9, 16, 9]} />
                <meshPhysicalMaterial color="#0f172a" metalness={0.85} roughness={0.15} clearcoat={1} />
              </mesh>
            </RigidBody>
            <mesh position={[0, 14.5, 4.6]}>
              <torusGeometry args={[1.6, 0.18, 12, 32]} />
              <meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={3} toneMapped={false} />
            </mesh>
            <Html position={[0, 17.5, 0]} center distanceFactor={22}>
              <button
                onClick={() => setActiveModal('duties')}
                className="px-3 py-1 rounded-full bg-sky-600/90 hover:bg-sky-500 text-white text-xs font-bold shadow-lg whitespace-nowrap"
              >
                🏢 Công Ty Stark / CEO
              </button>
            </Html>
          </group>

          {/* Avengers Museum (1-4 History, Mark 1, WW2 Shield) */}
          <group position={[-18, 0, 14]}>
            <RigidBody type="fixed" colliders="cuboid">
              <mesh position={[0, 3, 0]} castShadow receiveShadow>
                <boxGeometry args={[11, 6, 8]} />
                <meshPhysicalMaterial color="#334155" metalness={0.5} roughness={0.3} />
              </mesh>
            </RigidBody>
            {/* Mark 1 & Shield Display Pedestals */}
            <mesh position={[-2.5, 1, 4.8]} castShadow>
              <cylinderGeometry args={[0.7, 0.8, 2, 16]} />
              <meshPhysicalMaterial color="#94a3b8" metalness={0.9} roughness={0.2} />
            </mesh>
            <mesh position={[2.5, 1.2, 4.8]} rotation={[0.4, 0, 0]} castShadow>
              <cylinderGeometry args={[0.8, 0.8, 0.1, 24]} />
              <meshPhysicalMaterial color="#b91c1c" metalness={0.92} roughness={0.15} clearcoat={1} />
            </mesh>
            <Html position={[0, 7.2, 0]} center distanceFactor={18}>
              <button
                onClick={() => setActiveModal('museum')}
                className="px-3 py-1 rounded-full bg-amber-600/90 hover:bg-amber-500 text-white text-xs font-bold shadow-lg whitespace-nowrap"
              >
                🏛️ Bảo Tàng Avengers (1–4)
              </button>
            </Html>
          </group>

          {/* Kids' Playground (Ferris Wheel, Carousel, Slide) */}
          <group position={[18, 0, 14]}>
            {/* Ferris Wheel */}
            <group position={[0, 5.5, 0]}>
              <group ref={ferrisRef}>
                <mesh>
                  <torusGeometry args={[4.2, 0.15, 10, 28]} />
                  <meshStandardMaterial color="#f59e0b" emissive="#f59e0b" emissiveIntensity={1.2} />
                </mesh>
                {[0, 1, 2, 3, 4, 5].map((i) => {
                  const ang = (i / 6) * Math.PI * 2
                  return (
                    <mesh key={i} position={[Math.cos(ang) * 4.2, Math.sin(ang) * 4.2, 0]}>
                      <boxGeometry args={[0.7, 0.7, 0.7]} />
                      <meshStandardMaterial color={i % 2 === 0 ? '#38bdf8' : '#f43f5e'} />
                    </mesh>
                  )
                })}
              </group>
            </group>

            {/* Merry-Go-Round */}
            <group ref={carouselRef} position={[6.5, 0.6, 2]}>
              <mesh>
                <cylinderGeometry args={[2.2, 2.2, 0.3, 20]} />
                <meshStandardMaterial color="#ec4899" />
              </mesh>
              <mesh position={[0, 1.5, 0]}>
                <coneGeometry args={[2.4, 1.2, 16]} />
                <meshStandardMaterial color="#facc15" />
              </mesh>
            </group>

            <Html position={[2, 10.5, 0]} center distanceFactor={20}>
              <button
                onClick={() => playWithKidsAtPark()}
                className="px-3 py-1 rounded-full bg-emerald-600/90 hover:bg-emerald-500 text-white text-xs font-bold shadow-lg whitespace-nowrap"
              >
                🎡 Khu Vui Chơi Cho Con (+Hạnh phúc)
              </button>
            </Html>
          </group>

          {/* Hanoi Lake & Trees */}
          <mesh position={[-32, 0.04, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[12, 32]} />
            <meshPhysicalMaterial color="#0284c7" roughness={0.1} metalness={0.3} clearcoat={1} />
          </mesh>
        </group>
      )}

      {/* ASGARD (Rainbow Bifrost & Golden Palace) */}
      {location === 'asgard' && (
        <group>
          {/* Shimmering 3D Rainbow Bifrost Bridge */}
          {['#ef4444', '#f97316', '#facc15', '#22c55e', '#38bdf8', '#6366f1', '#a855f7'].map((col, idx) => (
            <mesh key={col} position={[-1.8 + idx * 0.6, 0.08, 12]} receiveShadow>
              <boxGeometry args={[0.58, 0.14, 55]} />
              <meshStandardMaterial color={col} emissive={col} emissiveIntensity={1.6} toneMapped={false} />
            </mesh>
          ))}
          {/* Royal Golden Palace */}
          <mesh position={[0, 9, -22]} castShadow>
            <cylinderGeometry args={[6, 9, 18, 8]} />
            <meshPhysicalMaterial color="#d4af37" metalness={0.95} roughness={0.18} clearcoat={1} envMapIntensity={1.8} />
          </mesh>
        </group>
      )}

      {/* SCHOOL (Midtown High / ESU for Spider-Man) */}
      {location === 'school' && (
        <group position={[0, 0, -14]}>
          <RigidBody type="fixed" colliders="cuboid">
            <mesh position={[0, 4, 0]} castShadow>
              <boxGeometry args={[22, 8, 10]} />
              <meshStandardMaterial color="#9a3412" roughness={0.7} />
            </mesh>
          </RigidBody>
          <Html position={[0, 9, 0]} center distanceFactor={20}>
            <button
              onClick={() => setActiveModal('duties')}
              className="px-3 py-1 rounded-full bg-red-600/90 text-white text-xs font-bold shadow-lg"
            >
              🎓 Midtown High / ESU Lab (Mở Quiz Lý-Hóa)
            </button>
          </Html>
        </group>
      )}

      {/* MILITARY BASE (S.H.I.E.L.D. / Army Camp for Captain America) */}
      {location === 'military_base' && (
        <group position={[0, 0, -14]}>
          <RigidBody type="fixed" colliders="cuboid">
            <mesh position={[0, 3, 0]} castShadow>
              <boxGeometry args={[20, 6, 12]} />
              <meshStandardMaterial color="#3f6212" roughness={0.8} />
            </mesh>
          </RigidBody>
          <Html position={[0, 7.5, 0]} center distanceFactor={20}>
            <button
              onClick={() => setActiveModal('duties')}
              className="px-3 py-1 rounded-full bg-emerald-700/90 text-white text-xs font-bold shadow-lg"
            >
              🪖 Căn Cứ Quân Đội / S.H.I.E.L.D.
            </button>
          </Html>
        </group>
      )}
    </group>
  )
}
