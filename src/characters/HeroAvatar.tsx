import React, { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import * as THREE from 'three'
import { HeroCharacter, MARK_TIERS, useGameStore } from '../store/useGameStore'
import { createNanotechMaterial, evalArmorBezier } from '../shaders/NanotechShader'
import { ALL_ARMOR_VERSIONS } from '../data/ArmorVersions'
import { RealisticFace3D } from './RealisticFace3D'

interface HeroAvatarProps {
  hero: HeroCharacter
  position?: [number, number, number]
  rotationY?: number
  isPlayer?: boolean
  isMoving?: boolean
  isAirborne?: boolean
  meleeActive?: boolean
  holdingPhone?: boolean
  speechBubble?: string | null
  label?: string
  skinTone?: string
  hairColor?: string
  scaleMultiplier?: number
  onArcReactorClick?: () => void
}

export const HeroAvatar: React.FC<HeroAvatarProps> = ({
  hero,
  position = [0, 0, 0],
  rotationY = 0,
  isPlayer = false,
  isMoving = false,
  isAirborne = false,
  meleeActive = false,
  holdingPhone = false,
  speechBubble = null,
  label,
  skinTone = '#eec09b',
  hairColor = '#1e1b18',
  scaleMultiplier = 1,
  onArcReactorClick,
}) => {
  const rootRef = useRef<THREE.Group>(null)
  const torsoRef = useRef<THREE.Group>(null)
  const headRef = useRef<THREE.Group>(null)
  const leftArmRef = useRef<THREE.Group>(null)
  const rightArmRef = useRef<THREE.Group>(null)
  const leftLegRef = useRef<THREE.Group>(null)
  const rightLegRef = useRef<THREE.Group>(null)
  const capeRef = useRef<THREE.Mesh>(null)

  const {
    isSuitedUp,
    suitUpProgress,
    suitUpAnimating,
    setSuitUpProgress,
    customSuit,
    activeHeroId,
    gameMode,
    markTierIndex,
    selectedArmorId,
    helmetOpen,
  } = useGameStore()

  const isIronFamily = hero.id.includes('iron_man') || hero.id === 'war_machine'
  const selectedPreset = isPlayer && isIronFamily ? ALL_ARMOR_VERSIONS.find((a) => a.id === selectedArmorId) : null
  const activeMark = isPlayer && gameMode === 'cave_escape' ? MARK_TIERS[markTierIndex] || MARK_TIERS[0] : null

  const primaryColor = activeMark
    ? activeMark.primaryColor
    : selectedPreset
    ? selectedPreset.primaryColor
    : isPlayer && activeHeroId === 'iron_man_mk85'
    ? customSuit.chestColor
    : hero.primaryColor
  const secondaryColor = activeMark
    ? activeMark.secondaryColor
    : selectedPreset
    ? selectedPreset.secondaryColor
    : isPlayer && activeHeroId === 'iron_man_mk85'
    ? customSuit.armsColor
    : hero.secondaryColor
  const accentColor = activeMark
    ? activeMark.accentColor
    : selectedPreset
    ? selectedPreset.accentColor
    : isPlayer && activeHeroId === 'iron_man_mk85'
    ? customSuit.arcColor
    : hero.accentColor

  const matMetalness = activeMark ? activeMark.metalness : selectedPreset ? selectedPreset.metalness : hero.metalness
  const matRoughness = activeMark ? activeMark.roughness : selectedPreset ? selectedPreset.roughness : hero.roughness
  const matClearcoat = activeMark ? activeMark.clearcoat : selectedPreset ? selectedPreset.clearcoat : hero.clearcoat
  const suitUpType = activeMark ? activeMark.suitType : selectedPreset ? selectedPreset.suitType : hero.suitUpType

  const nanoMat = useMemo(() => createNanotechMaterial(primaryColor, accentColor), [primaryColor, accentColor])

  const capeVel = useRef(0)
  const capeAngle = useRef(0.12)

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime

    if (isPlayer && suitUpAnimating) {
      const speed = delta / 1.5
      const next = isSuitedUp ? Math.min(1, suitUpProgress + speed) : Math.max(0, suitUpProgress - speed)
      const done = isSuitedUp ? next >= 1 : next <= 0
      setSuitUpProgress(next, !done, isSuitedUp)
      nanoMat.uniforms.uProgress.value = next
    } else if (isPlayer) {
      nanoMat.uniforms.uProgress.value = isSuitedUp ? 1.0 : 0.0
    }
    nanoMat.uniforms.uTime.value = t

    if (torsoRef.current) {
      const breath = Math.sin(t * 2.2) * 0.012
      torsoRef.current.position.y = 1.08 + breath + (isMoving && !isAirborne ? Math.abs(Math.sin(t * 9)) * 0.035 : 0)
      torsoRef.current.rotation.x = isAirborne ? 0.28 : isMoving ? 0.08 : 0
    }

    if (headRef.current) {
      headRef.current.rotation.y = Math.sin(t * 0.9) * 0.05
      headRef.current.rotation.x = holdingPhone ? 0.35 : isAirborne ? -0.2 : Math.sin(t * 1.6) * 0.02
    }

    const walkSwing = isAirborne ? 0.15 : isMoving ? Math.sin(t * 9) * 0.55 : Math.sin(t * 1.5) * 0.035
    if (leftLegRef.current && rightLegRef.current) {
      leftLegRef.current.rotation.x = walkSwing
      rightLegRef.current.rotation.x = -walkSwing
    }
    if (leftArmRef.current && rightArmRef.current) {
      leftArmRef.current.rotation.x = isAirborne ? 0.35 : -walkSwing * 0.8
      leftArmRef.current.rotation.z = isAirborne ? 0.22 : 0.06
      if (meleeActive) {
        rightArmRef.current.rotation.x = -1.45
        rightArmRef.current.rotation.z = -0.15
      } else if (holdingPhone) {
        rightArmRef.current.rotation.x = -1.05
        rightArmRef.current.rotation.z = -0.25
      } else {
        rightArmRef.current.rotation.x = isAirborne ? 0.35 : walkSwing * 0.8
        rightArmRef.current.rotation.z = isAirborne ? -0.22 : -0.06
      }
    }

    const targetCape = isMoving || isAirborne ? 0.65 + Math.sin(t * 8) * 0.12 : 0.14 + Math.sin(t * 2) * 0.04
    const springForce = (targetCape - capeAngle.current) * 18
    capeVel.current = (capeVel.current + springForce * delta) * 0.88
    capeAngle.current += capeVel.current * delta
    if (capeRef.current) capeRef.current.rotation.x = capeAngle.current
  })

  const bezierOffset = useMemo(() => new THREE.Vector3(), [])
  if (isPlayer && suitUpType === 'bezier_parts' && suitUpAnimating) {
    const start = new THREE.Vector3(2.8, 2.2, -3.5)
    const ctrl = new THREE.Vector3(1.2, 2.6, 1.0)
    const end = new THREE.Vector3(0, 0, 0)
    bezierOffset.copy(evalArmorBezier(start, ctrl, end, suitUpProgress))
  } else {
    bezierOffset.set(0, 0, 0)
  }

  const showArmor = !isPlayer || isSuitedUp || suitUpAnimating

  return (
    <group
      ref={rootRef}
      position={position}
      rotation={[0, rotationY, 0]}
      scale={[scaleMultiplier, scaleMultiplier, scaleMultiplier]}
    >
      {speechBubble && (
        <Html position={[0, 2.35, 0]} center distanceFactor={10}>
          <div className="bg-slate-900/90 border border-sky-400/70 text-sky-100 px-3 py-1.5 rounded-xl text-xs max-w-[220px] shadow-lg shadow-sky-500/20 whitespace-pre-wrap text-center backdrop-blur-md">
            {speechBubble}
          </div>
        </Html>
      )}

      {label && !speechBubble && (
        <Html position={[0, 2.15, 0]} center distanceFactor={12}>
          <div className="bg-slate-950/75 border border-slate-700 text-slate-200 px-2 py-0.5 rounded-md text-[10px] font-medium whitespace-nowrap">
            {label}
          </div>
        </Html>
      )}

      {/* Realistic Anatomically-Tapered Torso */}
      <group ref={torsoRef} position={[0, 1.08, 0]}>
        {/* Upper Athletic Chest (V-Taper) */}
        <mesh castShadow receiveShadow position={[bezierOffset.x * 0.25, 0.14 + bezierOffset.y * 0.25, bezierOffset.z * 0.25]} scale={[1.05, 1.0, 0.72]}>
          <sphereGeometry args={[0.24, 24, 24]} />
          {suitUpType === 'nanotech' && isPlayer && suitUpAnimating ? (
            <primitive object={nanoMat} attach="material" />
          ) : (
            <meshPhysicalMaterial
              color={showArmor ? primaryColor : '#1e293b'}
              metalness={showArmor ? matMetalness : 0.08}
              roughness={showArmor ? matRoughness : 0.65}
              clearcoat={showArmor ? matClearcoat : 0.1}
              envMapIntensity={1.6}
            />
          )}
        </mesh>

        {/* Sculpted Pectoral Plates & Tapered Waist */}
        <mesh castShadow position={[0, -0.09, 0]} scale={[0.82, 1.0, 0.68]}>
          <cylinderGeometry args={[0.21, 0.16, 0.34, 20]} />
          <meshPhysicalMaterial
            color={showArmor ? secondaryColor : '#0f172a'}
            metalness={showArmor ? matMetalness : 0.1}
            roughness={showArmor ? matRoughness : 0.65}
            clearcoat={showArmor ? matClearcoat : 0.1}
            envMapIntensity={1.5}
          />
        </mesh>

        {/* Back Flight Stabilizer Flaps (Iron Man / Armored Suits) */}
        {showArmor && hero.hasArmor && (
          <group position={[0, 0.14, -0.18]}>
            <mesh position={[-0.12, 0, -0.02]} rotation={[0.25, -0.3, 0.2]}>
              <boxGeometry args={[0.14, 0.26, 0.025]} />
              <meshPhysicalMaterial color={secondaryColor} metalness={matMetalness} roughness={matRoughness} clearcoat={matClearcoat} />
            </mesh>
            <mesh position={[0.12, 0, -0.02]} rotation={[0.25, 0.3, -0.2]}>
              <boxGeometry args={[0.14, 0.26, 0.025]} />
              <meshPhysicalMaterial color={secondaryColor} metalness={matMetalness} roughness={matRoughness} clearcoat={matClearcoat} />
            </mesh>
          </group>
        )}

        {/* Arc Reactor Housing + Glowing Core */}
        {(hero.hasJarvis || hero.hasArmor) && (
          <group
            position={[0, 0.15, 0.175]}
            onClick={(e) => {
              e.stopPropagation()
              onArcReactorClick?.()
            }}
          >
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.068, 0.012, 12, 24]} />
              <meshPhysicalMaterial color="#cbd5e1" metalness={0.95} roughness={0.15} />
            </mesh>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.056, 0.056, 0.02, 6]} />
              <meshStandardMaterial color={accentColor} emissive={accentColor} emissiveIntensity={3.2} toneMapped={false} />
            </mesh>
          </group>
        )}

        {/* Iron Spider 4 Mechanical Legs */}
        {((hero.id === 'spider_man_iron' && showArmor) || (isPlayer && customSuit.ironSpiderLegs)) && (
          <group position={[0, 0.15, -0.2]}>
            {[-1, 1].map((side) =>
              [0.35, -0.1].map((yOff, j) => (
                <mesh
                  key={`${side}_${j}`}
                  position={[side * 0.42, yOff + 0.25, -0.18]}
                  rotation={[0.3, side * 0.4, side * (j === 0 ? -0.6 : -1.1)]}
                  castShadow
                >
                  <cylinderGeometry args={[0.022, 0.014, 0.9, 10]} />
                  <meshPhysicalMaterial color="#d4af37" metalness={0.92} roughness={0.18} clearcoat={1} />
                </mesh>
              ))
            )}
          </group>
        )}

        {/* Cape with Spring Physics */}
        {(hero.hasCape || (isPlayer && customSuit.capeEnabled)) && (
          <mesh ref={capeRef} position={[0, 0.24, -0.21]} castShadow>
            <boxGeometry args={[0.52, 1.08, 0.025]} />
            <meshPhysicalMaterial
              color={isPlayer && customSuit.capeEnabled ? customSuit.capeColor : '#7f1d1d'}
              roughness={0.75}
              metalness={0.05}
              sheen={0.7}
              sheenColor="#fca5a5"
            />
          </mesh>
        )}

        {/* Neck & Sculpted Realistic Head / Helmet */}
        <mesh position={[0, 0.34, 0]}>
          <cylinderGeometry args={[0.065, 0.08, 0.12, 16]} />
          <meshPhysicalMaterial color={showArmor && hero.hasArmor ? '#334155' : skinTone} metalness={0.5} roughness={0.4} />
        </mesh>

        <group ref={headRef} position={[0, 0.49, 0]}>
          {showArmor && hero.hasArmor && !(isPlayer && helmetOpen) ? (
            <>
              <mesh castShadow scale={[0.92, 1.12, 0.98]}>
                <sphereGeometry args={[0.155, 28, 28]} />
                <meshPhysicalMaterial
                  color={primaryColor}
                  metalness={matMetalness}
                  roughness={matRoughness}
                  clearcoat={matClearcoat}
                />
              </mesh>
              <mesh position={[0, -0.01, 0.045]} scale={[0.84, 0.96, 0.88]}>
                <sphereGeometry args={[0.14, 24, 24, -Math.PI * 0.35, Math.PI * 0.7, Math.PI * 0.25, Math.PI * 0.55]} />
                <meshPhysicalMaterial color={secondaryColor} metalness={0.94} roughness={0.14} clearcoat={1} />
              </mesh>
              <group position={[0, 0.02, 0.15]}>
                <mesh position={[-0.048, 0, 0]} rotation={[0, 0, -0.1]}>
                  <boxGeometry args={[0.042, 0.014, 0.02]} />
                  <meshStandardMaterial color={accentColor} emissive={accentColor} emissiveIntensity={3.2} toneMapped={false} />
                </mesh>
                <mesh position={[0.048, 0, 0]} rotation={[0, 0, 0.1]}>
                  <boxGeometry args={[0.042, 0.014, 0.02]} />
                  <meshStandardMaterial color={accentColor} emissive={accentColor} emissiveIntensity={3.2} toneMapped={false} />
                </mesh>
              </group>
            </>
          ) : (
            <group>
              <RealisticFace3D
                heroId={hero.id}
                skinTone={skinTone}
                hairColor={hairColor}
                showHair={!(showArmor && hero.hasArmor)}
              />
              {/* Retracted Faceplate on Forehead when Helmet is Open */}
              {showArmor && hero.hasArmor && isPlayer && helmetOpen && (
                <mesh position={[0, 0.14, 0.08]} rotation={[-0.85, 0, 0]} scale={[0.8, 0.65, 0.7]}>
                  <sphereGeometry args={[0.13, 18, 18, -Math.PI * 0.35, Math.PI * 0.7, Math.PI * 0.2, Math.PI * 0.5]} />
                  <meshPhysicalMaterial color={secondaryColor} metalness={0.95} roughness={0.12} clearcoat={1} />
                </mesh>
              )}
            </group>
          )}
        </group>

        {/* Left Shoulder Pauldron + Sculpted Arm & Gauntlet */}
        <group ref={leftArmRef} position={[-0.29, 0.22, 0]}>
          {showArmor && hero.hasArmor && (
            <mesh position={[-0.02, 0.02, 0]} scale={[1.1, 0.9, 1.0]}>
              <sphereGeometry args={[0.095, 16, 16]} />
              <meshPhysicalMaterial color={primaryColor} metalness={matMetalness} roughness={matRoughness} clearcoat={matClearcoat} />
            </mesh>
          )}
          <mesh position={[0, -0.22, 0]} castShadow>
            <capsuleGeometry args={[0.068, 0.38, 10, 16]} />
            <meshPhysicalMaterial
              color={showArmor ? secondaryColor : skinTone}
              metalness={showArmor && hero.hasArmor ? matMetalness : 0.05}
              roughness={showArmor && hero.hasArmor ? matRoughness : 0.52}
              clearcoat={showArmor && hero.hasArmor ? matClearcoat : 0.1}
            />
          </mesh>
          {hero.id === 'captain_america' && (
            <mesh position={[-0.08, -0.35, 0.12]} rotation={[0, Math.PI / 2, 0]} castShadow>
              <cylinderGeometry args={[0.36, 0.36, 0.04, 32]} />
              <meshPhysicalMaterial color="#b91c1c" metalness={0.92} roughness={0.14} clearcoat={1} envMapIntensity={1.6} />
            </mesh>
          )}
        </group>

        {/* Right Shoulder Pauldron + Sculpted Arm & Gauntlet */}
        <group ref={rightArmRef} position={[0.29, 0.22, 0]}>
          {showArmor && hero.hasArmor && (
            <mesh position={[0.02, 0.02, 0]} scale={[1.1, 0.9, 1.0]}>
              <sphereGeometry args={[0.095, 16, 16]} />
              <meshPhysicalMaterial color={primaryColor} metalness={matMetalness} roughness={matRoughness} clearcoat={matClearcoat} />
            </mesh>
          )}
          <mesh position={[0, -0.22, 0]} castShadow>
            <capsuleGeometry args={[0.068, 0.38, 10, 16]} />
            <meshPhysicalMaterial
              color={showArmor ? secondaryColor : skinTone}
              metalness={showArmor && hero.hasArmor ? matMetalness : 0.05}
              roughness={showArmor && hero.hasArmor ? matRoughness : 0.52}
              clearcoat={showArmor && hero.hasArmor ? matClearcoat : 0.1}
            />
          </mesh>
          {/* Mark 50 / 85 Nanotech Energy Blade during Melee Combo */}
          {meleeActive && (
            <mesh position={[0, -0.55, 0.18]} rotation={[Math.PI / 2, 0, 0]}>
              <coneGeometry args={[0.055, 0.72, 6]} />
              <meshStandardMaterial color={accentColor} emissive={accentColor} emissiveIntensity={4} toneMapped={false} />
            </mesh>
          )}
          {holdingPhone && (
            <mesh position={[0, -0.44, 0.1]} rotation={[-0.5, 0, 0]}>
              <boxGeometry args={[0.08, 0.15, 0.015]} />
              <meshStandardMaterial color="#0f172a" emissive="#38bdf8" emissiveIntensity={1.4} />
            </mesh>
          )}
          {hero.id === 'thor_odinson' && (
            <group position={[0.04, -0.42, 0.18]} rotation={[Math.PI / 2, 0, 0]}>
              <mesh>
                <cylinderGeometry args={[0.025, 0.025, 0.55, 8]} />
                <meshStandardMaterial color="#78350f" roughness={0.8} />
              </mesh>
              <mesh position={[0, 0.25, 0]}>
                <boxGeometry args={[0.14, 0.14, 0.24]} />
                <meshPhysicalMaterial color="#94a3b8" metalness={0.95} roughness={0.18} clearcoat={0.8} />
              </mesh>
            </group>
          )}
        </group>
      </group>

      {/* Sculpted Thigh & Shin Greaves + Boot Thrusters */}
      <group ref={leftLegRef} position={[-0.11, 0.66, 0]}>
        <mesh position={[0, -0.3, 0]} castShadow>
          <capsuleGeometry args={[0.082, 0.44, 10, 16]} />
          <meshPhysicalMaterial
            color={showArmor ? primaryColor : '#0f172a'}
            metalness={showArmor && hero.hasArmor ? matMetalness : 0.1}
            roughness={showArmor && hero.hasArmor ? matRoughness : 0.7}
            clearcoat={showArmor && hero.hasArmor ? matClearcoat : 0.05}
          />
        </mesh>
        {isAirborne && showArmor && (
          <mesh position={[0, -0.68, 0]}>
            <coneGeometry args={[0.06, 0.35, 12]} />
            <meshStandardMaterial color={accentColor} emissive={accentColor} emissiveIntensity={4} toneMapped={false} />
          </mesh>
        )}
      </group>
      <group ref={rightLegRef} position={[0.11, 0.66, 0]}>
        <mesh position={[0, -0.3, 0]} castShadow>
          <capsuleGeometry args={[0.082, 0.44, 10, 16]} />
          <meshPhysicalMaterial
            color={showArmor ? primaryColor : '#0f172a'}
            metalness={showArmor && hero.hasArmor ? matMetalness : 0.1}
            roughness={showArmor && hero.hasArmor ? matRoughness : 0.7}
            clearcoat={showArmor && hero.hasArmor ? matClearcoat : 0.05}
          />
        </mesh>
        {isAirborne && showArmor && (
          <mesh position={[0, -0.68, 0]}>
            <coneGeometry args={[0.06, 0.35, 12]} />
            <meshStandardMaterial color={accentColor} emissive={accentColor} emissiveIntensity={4} toneMapped={false} />
          </mesh>
        )}
      </group>
    </group>
  )
}
