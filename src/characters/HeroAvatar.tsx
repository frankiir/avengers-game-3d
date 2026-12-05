import React, { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import * as THREE from 'three'
import { HeroCharacter, useGameStore } from '../store/useGameStore'
import { createNanotechMaterial, evalArmorBezier } from '../shaders/NanotechShader'

interface HeroAvatarProps {
  hero: HeroCharacter
  position?: [number, number, number]
  rotationY?: number
  isPlayer?: boolean
  isMoving?: boolean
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
  holdingPhone = false,
  speechBubble = null,
  label,
  skinTone = '#f0c4a0',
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
  const hairRef = useRef<THREE.Mesh>(null)

  const { isSuitedUp, suitUpProgress, suitUpAnimating, setSuitUpProgress, customSuit, activeHeroId } =
    useGameStore()

  // Use custom suit colors if this is the active player & customized
  const primaryColor = isPlayer && activeHeroId === 'iron_man_mk85' ? customSuit.chestColor : hero.primaryColor
  const secondaryColor = isPlayer && activeHeroId === 'iron_man_mk85' ? customSuit.armsColor : hero.secondaryColor
  const accentColor = isPlayer && activeHeroId === 'iron_man_mk85' ? customSuit.arcColor : hero.accentColor

  const nanoMat = useMemo(() => createNanotechMaterial(primaryColor, accentColor), [primaryColor, accentColor])

  // Secondary spring state for cape & hair
  const capeVel = useRef(0)
  const capeAngle = useRef(0.12)

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime

    // Suit-Up animation (~1.5s)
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

    // Idle breathing + ground IK-like subtle bounce
    if (torsoRef.current) {
      const breath = Math.sin(t * 2.2) * 0.015
      torsoRef.current.position.y = 1.05 + breath + (isMoving ? Math.abs(Math.sin(t * 9)) * 0.04 : 0)
    }

    if (headRef.current) {
      headRef.current.rotation.y = Math.sin(t * 0.9) * 0.06
      headRef.current.rotation.x = holdingPhone ? 0.35 : Math.sin(t * 1.6) * 0.025
    }

    // Walking / Idle limbs
    const walkSwing = isMoving ? Math.sin(t * 9) * 0.55 : Math.sin(t * 1.5) * 0.04
    if (leftLegRef.current && rightLegRef.current) {
      leftLegRef.current.rotation.x = walkSwing
      rightLegRef.current.rotation.x = -walkSwing
    }
    if (leftArmRef.current && rightArmRef.current) {
      leftArmRef.current.rotation.x = -walkSwing * 0.8
      if (holdingPhone) {
        rightArmRef.current.rotation.x = -1.05
        rightArmRef.current.rotation.z = -0.25
      } else {
        rightArmRef.current.rotation.x = walkSwing * 0.8
        rightArmRef.current.rotation.z = 0
      }
    }

    // Spring physics for cape & hair
    const targetCape = isMoving ? 0.55 + Math.sin(t * 8) * 0.12 : 0.14 + Math.sin(t * 2) * 0.04
    const springForce = (targetCape - capeAngle.current) * 18
    capeVel.current = (capeVel.current + springForce * delta) * 0.88
    capeAngle.current += capeVel.current * delta
    if (capeRef.current) {
      capeRef.current.rotation.x = capeAngle.current
    }
    if (hairRef.current) {
      hairRef.current.rotation.x = capeAngle.current * 0.35
    }
  })

  // Bezier offset for Mark 42 flying parts during suit-up
  const bezierOffset = useMemo(() => new THREE.Vector3(), [])
  if (isPlayer && hero.suitUpType === 'bezier_parts' && suitUpAnimating) {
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
      {/* Speech Bubble 3D */}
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

      {/* Torso */}
      <group ref={torsoRef} position={[0, 1.05, 0]}>
        <mesh castShadow receiveShadow position={[bezierOffset.x * 0.3, bezierOffset.y * 0.3, bezierOffset.z * 0.3]}>
          <capsuleGeometry args={[0.24, 0.42, 12, 20]} />
          {hero.suitUpType === 'nanotech' && isPlayer && suitUpAnimating ? (
            <primitive object={nanoMat} attach="material" />
          ) : (
            <meshPhysicalMaterial
              color={showArmor ? primaryColor : '#1e293b'}
              metalness={showArmor ? hero.metalness : 0.08}
              roughness={showArmor ? hero.roughness : 0.65}
              clearcoat={showArmor ? hero.clearcoat : 0.1}
              envMapIntensity={1.4}
            />
          )}
        </mesh>

        {/* Arc Reactor / Chest Emblem (Clickable for Suit-Up) */}
        {(hero.hasJarvis || hero.hasArmor) && (
          <mesh
            position={[0, 0.14, 0.23]}
            onClick={(e) => {
              e.stopPropagation()
              onArcReactorClick?.()
            }}
          >
            <cylinderGeometry args={[0.075, 0.075, 0.03, 6]} />
            <meshStandardMaterial
              color={accentColor}
              emissive={accentColor}
              emissiveIntensity={2.8}
              toneMapped={false}
            />
          </mesh>
        )}

        {/* Iron Spider 4 Mechanical Legs */}
        {((hero.id === 'spider_man_iron' && showArmor) || (isPlayer && customSuit.ironSpiderLegs)) && (
          <group position={[0, 0.15, -0.22]}>
            {[-1, 1].map((side) =>
              [0.35, -0.1].map((yOff, j) => (
                <mesh
                  key={`${side}_${j}`}
                  position={[side * 0.42, yOff + 0.25, -0.18]}
                  rotation={[0.3, side * 0.4, side * (j === 0 ? -0.6 : -1.1)]}
                  castShadow
                >
                  <cylinderGeometry args={[0.025, 0.015, 0.9, 8]} />
                  <meshPhysicalMaterial color="#d4af37" metalness={0.92} roughness={0.18} clearcoat={1} />
                </mesh>
              ))
            )}
          </group>
        )}

        {/* Cape with Spring Physics */}
        {(hero.hasCape || (isPlayer && customSuit.capeEnabled)) && (
          <mesh ref={capeRef} position={[0, 0.26, -0.23]} castShadow>
            <boxGeometry args={[0.56, 1.05, 0.03]} />
            <meshPhysicalMaterial
              color={isPlayer && customSuit.capeEnabled ? customSuit.capeColor : '#7f1d1d'}
              roughness={0.75}
              metalness={0.05}
              sheen={0.7}
              sheenColor="#fca5a5"
            />
          </mesh>
        )}

        {/* Head */}
        <group ref={headRef} position={[0, 0.48, 0]}>
          <mesh castShadow>
            <sphereGeometry args={[0.17, 24, 24]} />
            <meshPhysicalMaterial
              color={showArmor && hero.hasArmor ? primaryColor : skinTone}
              metalness={showArmor && hero.hasArmor ? hero.metalness : 0.02}
              roughness={showArmor && hero.hasArmor ? hero.roughness : 0.55}
              clearcoat={showArmor && hero.hasArmor ? hero.clearcoat : 0.08}
              sheen={showArmor && hero.hasArmor ? 0 : 0.45}
              sheenColor="#ffedd5"
            />
          </mesh>

          {/* Hair if not helmeted */}
          {(!showArmor || !hero.hasArmor) && (
            <mesh ref={hairRef} position={[0, 0.06, -0.02]} castShadow>
              <sphereGeometry args={[0.175, 16, 16, 0, Math.PI * 2, 0, Math.PI * 0.58]} />
              <meshStandardMaterial color={hairColor} roughness={0.7} />
            </mesh>
          )}

          {/* Glowing Eyes / Visor when suited */}
          {showArmor && hero.hasArmor && (
            <group position={[0, 0.02, 0.15]}>
              <mesh position={[-0.055, 0, 0]}>
                <boxGeometry args={[0.045, 0.018, 0.02]} />
                <meshStandardMaterial color={accentColor} emissive={accentColor} emissiveIntensity={3} toneMapped={false} />
              </mesh>
              <mesh position={[0.055, 0, 0]}>
                <boxGeometry args={[0.045, 0.018, 0.02]} />
                <meshStandardMaterial color={accentColor} emissive={accentColor} emissiveIntensity={3} toneMapped={false} />
              </mesh>
            </group>
          )}
        </group>

        {/* Left Arm */}
        <group ref={leftArmRef} position={[-0.33, 0.2, 0]}>
          <mesh position={[0, -0.22, 0]} castShadow>
            <capsuleGeometry args={[0.08, 0.36, 8, 12]} />
            <meshPhysicalMaterial
              color={showArmor ? secondaryColor : skinTone}
              metalness={showArmor && hero.hasArmor ? hero.metalness : 0.05}
              roughness={showArmor && hero.hasArmor ? hero.roughness : 0.55}
              clearcoat={showArmor && hero.hasArmor ? 0.9 : 0.1}
            />
          </mesh>
          {/* Captain America Vibranium Shield */}
          {hero.id === 'captain_america' && (
            <mesh position={[-0.08, -0.35, 0.12]} rotation={[0, Math.PI / 2, 0]} castShadow>
              <cylinderGeometry args={[0.36, 0.36, 0.04, 32]} />
              <meshPhysicalMaterial color="#b91c1c" metalness={0.92} roughness={0.14} clearcoat={1} envMapIntensity={1.6} />
            </mesh>
          )}
        </group>

        {/* Right Arm */}
        <group ref={rightArmRef} position={[0.33, 0.2, 0]}>
          <mesh position={[0, -0.22, 0]} castShadow>
            <capsuleGeometry args={[0.08, 0.36, 8, 12]} />
            <meshPhysicalMaterial
              color={showArmor ? secondaryColor : skinTone}
              metalness={showArmor && hero.hasArmor ? hero.metalness : 0.05}
              roughness={showArmor && hero.hasArmor ? hero.roughness : 0.55}
              clearcoat={showArmor && hero.hasArmor ? 0.9 : 0.1}
            />
          </mesh>
          {/* Smartphone in hand in Peaceful Mode */}
          {holdingPhone && (
            <mesh position={[0, -0.44, 0.1]} rotation={[-0.5, 0, 0]}>
              <boxGeometry args={[0.08, 0.15, 0.015]} />
              <meshStandardMaterial color="#0f172a" emissive="#38bdf8" emissiveIntensity={1.4} />
            </mesh>
          )}
          {/* Thor's Stormbreaker / Mjolnir */}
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

      {/* Left & Right Legs (Ground IK-aligned) */}
      <group ref={leftLegRef} position={[-0.12, 0.62, 0]}>
        <mesh position={[0, -0.28, 0]} castShadow>
          <capsuleGeometry args={[0.095, 0.42, 8, 12]} />
          <meshPhysicalMaterial
            color={showArmor ? primaryColor : '#0f172a'}
            metalness={showArmor && hero.hasArmor ? hero.metalness : 0.1}
            roughness={showArmor && hero.hasArmor ? hero.roughness : 0.7}
            clearcoat={showArmor && hero.hasArmor ? 0.85 : 0.05}
          />
        </mesh>
      </group>
      <group ref={rightLegRef} position={[0.12, 0.62, 0]}>
        <mesh position={[0, -0.28, 0]} castShadow>
          <capsuleGeometry args={[0.095, 0.42, 8, 12]} />
          <meshPhysicalMaterial
            color={showArmor ? primaryColor : '#0f172a'}
            metalness={showArmor && hero.hasArmor ? hero.metalness : 0.1}
            roughness={showArmor && hero.hasArmor ? hero.roughness : 0.7}
            clearcoat={showArmor && hero.hasArmor ? 0.85 : 0.05}
          />
        </mesh>
      </group>
    </group>
  )
}
