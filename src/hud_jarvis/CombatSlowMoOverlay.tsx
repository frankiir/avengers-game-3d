import React, { useEffect } from 'react'
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Zap } from 'lucide-react'
import { useGameStore } from '../store/useGameStore'
import { audioEngine } from '../engine/AudioEngine'

export const CombatSlowMoOverlay: React.FC = () => {
  const { slowMo, resolveSlowMoCounter, gameMode } = useGameStore()

  useEffect(() => {
    if (!slowMo.active) return
    const timer = setInterval(() => {
      if (Date.now() > slowMo.expiresAt) {
        resolveSlowMoCounter('timeout')
      }
    }, 100)
    return () => clearInterval(timer)
  }, [slowMo.active, slowMo.expiresAt, resolveSlowMoCounter])

  useEffect(() => {
    if (!slowMo.active) return
    const onKeyDown = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase()
      if (k === 'arrowup' || k === 'w') {
        audioEngine.playCounterHit()
        resolveSlowMoCounter('up')
      } else if (k === 'arrowdown' || k === 's') {
        audioEngine.playCounterHit()
        resolveSlowMoCounter('down')
      } else if (k === 'arrowleft' || k === 'a') {
        audioEngine.playCounterHit()
        resolveSlowMoCounter('left')
      } else if (k === 'arrowright' || k === 'd') {
        audioEngine.playCounterHit()
        resolveSlowMoCounter('right')
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [slowMo.active, resolveSlowMoCounter])

  if (!slowMo.active || (gameMode !== 'combat' && gameMode !== 'survival' && gameMode !== 'cave_escape')) return null

  const Icon =
    slowMo.direction === 'up'
      ? ArrowUp
      : slowMo.direction === 'down'
      ? ArrowDown
      : slowMo.direction === 'left'
      ? ArrowLeft
      : ArrowRight

  const keyHint =
    slowMo.direction === 'up'
      ? 'W / ↑'
      : slowMo.direction === 'down'
      ? 'S / ↓'
      : slowMo.direction === 'left'
      ? 'A / ←'
      : 'D / →'

  return (
    <div className="fixed inset-0 z-30 pointer-events-none flex items-center justify-center bg-sky-950/25 backdrop-blur-[1px]">
      <div className="pointer-events-auto flex flex-col items-center gap-3 bg-slate-950/85 border-2 border-amber-400 rounded-2xl px-6 py-4 shadow-[0_0_50px_rgba(251,191,36,0.45)] animate-pulse">
        <div className="flex items-center gap-2 text-amber-300 font-mono text-xs font-bold tracking-widest">
          <Zap className="w-4 h-4" />
          J.A.R.V.I.S. SLOW-MOTION 0.25x — PHẢN CÔNG!
        </div>
        <div className="text-xs text-slate-300">
          Đòn tấn công từ <span className="text-rose-400 font-semibold">{slowMo.attackerName}</span>
        </div>
        <button
          onClick={() => {
            audioEngine.playCounterHit()
            resolveSlowMoCounter(slowMo.direction)
          }}
          className="w-20 h-20 rounded-full bg-amber-500/20 hover:bg-amber-500/40 border-2 border-amber-400 flex items-center justify-center text-amber-300 transition-transform hover:scale-110"
        >
          <Icon className="w-10 h-10" />
        </button>
        <div className="text-xs font-mono text-sky-300">
          Bấm phím <span className="px-2 py-0.5 rounded bg-sky-500/20 border border-sky-400 font-bold">{keyHint}</span> hoặc click mũi tên để Đấm Phản Công!
        </div>
      </div>
    </div>
  )
}
