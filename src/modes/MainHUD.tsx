import React from 'react'
import {
  Camera,
  Film,
  Globe,
  Home,
  Landmark,
  Mic,
  Moon,
  ShieldAlert,
  ShoppingBag,
  Smartphone,
  Sparkles,
  Sun,
  Users,
  Wrench,
  Zap,
} from 'lucide-react'
import { ALL_HEROES, CombatSubMode, GameMode, MARK_TIERS, useGameStore } from '../store/useGameStore'
import { ALL_ARMOR_VERSIONS } from '../data/ArmorVersions'
import { audioEngine } from '../engine/AudioEngine'

export const MainHUD: React.FC<{
  onSpecialAction?: (action: 'slam' | 'melee') => void
}> = ({ onSpecialAction }) => {
  const {
    gameMode,
    setGameMode,
    combatSubMode,
    setCombatSubMode,
    cameraMode,
    cycleCameraMode,
    activeHeroId,
    setActiveHero,
    heroScale,
    setHeroScale,
    isSuitedUp,
    triggerSuitUp,
    isNight,
    toggleDayNight,
    credits,
    familyHappiness,
    intelligence,
    level,
    phoneOpen,
    setPhoneOpen,
    setActiveModal,
    triggerSlowMoAttack,
    trainingDps,
    trainingTotalHits,
    combatScore,
    survivalWave,
    location,
    markTierIndex,
    caveKills,
    caveEscaped,
    ejectAndResetSuit,
    selectedArmorId,
    setSelectedArmorId,
    helmetOpen,
    toggleHelmetOpen,
  } = useGameStore()

  const hero = ALL_HEROES.find((h) => h.id === activeHeroId) || ALL_HEROES[0]
  const currentMark = MARK_TIERS[markTierIndex] || MARK_TIERS[0]
  const nextMark = MARK_TIERS[markTierIndex + 1]
  const isIronFamily = hero.id.includes('iron_man') || hero.id === 'war_machine'

  const modeLabels: { id: GameMode; label: string }[] = [
    { id: 'combat', label: '⚔️ Chiến Đấu (Đồng Đội vs Địch)' },
    { id: 'cave_escape', label: '🔥 Hang Động → Mark 85' },
    { id: 'peaceful', label: '🏙️ Hòa Bình' },
    { id: 'survival', label: '🛡️ Sinh Tồn' },
    { id: 'training', label: '🎯 Huấn Luyện' },
    { id: 'hero_lab', label: '🔧 Hero Lab' },
  ]

  return (
    <>
      {/* Top Bar */}
      <div className="fixed top-3 left-3 right-3 z-30 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
        {/* Left: Mode, Hero & All Armor Versions Selector */}
        <div className="pointer-events-auto flex flex-wrap items-center gap-1.5 bg-slate-950/80 border border-slate-700/80 rounded-2xl p-1.5 backdrop-blur-md shadow-xl">
          {modeLabels.map((m) => (
            <button
              key={m.id}
              onClick={() => setGameMode(m.id)}
              className={`px-2.5 py-1 rounded-xl text-xs font-semibold transition ${
                gameMode === m.id ? 'bg-sky-600 text-white shadow' : 'text-slate-300 hover:bg-slate-800'
              }`}
            >
              {m.label}
            </button>
          ))}

          <select
            value={activeHeroId}
            onChange={(e) => setActiveHero(e.target.value)}
            className="ml-1 bg-slate-900 border border-slate-700 rounded-xl px-2.5 py-1 text-xs text-amber-300 font-semibold focus:outline-none"
          >
            {ALL_HEROES.map((h) => (
              <option key={h.id} value={h.id}>
                {h.name}
              </option>
            ))}
          </select>

          {isIronFamily && (
            <select
              value={selectedArmorId}
              onChange={(e) => setSelectedArmorId(e.target.value)}
              className="bg-slate-900 border border-sky-500/60 rounded-xl px-2.5 py-1 text-xs text-sky-300 font-semibold focus:outline-none"
              title="Chọn tất cả các phiên bản giáp Iron Man (kèm thoại J.A.R.V.I.S.)"
            >
              {ALL_ARMOR_VERSIONS.map((a) => (
                <option key={a.id} value={a.id}>
                  🛡️ {a.name}
                </option>
              ))}
            </select>
          )}

          <button
            onClick={() => triggerSuitUp()}
            className="px-2.5 py-1 rounded-xl bg-amber-500/20 hover:bg-amber-500/35 border border-amber-400/60 text-amber-200 text-xs font-semibold flex items-center gap-1"
            title="Mặc / Tháo giáp kèm hội thoại J.A.R.V.I.S."
          >
            <Sparkles className="w-3.5 h-3.5" /> {isSuitedUp ? 'Tháo Giáp' : 'Mặc Giáp (JARVIS)'}
          </button>

          {hero.hasArmor && isSuitedUp && (
            <button
              onClick={toggleHelmetOpen}
              className="px-2.5 py-1 rounded-xl bg-sky-500/20 hover:bg-sky-500/35 border border-sky-400/60 text-sky-200 text-xs font-semibold"
              title="Mở / Đóng mặt nạ để xem khuôn mặt thật"
            >
              {helmetOpen ? 'Đóng Mặt Nạ [H]' : 'Mở Mặt Nạ [H]'}
            </button>
          )}

          {hero.canResize && (
            <button
              onClick={() => setHeroScale(heroScale === 1 ? 3.2 : heroScale > 1 ? 0.35 : 1)}
              className="px-2.5 py-1 rounded-xl bg-rose-500/20 border border-rose-400/50 text-rose-200 text-xs font-semibold"
            >
              Pym Scale: {heroScale}x
            </button>
          )}
        </div>

        {/* Right: Stats, Camera (C), Day/Night */}
        <div className="pointer-events-auto flex flex-wrap items-center gap-2 bg-slate-950/80 border border-slate-700/80 rounded-2xl px-3 py-1.5 backdrop-blur-md shadow-xl text-xs">
          <span className="font-mono text-amber-300 font-bold">{credits.toLocaleString()} CR</span>
          <span className="text-slate-500">|</span>
          <span className="text-rose-300">♥ {familyHappiness}%</span>
          <span className="text-sky-300">🧠 {intelligence}</span>
          <span className="text-emerald-300">Lv.{level}</span>

          <button
            onClick={cycleCameraMode}
            className="ml-1 px-2.5 py-1 rounded-xl bg-sky-500/20 hover:bg-sky-500/35 border border-sky-400/60 text-sky-200 font-semibold flex items-center gap-1"
          >
            <Camera className="w-3.5 h-3.5" />
            [C] {cameraMode === 'eyeView' ? 'Theo Mắt (HUD)' : cameraMode === 'thirdPerson' ? 'Góc Thứ 3' : 'Orbit 360°'}
          </button>

          <button
            onClick={toggleDayNight}
            className="p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-300"
            title="Đổi Ngày / Đêm"
          >
            {isNight ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Sub-HUD for Cave Escape / Combat / Survival / Training */}
      {(gameMode === 'cave_escape' || gameMode === 'combat' || gameMode === 'survival' || gameMode === 'training') && (
        <div className="fixed top-16 left-3 z-30 flex flex-wrap items-center gap-2 bg-slate-950/85 border border-slate-700 rounded-xl px-3 py-1.5 text-xs backdrop-blur">
          {gameMode === 'cave_escape' && (
            <>
              <span className="text-amber-300 font-bold">{currentMark.name}</span>
              <span className="text-slate-400">|</span>
              <span className="text-sky-300 font-mono">
                Kills: {caveKills} {nextMark ? `/ ${currentMark.killsRequired} → ${nextMark.mark}` : '(MAX TIER)'}
              </span>
              <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${caveEscaped ? 'bg-emerald-500/20 text-emerald-300' : 'bg-amber-500/20 text-amber-300'}`}>
                {caveEscaped ? '✓ ĐÃ THOÁT HANG ĐỘNG' : 'TRONG HANG ĐỘNG (Diệt lính để thoát)'}
              </span>
              <button
                onClick={ejectAndResetSuit}
                className="px-2 py-0.5 rounded bg-rose-600/30 hover:bg-rose-600/50 border border-rose-400/60 text-rose-200 text-[11px]"
              >
                Phá Giáp & Reset Mark 1
              </button>
            </>
          )}
          {gameMode === 'combat' && (
            <>
              {(['1v1', '1v3', '1vMany', 'ManyvMany'] as CombatSubMode[]).map((sub) => (
                <button
                  key={sub}
                  onClick={() => setCombatSubMode(sub)}
                  className={`px-2 py-0.5 rounded font-mono ${
                    combatSubMode === sub ? 'bg-rose-600 text-white' : 'bg-slate-800 text-slate-300'
                  }`}
                >
                  {sub}
                </button>
              ))}
            </>
          )}
          {gameMode === 'survival' && <span className="text-rose-400 font-bold">Wave {survivalWave} • Điểm: {combatScore}</span>}
          {gameMode === 'training' && (
            <span className="text-emerald-400 font-mono">
              DPS: {trainingDps} | Tổng đòn trúng: {trainingTotalHits}
            </span>
          )}
          {(gameMode === 'combat' || gameMode === 'survival' || gameMode === 'cave_escape') && (
            <>
              <button
                onClick={triggerSlowMoAttack}
                className="px-2.5 py-0.5 rounded bg-amber-500/25 hover:bg-amber-500/40 border border-amber-400 text-amber-200 font-semibold flex items-center gap-1"
              >
                <Zap className="w-3 h-3" /> Slow-Mo (0.25x)
              </button>
              <button
                onClick={() => onSpecialAction?.('slam')}
                className="px-2.5 py-0.5 rounded bg-sky-500/25 hover:bg-sky-500/40 border border-sky-400 text-sky-200 font-semibold"
              >
                [R] Ground Slam
              </button>
              <button
                onClick={() => onSpecialAction?.('melee')}
                className="px-2.5 py-0.5 rounded bg-rose-500/25 hover:bg-rose-500/40 border border-rose-400 text-rose-200 font-semibold"
              >
                [G] Kiếm Nano Cận Chiến
              </button>
            </>
          )}
        </div>
      )}

      {/* Location Badge */}
      <div className="fixed bottom-20 left-3 z-20 bg-slate-950/75 border border-slate-800 rounded-xl px-3 py-1.5 text-[11px] text-slate-300 backdrop-blur pointer-events-none">
        📍 Khu vực: <span className="text-sky-300 font-bold uppercase">{location}</span> • WASD di chuyển • Space nhảy/bay • C đổi góc nhìn • P mở điện thoại
      </div>

      {/* Bottom Action Dock */}
      <div className="fixed bottom-3 left-1/2 -translate-x-1/2 z-30 flex flex-wrap items-center justify-center gap-1.5 bg-slate-950/85 border border-slate-700/80 rounded-2xl p-1.5 backdrop-blur-md shadow-2xl max-w-[96vw]">
        <button
          onClick={() => setPhoneOpen(!phoneOpen)}
          className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 ${
            phoneOpen ? 'bg-sky-600 text-white' : 'bg-slate-800 hover:bg-slate-700 text-sky-300'
          }`}
        >
          <Smartphone className="w-3.5 h-3.5" /> [P] Điện Thoại
        </button>
        <button
          onClick={() => setActiveModal('duties')}
          className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-rose-300 flex items-center gap-1.5"
        >
          <ShieldAlert className="w-3.5 h-3.5" /> Nhiệm Vụ
        </button>
        <button
          onClick={() => setActiveModal('family_home')}
          className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-emerald-300 flex items-center gap-1.5"
        >
          <Home className="w-3.5 h-3.5" /> Nhà & Gia Đình
        </button>
        <button
          onClick={() => setActiveModal('shop')}
          className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-amber-300 flex items-center gap-1.5"
        >
          <ShoppingBag className="w-3.5 h-3.5" /> Siêu Thị / Xe
        </button>
        <button
          onClick={() => setActiveModal('social')}
          className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-sky-300 flex items-center gap-1.5"
        >
          <Users className="w-3.5 h-3.5" /> Bạn & Loa <Mic className="w-3 h-3" />
        </button>
        <button
          onClick={() => setActiveModal('world_map')}
          className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-indigo-300 flex items-center gap-1.5"
        >
          <Globe className="w-3.5 h-3.5" /> Bản Đồ
        </button>
        <button
          onClick={() => setActiveModal('workshop')}
          className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-purple-300 flex items-center gap-1.5"
        >
          <Wrench className="w-3.5 h-3.5" /> Xưởng Chế Tạo
        </button>
        <button
          onClick={() => setActiveModal('museum')}
          className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-amber-200 flex items-center gap-1.5"
        >
          <Landmark className="w-3.5 h-3.5" /> Bảo Tàng
        </button>
        <button
          onClick={() => setActiveModal('movies')}
          className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-rose-200 flex items-center gap-1.5"
        >
          <Film className="w-3.5 h-3.5" /> Phim MCU
        </button>
        <label className="px-3 py-1.5 rounded-xl bg-orange-600/25 hover:bg-orange-600/45 border border-orange-400/50 text-xs font-semibold text-orange-200 cursor-pointer">
          🎨 Blender Nhân Vật (.glb)
          <input
            type="file"
            accept=".glb,.gltf"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0]
              if (file) useGameStore.getState().setCustomPlayerGlbUrl(URL.createObjectURL(file))
            }}
          />
        </label>
        <label className="px-3 py-1.5 rounded-xl bg-orange-600/25 hover:bg-orange-600/45 border border-orange-400/50 text-xs font-semibold text-orange-200 cursor-pointer">
          🏙️ Blender Hình Nền (.glb)
          <input
            type="file"
            accept=".glb,.gltf"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0]
              if (file) useGameStore.getState().setCustomBgGlbUrl(URL.createObjectURL(file))
            }}
          />
        </label>
      </div>
    </>
  )
}
