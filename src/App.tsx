import React, { useCallback, useEffect, useState } from 'react'
import { GameCanvas3D, Projectile } from './engine/GameCanvas3D'
import { MainHUD } from './modes/MainHUD'
import { JarvisEyeHUD } from './hud_jarvis/JarvisEyeHUD'
import { CombatSlowMoOverlay } from './hud_jarvis/CombatSlowMoOverlay'
import { SmartphoneUI } from './smartphone/SmartphoneUI'
import { DailyDutiesPanel } from './daily_duties/DailyDutiesPanel'
import { HomeAndFamilyModal } from './family_life/HomeAndFamilyModal'
import { ShopModal } from './shop/ShopModal'
import { SocialAndCommsModal } from './social/SocialAndCommsModal'
import { WorldMapModal } from './world_map/WorldMapModal'
import { WorkshopAndMuseumModal } from './workshop/WorkshopAndMuseumModal'
import { useGameStore } from './store/useGameStore'
import { audioEngine } from './engine/AudioEngine'

export function App() {
  const [projectiles, setProjectiles] = useState<Projectile[]>([])
  const [meleeActive, setMeleeActive] = useState(false)

  const fireWeapon = useCallback((weapon: 'repulsor' | 'missiles' | 'unibeam') => {
    const state = useGameStore.getState()
    const target = state.enemies.find((e) => e.id === state.lockedEnemyId) || state.enemies[0]
    const from: [number, number, number] = [state.playerPos[0], state.playerPos[1] + 1.4, state.playerPos[2]]
    const to: [number, number, number] = target
      ? [target.position[0], target.position[1] + 0.5, target.position[2]]
      : [state.playerPos[0], state.playerPos[1] + 1.4, state.playerPos[2] - 16]

    if (weapon === 'missiles') {
      // Multi-missile barrage from Endgame mode
      const barrage: Projectile[] = [-0.6, 0, 0.6].map((offset, idx) => ({
        id: `msl_${Date.now()}_${idx}`,
        from: [from[0] + offset, from[1] + 0.35, from[2]],
        to: [to[0] + offset * 0.5, to[1], to[2]],
        color: '#f59e0b',
        progress: 0,
      }))
      setProjectiles((prev) => [...prev, ...barrage])
    } else {
      const color = weapon === 'unibeam' ? '#7dd3fc' : '#38bdf8'
      setProjectiles((prev) => [
        ...prev,
        {
          id: `pr_${Date.now()}_${Math.random()}`,
          from,
          to,
          color,
          progress: 0,
          isBeam: weapon === 'unibeam',
        },
      ])
    }

    const dmg = weapon === 'unibeam' ? 450 : weapon === 'missiles' ? 310 : 175
    if (target) {
      state.damageEnemy(target.id, dmg)
      if (state.gameMode === 'training') {
        state.registerTrainingHit(dmg)
      }
    }
  }, [])

  const handleSpecialAction = useCallback((action: 'slam' | 'melee') => {
    const state = useGameStore.getState()
    if (action === 'slam') {
      audioEngine.playUnibeam()
      state.setPlayerPos([state.playerPos[0], 0, state.playerPos[2]])
      // Damage all nearby enemies with shockwave
      state.enemies.forEach((en) => {
        const dist = Math.hypot(en.position[0] - state.playerPos[0], en.position[2] - state.playerPos[2])
        if (dist < 14) {
          state.damageEnemy(en.id, 340)
        }
      })
    } else if (action === 'melee') {
      audioEngine.playCounterHit()
      setMeleeActive(true)
      setTimeout(() => setMeleeActive(false), 380)
      const target = state.enemies.find((e) => e.id === state.lockedEnemyId) || state.enemies[0]
      if (target) {
        state.damageEnemy(target.id, 260)
      }
    }
  }, [])

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return
      const k = e.key.toLowerCase()
      const store = useGameStore.getState()

      // Prevent space/arrows/tab from scrolling or unfocusing page
      if (k === ' ' || k === 'tab' || k.startsWith('arrow')) {
        e.preventDefault()
      }

      if (k === 'c') {
        store.cycleCameraMode()
      } else if (k === 'p') {
        store.setPhoneOpen(!store.phoneOpen)
      } else if (k === 'h') {
        store.toggleHelmetOpen()
      } else if (k === 'f' || k === '1') {
        audioEngine.playRepulsor()
        fireWeapon('repulsor')
      } else if (k === 'q' || k === '3') {
        audioEngine.playRepulsor()
        fireWeapon('missiles')
      } else if (k === 'e' || k === '2') {
        audioEngine.playUnibeam()
        fireWeapon('unibeam')
      } else if (k === 'r' || k === '4') {
        handleSpecialAction('slam')
      } else if (k === 'g' || k === '5') {
        handleSpecialAction('melee')
      } else if (k === 'tab') {
        if (store.enemies.length > 1) {
          const idx = store.enemies.findIndex((en) => en.id === store.lockedEnemyId)
          const next = store.enemies[(idx + 1) % store.enemies.length]
          if (next) store.setLockedEnemy(next.id)
        }
      } else if (k === 'v') {
        if (!store.micActive) {
          store.setMicActive(true)
          audioEngine.startVoiceRecognition(
            (text) => {
              store.sendChatMessage('Bạn (Mic)', text, true)
              audioEngine.speakComms(`Comms: ${text}`)
            },
            () => store.setMicActive(false)
          )
        }
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [fireWeapon, handleSpecialAction])

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-slate-950">
      <GameCanvas3D projectiles={projectiles} setProjectiles={setProjectiles} meleeActive={meleeActive} />
      <MainHUD onSpecialAction={handleSpecialAction} />
      <JarvisEyeHUD onFireWeapon={fireWeapon} />
      <CombatSlowMoOverlay />
      <SmartphoneUI />
      <DailyDutiesPanel />
      <HomeAndFamilyModal />
      <ShopModal />
      <SocialAndCommsModal />
      <WorldMapModal />
      <WorkshopAndMuseumModal />
    </div>
  )
}

export default App
