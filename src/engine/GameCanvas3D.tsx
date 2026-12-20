import React, { useEffect, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment, Lightformer, OrbitControls, Stars, Html } from '@react-three/drei'
import { EffectComposer, Bloom } from '@react-three/postprocessing'
import { Physics } from '@react-three/rapier'
import * as THREE from 'three'
import { ALL_HEROES, ALL_VILLAINS, useGameStore } from '../store/useGameStore'
import { HeroAvatar } from '../characters/HeroAvatar'
import { FirstPersonHands } from '../characters/FirstPersonHands'
import { WorldEnvironment3D } from '../city_venues/WorldEnvironment3D'
import { VehicleMesh } from '../vehicles/VehicleMesh'
import { SpaceshipMesh } from '../spaceships/SpaceshipMesh'
import { BlenderGLBModel } from './BlenderModelSupport'

export interface Projectile {
  id: string
  from: [number, number, number]
  to: [number, number, number]
  color: string
  progress: number
  isBeam?: boolean
}

interface SceneControllerProps {
  projectiles: Projectile[]
  setProjectiles: React.Dispatch<React.SetStateAction<Projectile[]>>
  meleeActive: boolean
}

const SceneController: React.FC<SceneControllerProps> = ({ projectiles, setProjectiles, meleeActive }) => {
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
    damageEnemy,
    family,
    location,
    phoneOpen,
    activeSpeechBubble,
    triggerSuitUp,
    timeScale,
    customPlayerGlbUrl,
    customBgGlbUrl,
    allies,
  } = useGameStore()

  const hero = ALL_HEROES.find((h) => h.id === activeHeroId) || ALL_HEROES[0]
  const keys = useRef<Record<string, boolean>>({})
  const [rotY, setRotY] = useState(0)
  const [isMoving, setIsMoving] = useState(false)
  const posRef = useRef(new THREE.Vector3(...playerPos))
  const velY = useRef(0)
  const allyFireCooldown = useRef(0)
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

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05) * timeScale
    const t = state.clock.elapsedTime
    const k = keys.current
    const isShip =
      activeVehicle === 'quinjet' ||
      activeVehicle === 'benatar' ||
      activeVehicle === 'helicarrier' ||
      activeVehicle === 'chitauri_skiff'
    const isGroundVehicle = activeVehicle === 'suv' || activeVehicle === 'supercar' || activeVehicle === 'moto'
    const boost = k['shift'] ? 1.85 : 1.0
    const speed = isShip ? 28 * boost : isGroundVehicle ? 19 * boost : (hero.speed || 14) * boost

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

    // Endgame-style Supersonic Flight & Smooth Hover
    if (k[' ']) {
      if (hero.canFly || isShip) {
        posRef.current.y = Math.min(45, posRef.current.y + 13 * boost * delta)
        velY.current = 0
      } else if (posRef.current.y <= 0.06) {
        velY.current = 7.8
      }
    } else if (k['control'] && (hero.canFly || isShip)) {
      posRef.current.y = Math.max(0, posRef.current.y - 13 * boost * delta)
    } else if ((hero.canFly || isShip) && posRef.current.y > 0.25) {
      // Hover smoothly in mid-air like GTA 5 Iron Man Endgame
      posRef.current.y += Math.sin(t * 2.6) * 0.008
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

    // Allied Avengers AI Combat Support (Teammates shoot enemies automatically!)
    const inBattle = gameMode === 'combat' || gameMode === 'survival' || gameMode === 'cave_escape'
    if (inBattle && enemies.length > 0 && allies.length > 0) {
      allyFireCooldown.current -= delta
      if (allyFireCooldown.current <= 0) {
        allyFireCooldown.current = 1.65
        const allyIdx = Math.floor(Math.random() * allies.length)
        const allyHero = ALL_HEROES.find((h) => h.id === allies[allyIdx]) || ALL_HEROES[1]
        const target = enemies[Math.floor(Math.random() * enemies.length)]
        if (target) {
          const ax = posRef.current.x + (allyIdx - 1) * 3.2
          const az = posRef.current.z + 2.5
          setProjectiles((prev) => [
            ...prev,
            {
              id: `ally_pr_${Date.now()}_${Math.random()}`,
              from: [ax, posRef.current.y + 1.35, az],
              to: [target.position[0], target.position[1] + 0.4, target.position[2]],
              color: allyHero.accentColor || '#38bdf8',
              progress: 0,
            },
          ])
          damageEnemy(target.id, 65)
        }
      }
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
      const dist = isShip ? 12 : isGroundVehicle ? 8 : (boost > 1.2 && p.y > 0.2 ? 7.2 : 5.6) * Math.max(1, heroScale * 0.6)
      const height = isShip ? 4.5 : 2.6 * Math.max(1, heroScale * 0.6)
      const desired = new THREE.Vector3(
        p.x - Math.sin(rotY) * dist,
        p.y + height,
        p.z - Math.cos(rotY) * dist
      )
      camera.position.lerp(desired, 0.14)
      camera.lookAt(p.x, p.y + 1.3 * heroScale, p.z)
    }

    if (projectiles.length > 0) {
      setProjectiles((prev) =>
        prev
          .map((pr) => ({ ...pr, progress: pr.progress + delta * (pr.isBeam ? 3.2 : 4.8) }))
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

  const inBattle = gameMode === 'combat' || gameMode === 'survival' || gameMode === 'cave_escape'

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
            isAirborne={posRef.current.y > 0.18}
            meleeActive={meleeActive}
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

      {/* ALLIED AVENGERS TEAMMATES (Fighting alongside Player with Realistic Faces & Suits!) */}
      {(inBattle || location === 'stark_tower_hq' || location === 'compound') && (
        <group>
          {allies.map((allyId, idx) => {
            const allyHero = ALL_HEROES.find((h) => h.id === allyId) || ALL_HEROES[(idx + 1) % ALL_HEROES.length]
            const offsetX = (idx - 1) * 3.4
            const offsetZ = 2.6 + (idx % 2) * 1.2
            return (
              <HeroAvatar
                key={allyHero.id}
                hero={allyHero}
                position={[posRef.current.x + offsetX, posRef.current.y, posRef.current.z + offsetZ]}
                rotationY={rotY}
                isMoving={isMoving}
                isAirborne={posRef.current.y > 0.25 && !!allyHero.canFly}
                label={`🛡️ Đồng đội: ${allyHero.name}`}
              />
            )
          })}
        </group>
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

      {/* ENEMIES / VILLAINS WITH FULL REALISTIC BODIES & FACES (Zero Blood, Energy Sparks Only) */}
      {enemies.map((enemy, idx) => {
        const isLocked = enemy.id === lockedEnemyId
        const villainTemplate = ALL_VILLAINS[idx % ALL_VILLAINS.length]
        return (
          <group
            key={enemy.id}
            position={[enemy.position[0], 0, enemy.position[2]]}
            onClick={(e) => {
              e.stopPropagation()
              setLockedEnemy(enemy.id)
            }}
          >
            <HeroAvatar
              hero={{
                id: villainTemplate?.id || 'thanos',
                name: enemy.name,
                alias: 'Enemy',
                faction: 'villain',
                role: 'Hostile',
                primaryColor: enemy.color,
                secondaryColor: '#1e293b',
                accentColor: enemy.accentColor,
                metalness: 0.82,
                roughness: 0.22,
                clearcoat: 0.85,
                hasArmor: enemy.name.includes('Ultron') || enemy.name.includes('Mech') || enemy.name.includes('Bot'),
                weapon: 'Energy',
                hp: enemy.hp,
                attack: 100,
                speed: 10,
              }}
              rotationY={Math.atan2(posRef.current.x - enemy.position[0], posRef.current.z - enemy.position[2])}
              scaleMultiplier={enemy.isBoss ? 1.32 : 1.0}
              label={`⚔️ ${enemy.name}: ${enemy.hp}/${enemy.maxHp}`}
            />
            {isLocked && (
              <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.06, 0]}>
                <ringGeometry args={[0.85, 1.08, 28]} />
                <meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={3.2} toneMapped={false} />
              </mesh>
            )}
          </group>
        )
      })}

      {/* Energy Projectiles & Unibeam (Zero Blood) */}
      {projectiles.map((pr) => {
        const x = THREE.MathUtils.lerp(pr.from[0], pr.to[0], pr.progress)
        const y = THREE.MathUtils.lerp(pr.from[1], pr.to[1], pr.progress)
        const z = THREE.MathUtils.lerp(pr.from[2], pr.to[2], pr.progress)
        return (
          <mesh key={pr.id} position={[x, y, z]}>
            <sphereGeometry args={[pr.isBeam ? 0.42 : 0.22, 14, 14]} />
            <meshStandardMaterial color={pr.color} emissive={pr.color} emissiveIntensity={4.5} toneMapped={false} />
          </mesh>
        )
      })}
    </>
  )
}

export const GameCanvas3D: React.FC<{
  projectiles: Projectile[]
  setProjectiles: React.Dispatch<React.SetStateAction<Projectile[]>>
  meleeActive: boolean
}> = ({ projectiles, setProjectiles, meleeActive }) => {
  const { isNight, location } = useGameStore()
  const isSpace =
    location === 'deep_space' ||
    location === 'knowhere' ||
    location === 'vormir' ||
    location === 'titan' ||
    location === 'quantum_realm'

  return (
    <Canvas
      shadows
      dpr={[1, 1.5]}
      gl={{ antialias: true, powerPreference: 'high-performance', toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.18 }}
      camera={{ position: [0, 4, 15], fov: 55 }}
      className="w-full h-full"
    >
      <color attach="background" args={[isSpace || isNight ? '#020617' : '#0b172a']} />
      <fog attach="fog" args={[isSpace || isNight ? '#020617' : '#0f172a', 45, 185]} />

      {(isNight || isSpace || location === 'asgard') && <Stars radius={150} depth={55} count={2500} factor={3.5} fade />}

      {/* Realistic PBR Studio + Skyline Environment Reflections */}
      <Environment resolution={128}>
        <Lightformer form="rect" intensity={2.4} position={[0, 12, -10]} scale={[24, 8, 1]} color="#bae6fd" />
        <Lightformer form="circle" intensity={3.2} position={[14, 10, 8]} scale={7} color="#fef08a" />
        <Lightformer form="rect" intensity={1.5} position={[-14, 5, 6]} scale={[14, 6, 1]} color="#38bdf8" />
      </Environment>

      <ambientLight intensity={isNight || isSpace ? 0.4 : 0.72} />
      <directionalLight
        position={[28, 42, 20]}
        intensity={isNight ? 1.1 : 2.3}
        castShadow
        shadow-mapSize={[1024, 1024]}
      />

      <Physics gravity={[0, -18, 0]}>
        <SceneController projectiles={projectiles} setProjectiles={setProjectiles} meleeActive={meleeActive} />
      </Physics>

      <EffectComposer>
        <Bloom mipmapBlur luminanceThreshold={1.08} intensity={0.9} />
      </EffectComposer>
    </Canvas>
  )
}
