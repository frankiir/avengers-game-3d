import React from 'react'
import { ALL_HEROES, useGameStore } from '../store/useGameStore'
import { audioEngine } from '../engine/AudioEngine'

interface JarvisEyeHUDProps {
  onFireWeapon: (weapon: 'repulsor' | 'missiles' | 'unibeam') => void
}

export const JarvisEyeHUD: React.FC<JarvisEyeHUDProps> = ({ onFireWeapon }) => {
  const {
    cameraMode,
    activeHeroId,
    isSuitedUp,
    heroHp,
    heroMaxHp,
    stamina,
    playerPos,
    enemies,
    lockedEnemyId,
    setLockedEnemy,
    gameMode,
  } = useGameStore()

  const hero = ALL_HEROES.find((h) => h.id === activeHeroId) || ALL_HEROES[0]
  const showFullHelmetHud = cameraMode === 'eyeView' && isSuitedUp && (hero.hasJarvis || hero.hasArmor)
  const aiLabel = hero.aiName || 'J.A.R.V.I.S.'
  const lockedEnemy = enemies.find((e) => e.id === lockedEnemyId) || enemies[0]

  if (!showFullHelmetHud && gameMode !== 'combat' && gameMode !== 'survival' && gameMode !== 'training' && gameMode !== 'cave_escape') {
    return null
  }

  return (
    <div className="pointer-events-none fixed inset-0 z-20 overflow-hidden">
      {/* Curved Helmet Visor Frame in Eye-View */}
      {showFullHelmetHud && (
        <>
          <div
            className="absolute inset-0 border-[12px] border-sky-500/20 rounded-[48px] shadow-[inset_0_0_90px_rgba(56,189,248,0.22)]"
            style={{
              background:
                'radial-gradient(circle at center, transparent 58%, rgba(2, 132, 199, 0.14) 88%, rgba(8, 47, 73, 0.45) 100%)',
            }}
          />
          <div className="jarvis-scanline absolute inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-sky-400/50 to-transparent" />

          {/* Left Curved Telemetry: Arc Reactor & Biometrics */}
          <div className="absolute left-6 top-1/2 -translate-y-1/2 w-52 bg-slate-950/60 border border-sky-400/40 rounded-2xl p-3 backdrop-blur-md text-sky-300 font-mono text-xs space-y-2 shadow-lg shadow-sky-500/10">
            <div className="flex items-center justify-between border-b border-sky-500/30 pb-1">
              <span className="font-bold tracking-wider text-sky-200">{aiLabel} OS</span>
              <span className="text-[10px] text-emerald-400">ONLINE</span>
            </div>
            <div>
              <div className="flex justify-between text-[11px]">
                <span>ARC REACTOR</span>
                <span>{Math.round((stamina / 100) * 100)}%</span>
              </div>
              <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden mt-0.5">
                <div className="h-full bg-sky-400 transition-all" style={{ width: `${stamina}%` }} />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-[11px]">
                <span>SUIT INTEGRITY</span>
                <span>
                  {heroHp}/{heroMaxHp}
                </span>
              </div>
              <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden mt-0.5">
                <div
                  className="h-full bg-emerald-400 transition-all"
                  style={{ width: `${Math.max(0, (heroHp / heroMaxHp) * 100)}%` }}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-1 text-[10px] text-sky-300/90 pt-1">
              <div>ALT: {(playerPos[1] * 3.2).toFixed(1)}m</div>
              <div>SPD: 128 km/h</div>
              <div>TEMP: 36.6°C</div>
              <div>LOCK: {lockedEnemy ? 'ACTIVE' : 'SCAN'}</div>
            </div>
          </div>

          {/* Right Curved Telemetry: 3D Scanning Radar */}
          <div className="absolute right-6 top-1/2 -translate-y-1/2 w-48 bg-slate-950/60 border border-sky-400/40 rounded-2xl p-3 backdrop-blur-md text-sky-300 font-mono text-xs space-y-2">
            <div className="text-[11px] font-bold tracking-wider border-b border-sky-500/30 pb-1">
              3D TACTICAL RADAR
            </div>
            <div className="relative w-32 h-32 mx-auto rounded-full border border-sky-400/50 bg-sky-950/30 flex items-center justify-center">
              <div className="w-20 h-20 rounded-full border border-sky-400/30" />
              <div className="w-8 h-8 rounded-full border border-sky-400/30 absolute" />
              <div className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />
              {enemies.map((e, idx) => (
                <div
                  key={e.id}
                  className="absolute w-2.5 h-2.5 rounded-full bg-rose-500 shadow-[0_0_8px_#f43f5e]"
                  style={{
                    left: `${50 + Math.sin(idx * 1.7) * 32}%`,
                    top: `${50 - Math.cos(idx * 1.7) * 32}%`,
                  }}
                />
              ))}
            </div>
            {lockedEnemy && (
              <div className="text-[10px] text-rose-300 bg-rose-950/40 border border-rose-500/40 rounded-lg p-1.5">
                <div className="font-bold truncate">BIO-SCAN: {lockedEnemy.name}</div>
                <div>
                  HP: {lockedEnemy.hp} / {lockedEnemy.maxHp}
                </div>
              </div>
            )}
          </div>
        </>
      )}

      {/* Circular Lock-On Reticle in Center (Combat / Survival / Training / Eye-View) */}
      {(lockedEnemy || showFullHelmetHud) && (
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center">
          <div className="relative w-28 h-28 flex items-center justify-center">
            <div className="reticle-spin absolute inset-0 rounded-full border-2 border-dashed border-sky-400/80 shadow-[0_0_20px_rgba(56,189,248,0.4)]" />
            <div className="absolute inset-3 rounded-full border border-amber-400/70" />
            <div className="w-2 h-2 rounded-full bg-rose-500 shadow-[0_0_10px_#f43f5e]" />
          </div>
          {lockedEnemy && (
            <div className="mt-1 px-2 py-0.5 rounded bg-slate-950/80 border border-sky-400/50 text-[10px] font-mono text-sky-200">
              LOCKED: {lockedEnemy.name} ({lockedEnemy.hp} HP)
            </div>
          )}

          {/* Quick Weapon Fire Buttons (Clickable + Keyboard 1/2/3 or F) */}
          {(gameMode === 'combat' || gameMode === 'survival' || gameMode === 'training' || gameMode === 'cave_escape') && (
            <div className="pointer-events-auto mt-3 flex gap-2">
              <button
                onClick={() => {
                  audioEngine.playRepulsor()
                  onFireWeapon('repulsor')
                }}
                className="px-2.5 py-1 rounded-lg bg-sky-500/25 hover:bg-sky-500/45 border border-sky-400 text-sky-100 text-[11px] font-semibold backdrop-blur"
              >
                [F] Repulsor
              </button>
              <button
                onClick={() => {
                  audioEngine.playRepulsor()
                  onFireWeapon('missiles')
                }}
                className="px-2.5 py-1 rounded-lg bg-amber-500/25 hover:bg-amber-500/45 border border-amber-400 text-amber-100 text-[11px] font-semibold backdrop-blur"
              >
                [Q] Tên lửa vai
              </button>
              <button
                onClick={() => {
                  audioEngine.playUnibeam()
                  onFireWeapon('unibeam')
                }}
                className="px-2.5 py-1 rounded-lg bg-rose-500/25 hover:bg-rose-500/45 border border-rose-400 text-rose-100 text-[11px] font-semibold backdrop-blur"
              >
                [E] Unibeam
              </button>
              {enemies.length > 1 && (
                <button
                  onClick={() => {
                    const idx = enemies.findIndex((e) => e.id === lockedEnemy?.id)
                    const next = enemies[(idx + 1) % enemies.length]
                    if (next) setLockedEnemy(next.id)
                  }}
                  className="px-2 py-1 rounded-lg bg-slate-800/80 hover:bg-slate-700 border border-slate-600 text-slate-200 text-[11px]"
                >
                  [Tab] Đổi mục tiêu
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
