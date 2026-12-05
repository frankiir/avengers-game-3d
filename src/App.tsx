import React, { useCallback, useEffect, useState } from 'react'
import { GameCanvas3D } from './engine/GameCanvas3D'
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

interface Projectile {
  id: string
  from: [number, number, number]
  to: [number, number, number]
  color: string
  progress: number
}

export function App() {
  const [projectiles, setProjectiles] = useState<Projectile[]>([])

  const fireWeapon = useCallback((weapon: 'repulsor' | 'missiles' | 'unibeam') => {
    const state = useGameStore.getState()
    const target = state.enemies.find((e) => e.id === state.lockedEnemyId) || state.enemies[0]
    const from: [number, number, number] = [state.playerPos[0], state.playerPos[1] + 1.4, state.playerPos[2]]
    const to: [number, number, number] = target
      ? [target.position[0], target.position[1] + 0.5, target.position[2]]
      : [state.playerPos[0], state.playerPos[1] + 1.4, state.playerPos[2] - 14]

    const color = weapon === 'unibeam' ? '#f43f5e' : weapon === 'missiles' ? '#f59e0b' : '#38bdf8'
    const dmg = weapon === 'unibeam' ? 420 : weapon === 'missiles' ? 280 : 165

    setProjectiles((prev) => [...prev, { id: `pr_${Date.now()}_${Math.random()}`, from, to, color, progress: 0 }])

    if (target) {
      state.damageEnemy(target.id, dmg)
      if (state.gameMode === 'training') {
        state.registerTrainingHit(dmg)
      }
    }
  }, [])

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return
      const k = e.key.toLowerCase()
      const store = useGameStore.getState()

      if (k === 'c') {
        store.cycleCameraMode()
      } else if (k === 'p') {
        store.setPhoneOpen(!store.phoneOpen)
      } else if (k === 'f') {
        audioEngine.playRepulsor()
        fireWeapon('repulsor')
      } else if (k === 'q') {
        audioEngine.playRepulsor()
        fireWeapon('missiles')
      } else if (k === 'e') {
        audioEngine.playUnibeam()
        fireWeapon('unibeam')
      } else if (k === 'tab') {
        e.preventDefault()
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
  }, [fireWeapon])

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-slate-950">
      <GameCanvas3D projectiles={projectiles} setProjectiles={setProjectiles} />
      <MainHUD />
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
