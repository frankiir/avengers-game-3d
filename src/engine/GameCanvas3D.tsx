import React, { useEffect, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment, Lightformer, OrbitControls, Stars, Html } from '@react-three/drei'
import { EffectComposer, Bloom } from '@react-three/postprocessing'
import { Physics } from '@react-three/rapier'
import * as THREE from 'three'
import { ALL_HEROES, useGameStore } from '../store/useGameStore'
import { HeroAvatar } from '../characters/HeroAvatar'
import { FirstPersonHands } from '../characters/FirstPersonHands'
import { WorldEnvironment3D } from '../city_venues/WorldEnvironment3D'
import { VehicleMesh } from '../vehicles/VehicleMesh'
import { SpaceshipMesh } from '../spaceships/SpaceshipMesh'
import { BlenderGLBModel } from './BlenderModelSupport'

interface Projectile {
  id: string
  from: [number, number, number]
  to: [number, number, number]
  color: string
  progress: number
}

interface SceneControllerProps {
  projectiles: Projectile[]
  setProjectiles: React.Dispatch<React.SetStateAction<Projectile[]>>
}

const SceneController: React.FC<SceneControllerProps> = ({ projectiles, setProjectiles }) => {
  const {
    activeHeroId,
    cameraMode,
    gameMode,
    playerPos,
    setPlayerPos,
    activeVehicle,
    heroScale,
    enemies,
    lockedEnemyId,
    setLockedEnemy,
    family,
    location,
    phoneOpen,
    activeSpeechBubble,
    triggerSuitUp,
    timeScale,
    customPlayerGlbUrl,
    customBgGlbUrl,
  } = useGameStore()

  const hero = ALL_HEROES.find((h) => h.id === activeHeroId) || ALL_HEROES[0]
  const keys = useRef<Record<string, boolean>>({})
  const [rotY, setRotY] = useState(0)
  const [isMoving, setIsMoving] = useState(false)
  const posRef = useRef(new THREE.Vector3(...playerPos))
  const velY = useRef(0)
  const { camera } = useThree()

  useEffect(() => {
    posRef.current.set(...playerPos)
  }, [location])

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      keys.current[e.key.toLowerCase()] = true
    }
    const up = (e: KeyboardEvent) => {
      keys.current[e.key.toLowerCase()] = false
    }
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    return () => {
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
    }
  }, [])

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05) * timeScale
    const k = keys.current
    const isShip =
      activeVehicle === 'quinjet' ||
      activeVehicle === 'benatar' ||
      activeVehicle === 'helicarrier' ||
      activeVehicle === 'chitauri_skiff'
    const isGroundVehicle = activeVehicle === 'suv' || activeVehicle === 'supercar' || activeVehicle === 'moto'
    const speed = isShip ? 26 : isGroundVehicle ? 18 : (hero.speed || 12) * (k['shift'] ? 1.5 : 1)

    let moveX = 0
    let moveZ = 0
    if (k['w'] || k['arrowup']) moveZ -= 1
    if (k['s'] || k['arrowdown']) moveZ += 1
    if (k['a'] || k['arrowleft']) moveX -= 1
    if (k['d'] || k['arrowright']) moveX += 1

    const moving = moveX !== 0 || moveZ !== 0
    if (moving !== isMoving) setIsMoving(moving)

    if (moving) {
      const len = Math.hypot(moveX, moveZ)
      moveX /= len
      moveZ /= len
      posRef.current.x += moveX * speed * delta
      posRef.current.z += moveZ * speed * delta
      setRotY(Math.atan2(moveX, moveZ))
    }

    // Flight (6-DOF feel) / Jump
    if (k[' ']) {
      if (hero.canFly || isShip) {
        posRef.current.y = Math.min(35, posRef.current.y + 10 * delta)
        velY.current = 0
      } else if (posRef.current.y <= 0.06) {
        velY.current = 7.5
      }
    } else if (k['control'] && (hero.canFly || isShip)) {
      posRef.current.y = Math.max(0.1, posRef.current.y - 10 * delta)
    } else if (!isShip) {
      velY.current -= 18 * delta
      posRef.current.y += velY.current * delta
      if (posRef.current.y < 0) {
        posRef.current.y = 0
        velY.current = 0
      }
    }

    if (moving || posRef.current.y > 0.05) {
      setPlayerPos([posRef.current.x, posRef.current.y, posRef.current.z])
    }

    // Camera modes
    const p = posRef.current
    if (cameraMode === 'eyeView') {
      const eyeHeight = 1.62 * heroScale
      camera.position.lerp(new THREE.Vector3(p.x, p.y + eyeHeight, p.z), 0.35)
      const lookTarget = new THREE.Vector3(
        p.x + Math.sin(rotY) * 10,
        p.y + eyeHeight - 0.1,
        p.z + Math.cos(rotY) * 10
      )
      camera.lookAt(lookTarget)
    } else if (cameraMode === 'thirdPerson') {
      const dist = isShip ? 12 : isGroundVehicle ? 8 : 5.5 * Math.max(1, heroScale * 0.6)
      const height = isShip ? 4.5 : 2.8 * Math.max(1, heroScale * 0.6)
      const desired = new THREE.Vector3(
        p.x - Math.sin(rotY) * dist,
        p.y + height,
        p.z - Math.cos(rotY) * dist
      )
      camera.position.lerp(desired, 0.14)
      camera.lookAt(p.x, p.y + 1.3 * heroScale, p.z)
    }

    // Advance projectiles
    if (projectiles.length > 0) {
      setProjectiles((prev) =>
        prev
          .map((pr) => ({ ...pr, progress: pr.progress + delta * 4.5 }))
          .filter((pr) => pr.progress < 1)
      )
    }
  })

  const showBubbleForPlayer =
    activeSpeechBubble && Date.now() < activeSpeechBubble.expiresAt ? activeSpeechBubble.text : null

  const isShip =
    activeVehicle === 'quinjet' ||
    activeVehicle === 'benatar' ||
    activeVehicle === 'helicarrier' ||
    activeVehicle === 'chitauri_skiff'

  return (
    <>
      {cameraMode === 'orbit' && (
        <OrbitControls target={[posRef.current.x, posRef.current.y + 1.2, posRef.current.z]} enableDamping />
      )}

      <WorldEnvironment3D />
      {customBgGlbUrl && <BlenderGLBModel url={customBgGlbUrl} position={[0, 0, 0]} />}

      {/* Player Hero OR Vehicle OR Spaceship */}
      {activeVehicle === 'none' ? (
        cameraMode === 'eyeView' ? (
          <FirstPersonHands hero={hero} />
        ) : customPlayerGlbUrl ? (
          <BlenderGLBModel
            url={customPlayerGlbUrl}
            position={[posRef.current.x, posRef.current.y, posRef.current.z]}
            rotationY={rotY}
            scale={heroScale}
          />
        ) : (
          <HeroAvatar
            hero={hero}
            position={[posRef.current.x, posRef.current.y, posRef.current.z]}
            rotationY={rotY}
            isPlayer
            isMoving={isMoving}
            isAirborne={posRef.current.y > 0.15}
            holdingPhone={gameMode === 'peaceful' && phoneOpen}
            speechBubble={showBubbleForPlayer}
            scaleMultiplier={heroScale}
            onArcReactorClick={triggerSuitUp}
          />
        )
      ) : isShip ? (
        <SpaceshipMesh
          type={activeVehicle}
          position={[posRef.current.x, Math.max(1.5, posRef.current.y), posRef.current.z]}
          rotationY={rotY}
        />
      ) : (
        <VehicleMesh
          type={activeVehicle}
          position={[posRef.current.x, posRef.current.y, posRef.current.z]}
          rotationY={rotY}
        />
      )}

      {/* Family Members in Peaceful Mode (Hometown) */}
      {gameMode === 'peaceful' && location === 'hometown' && (
        <group>
          {family.map((member, idx) => (
            <HeroAvatar
              key={member.id}
              hero={{
                id: member.id,
                name: member.name,
                alias: member.relation === 'partner' ? 'Vợ / Người yêu' : 'Con',
                faction: 'hero',
                role: 'Family',
                primaryColor: member.outfitColor,
                secondaryColor: member.outfitColor,
                accentColor: '#f43f5e',
                metalness: 0.05,
                roughness: 0.6,
                clearcoat: 0.05,
                hasArmor: false,
                weapon: 'None',
                hp: 500,
                attack: 0,
                speed: 8,
              }}
              position={[-10 + idx * 2.4, 0, -4]}
              skinTone={member.skinTone}
              hairColor={member.hairColor}
              scaleMultiplier={member.relation === 'child' ? 0.65 : 0.95}
              label={`${member.name} (${member.mood})`}
            />
          ))}
        </group>
      )}

      {/* Enemies / Training Bots */}
      {enemies.map((enemy) => {
        const isLocked = enemy.id === lockedEnemyId
        return (
          <group
            key={enemy.id}
            position={enemy.position}
            onClick={(e) => {
              e.stopPropagation()
              setLockedEnemy(enemy.id)
            }}
          >
            <mesh castShadow>
              <capsuleGeometry args={[enemy.isBoss ? 0.45 : 0.28, enemy.isBoss ? 1.1 : 0.7, 10, 16]} />
              <meshPhysicalMaterial
                color={enemy.color}
                metalness={0.75}
                roughness={0.28}
                clearcoat={0.7}
              />
            </mesh>
            <mesh position={[0, enemy.isBoss ? 1.05 : 0.7, 0]} castShadow>
              <sphereGeometry args={[enemy.isBoss ? 0.26 : 0.19, 16, 16]} />
              <meshStandardMaterial color={enemy.accentColor} emissive={enemy.accentColor} emissiveIntensity={1.6} />
            </mesh>
            {isLocked && (
              <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.9, 0]}>
                <ringGeometry args={[0.8, 1.0, 24]} />
                <meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={3} toneMapped={false} />
              </mesh>
            )}
            <Html position={[0, enemy.isBoss ? 1.65 : 1.2, 0]} center distanceFactor={14}>
              <div className="bg-slate-950/85 border border-rose-500/60 px-2 py-0.5 rounded text-[10px] text-rose-200 whitespace-nowrap">
                {enemy.name}: {enemy.hp}/{enemy.maxHp}
              </div>
            </Html>
          </group>
        )
      })}

      {/* Energy Projectiles (Repulsor / Unibeam / Missiles) */}
      {projectiles.map((pr) => {
        const x = THREE.MathUtils.lerp(pr.from[0], pr.to[0], pr.progress)
        const y = THREE.MathUtils.lerp(pr.from[1], pr.to[1], pr.progress)
        const z = THREE.MathUtils.lerp(pr.from[2], pr.to[2], pr.progress)
        return (
          <mesh key={pr.id} position={[x, y, z]}>
            <sphereGeometry args={[0.22, 12, 12]} />
            <meshStandardMaterial color={pr.color} emissive={pr.color} emissiveIntensity={4} toneMapped={false} />
          </mesh>
        )
      })}
    </>
  )
}

export const GameCanvas3D: React.FC<{
  projectiles: Projectile[]
  setProjectiles: React.Dispatch<React.SetStateAction<Projectile[]>>
}> = ({ projectiles, setProjectiles }) => {
  const { isNight, location } = useGameStore()

  return (
    <Canvas
      shadows
      gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.15 }}
      camera={{ position: [0, 4, 15], fov: 55 }}
      className="w-full h-full"
    >
      <color attach="background" args={[isNight || location === 'titan' || location === 'quantum_realm' ? '#020617' : '#0c192c']} />
      <fog attach="fog" args={[isNight ? '#020617' : '#0f172a', 40, 145]} />

      {(isNight || location === 'asgard' || location === 'titan') && <Stars radius={120} depth={40} count={3000} factor={3} fade />}

      {/* Procedural Offline HDRI Environment Map for realistic PBR reflections */}
      <Environment resolution={256}>
        <Lightformer form="rect" intensity={2.2} position={[0, 10, -10]} scale={[20, 8, 1]} color="#bae6fd" />
        <Lightformer form="circle" intensity={3} position={[12, 8, 8]} scale={6} color="#fef08a" />
        <Lightformer form="rect" intensity={1.2} position={[-12, 4, 6]} scale={[12, 6, 1]} color="#38bdf8" />
      </Environment>

      <ambientLight intensity={isNight ? 0.35 : 0.65} />
      <directionalLight
        position={[24, 38, 18]}
        intensity={isNight ? 0.9 : 2.1}
        castShadow
        shadow-mapSize={[2048, 2048]}
      />

      <Physics gravity={[0, -18, 0]}>
        <SceneController projectiles={projectiles} setProjectiles={setProjectiles} />
      </Physics>

      <EffectComposer>
        <Bloom mipmapBlur luminanceThreshold={1.1} intensity={0.85} />
      </EffectComposer>
    </Canvas>
  )
}
