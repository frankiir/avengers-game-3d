import React from 'react'

interface CharacterFaceProps {
  heroId: string
  skinTone?: string
  hairColor?: string
  showHair?: boolean
}

function getHeroAppearance(heroId: string, defaultSkin: string, defaultHair: string) {
  switch (heroId) {
    case 'iron_man_mk85':
    case 'iron_man_mk42':
      return { skin: '#e8b896', hair: '#1e1b18', eyeColor: '#451a03', hasGoatee: true, beardStyle: 'tony' as const }
    case 'captain_america':
      return { skin: '#f3c6a5', hair: '#d4a359', eyeColor: '#2563eb', hasGoatee: false, beardStyle: 'none' as const }
    case 'thor_odinson':
      return { skin: '#f0c2a0', hair: '#ca9a4b', eyeColor: '#38bdf8', hasGoatee: true, beardStyle: 'full' as const }
    case 'spider_man_iron':
      return { skin: '#f2c5a2', hair: '#3f2314', eyeColor: '#573016', hasGoatee: false, beardStyle: 'none' as const }
    case 'doctor_strange':
      return { skin: '#ecc09e', hair: '#18181b', eyeColor: '#475569', hasGoatee: true, beardStyle: 'tony' as const, greyTemples: true }
    case 'black_panther':
    case 'falcon':
    case 'war_machine':
      return { skin: '#6b4226', hair: '#111111', eyeColor: '#29170b', hasGoatee: true, beardStyle: 'tony' as const }
    case 'hulk_banner':
      return { skin: '#3b7a3f', hair: '#18181b', eyeColor: '#22c55e', hasGoatee: false, beardStyle: 'none' as const }
    case 'scarlet_witch':
    case 'black_widow':
      return { skin: '#f6d2b8', hair: '#9a3412', eyeColor: '#16a34a', hasGoatee: false, beardStyle: 'none' as const, isFemale: true }
    case 'captain_marvel':
      return { skin: '#f5ccb0', hair: '#eab308', eyeColor: '#2563eb', hasGoatee: false, beardStyle: 'none' as const, isFemale: true }
    case 'helen_cho':
      return { skin: '#f8d9c2', hair: '#0f172a', eyeColor: '#1e1b18', hasGoatee: false, beardStyle: 'none' as const, isFemale: true }
    case 'vision':
      return { skin: '#9f1239', hair: '#9f1239', eyeColor: '#38bdf8', hasGoatee: false, beardStyle: 'none' as const, mindStone: true }
    case 'thanos':
      return { skin: '#7e22ce', hair: '#581c87', eyeColor: '#9333ea', hasGoatee: false, beardStyle: 'none' as const }
    default:
      return { skin: defaultSkin, hair: defaultHair, eyeColor: '#334155', hasGoatee: false, beardStyle: 'none' as const }
  }
}

export const RealisticFace3D: React.FC<CharacterFaceProps> = ({
  heroId,
  skinTone = '#eec09b',
  hairColor = '#1e1b18',
  showHair = true,
}) => {
  const look = getHeroAppearance(heroId, skinTone, hairColor)

  return (
    <group>
      {/* Cranium & Subsurface-like Skin */}
      <mesh castShadow scale={[0.92, 1.12, 0.98]}>
        <sphereGeometry args={[0.155, 28, 28]} />
        <meshPhysicalMaterial
          color={look.skin}
          roughness={0.48}
          metalness={0.02}
          clearcoat={0.08}
          sheen={0.5}
          sheenColor="#ffedd5"
        />
      </mesh>

      {/* Sculpted Jawline / Chin */}
      <mesh position={[0, -0.075, 0.035]} scale={[0.78, 0.65, 0.8]}>
        <sphereGeometry args={[0.11, 20, 20]} />
        <meshPhysicalMaterial color={look.skin} roughness={0.5} sheen={0.45} sheenColor="#ffedd5" />
      </mesh>

      {/* Ears */}
      {[-0.142, 0.142].map((ex, i) => (
        <mesh key={i} position={[ex, 0.0, -0.01]} scale={[0.35, 0.65, 0.45]}>
          <sphereGeometry args={[0.06, 12, 12]} />
          <meshStandardMaterial color={look.skin} roughness={0.55} />
        </mesh>
      ))}

      {/* Realistic Eyes (Sclera + Iris + Pupil) */}
      {[-0.048, 0.048].map((x, idx) => (
        <group key={idx} position={[x, 0.022, 0.136]}>
          {/* Sclera */}
          <mesh scale={[1.15, 0.82, 0.55]}>
            <sphereGeometry args={[0.022, 14, 14]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.2} />
          </mesh>
          {/* Iris */}
          <mesh position={[0, 0, 0.011]} scale={[1, 1, 0.35]}>
            <sphereGeometry args={[0.011, 12, 12]} />
            <meshStandardMaterial color={look.eyeColor} roughness={0.15} />
          </mesh>
          {/* Pupil */}
          <mesh position={[0, 0, 0.014]} scale={[1, 1, 0.2]}>
            <sphereGeometry args={[0.0055, 10, 10]} />
            <meshBasicMaterial color="#020617" />
          </mesh>
          {/* Eyebrow */}
          <mesh position={[0, 0.024, 0.004]} rotation={[0, 0, idx === 0 ? 0.08 : -0.08]}>
            <boxGeometry args={[0.042, 0.007, 0.01]} />
            <meshStandardMaterial color={look.hair} roughness={0.8} />
          </mesh>
        </group>
      ))}

      {/* Sculpted Nose Bridge & Tip */}
      <mesh position={[0, -0.004, 0.152]} rotation={[-0.22, 0, 0]}>
        <coneGeometry args={[0.018, 0.052, 10]} />
        <meshPhysicalMaterial color={look.skin} roughness={0.48} />
      </mesh>

      {/* Natural Lips */}
      <mesh position={[0, -0.052, 0.138]} scale={[1.4, 0.45, 0.5]}>
        <sphereGeometry args={[0.024, 12, 12]} />
        <meshStandardMaterial color={look.isFemale ? '#be123c' : '#b87a68'} roughness={0.4} />
      </mesh>

      {/* Vision's Mind Stone */}
      {look.mindStone && (
        <mesh position={[0, 0.068, 0.142]}>
          <octahedronGeometry args={[0.018, 1]} />
          <meshStandardMaterial color="#facc15" emissive="#facc15" emissiveIntensity={3.5} toneMapped={false} />
        </mesh>
      )}

      {/* Tony Stark / Strange Signature Goatee or Thor Beard */}
      {look.beardStyle === 'tony' && (
        <group position={[0, -0.055, 0.134]}>
          {/* Mustache */}
          <mesh position={[0, 0.016, 0.006]}>
            <boxGeometry args={[0.058, 0.009, 0.012]} />
            <meshStandardMaterial color="#18181b" roughness={0.85} />
          </mesh>
          {/* Chin Goatee */}
          <mesh position={[0, -0.022, -0.002]}>
            <boxGeometry args={[0.046, 0.028, 0.018]} />
            <meshStandardMaterial color="#18181b" roughness={0.85} />
          </mesh>
        </group>
      )}

      {look.beardStyle === 'full' && (
        <mesh position={[0, -0.068, 0.085]} scale={[0.92, 0.85, 0.85]}>
          <sphereGeometry args={[0.095, 16, 16]} />
          <meshStandardMaterial color={look.hair} roughness={0.85} />
        </mesh>
      )}

      {/* Styled Hair */}
      {showHair && heroId !== 'vision' && heroId !== 'thanos' && (
        <group>
          <mesh position={[0, 0.055, -0.012]} castShadow scale={[0.97, 1.06, 1.02]}>
            <sphereGeometry args={[0.162, 20, 20, 0, Math.PI * 2, 0, look.isFemale ? Math.PI * 0.72 : Math.PI * 0.56]} />
            <meshStandardMaterial color={look.hair} roughness={0.72} />
          </mesh>
          {look.greyTemples && (
            <>
              <mesh position={[-0.142, 0.035, 0.02]}>
                <boxGeometry args={[0.016, 0.045, 0.045]} />
                <meshStandardMaterial color="#cbd5e1" roughness={0.6} />
              </mesh>
              <mesh position={[0.142, 0.035, 0.02]}>
                <boxGeometry args={[0.016, 0.045, 0.045]} />
                <meshStandardMaterial color="#cbd5e1" roughness={0.6} />
              </mesh>
            </>
          )}
        </group>
      )}
    </group>
  )
}
