import React, { useState } from 'react'
import { Camera, Car, CreditCard, MapPin, MessageCircle, Music, Newspaper, Phone, Send, X } from 'lucide-react'
import { useGameStore, VehicleType } from '../store/useGameStore'
import { audioEngine } from '../engine/AudioEngine'

export const SmartphoneUI: React.FC = () => {
  const {
    phoneOpen,
    setPhoneOpen,
    activePhoneApp,
    setActivePhoneApp,
    credits,
    companyRevenue,
    collectCompanyRevenue,
    photos,
    takePhoto,
    chatHistory,
    sendChatMessage,
    summonRide,
    ownedVehicles,
    musicTrack,
    setMusicTrack,
    location,
    setActiveModal,
  } = useGameStore()

  const [msgInput, setMsgInput] = useState('')
  const [touchStartX, setTouchStartX] = useState<number | null>(null)

  if (!phoneOpen) return null

  const apps: ('home' | 'starkgram' | 'comms' | 'starkpay' | 'summon' | 'mapcam' | 'music')[] = [
    'home',
    'starkgram',
    'comms',
    'starkpay',
    'summon',
    'mapcam',
    'music',
  ]

  const handleSwipe = (endX: number) => {
    if (touchStartX === null) return
    const diff = endX - touchStartX
    if (Math.abs(diff) > 45) {
      const idx = apps.indexOf(activePhoneApp)
      const next = diff < 0 ? (idx + 1) % apps.length : (idx - 1 + apps.length) % apps.length
      setActivePhoneApp(apps[next])
    }
    setTouchStartX(null)
  }

  return (
    <div
      className="fixed right-5 bottom-20 z-40 w-[320px] h-[560px] rounded-[36px] bg-slate-950 border-[5px] border-slate-700 shadow-[0_20px_70px_rgba(0,0,0,0.85)] flex flex-col overflow-hidden"
      onMouseDown={(e) => setTouchStartX(e.clientX)}
      onMouseUp={(e) => handleSwipe(e.clientX)}
      onTouchStart={(e) => setTouchStartX(e.touches[0].clientX)}
      onTouchEnd={(e) => handleSwipe(e.changedTouches[0].clientX)}
    >
      {/* Status Bar & Notch */}
      <div className="h-8 bg-slate-900/90 px-5 flex items-center justify-between text-[10px] font-mono text-slate-300 border-b border-slate-800">
        <span>STARK-5G</span>
        <div className="w-16 h-3.5 bg-black rounded-full" />
        <button onClick={() => setPhoneOpen(false)} className="text-slate-400 hover:text-white">
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* App Content */}
      <div className="flex-1 overflow-y-auto p-3.5 bg-gradient-to-b from-slate-900 via-slate-950 to-slate-900">
        {activePhoneApp === 'home' && (
          <div className="space-y-4">
            <div className="rounded-2xl bg-gradient-to-br from-sky-600/30 to-indigo-900/40 border border-sky-400/30 p-3">
              <div className="text-[10px] text-sky-300 font-mono">STARK OS • VUỐT ĐỂ LƯỚT</div>
              <div className="text-lg font-bold text-white mt-0.5">{credits.toLocaleString()} CR</div>
              <div className="text-[11px] text-slate-300">Vị trí: {location.toUpperCase()}</div>
            </div>

            <div className="grid grid-cols-3 gap-3 pt-2">
              {[
                { id: 'starkgram', label: 'StarkGram', icon: Newspaper, color: 'bg-rose-500' },
                { id: 'comms', label: 'Comms', icon: MessageCircle, color: 'bg-emerald-500' },
                { id: 'starkpay', label: 'StarkPay', icon: CreditCard, color: 'bg-sky-500' },
                { id: 'summon', label: 'Gọi Xe', icon: Car, color: 'bg-amber-500' },
                { id: 'mapcam', label: 'Map & Cam', icon: Camera, color: 'bg-indigo-500' },
                { id: 'music', label: 'Nhạc Nền', icon: Music, color: 'bg-purple-500' },
              ].map((app) => (
                <button
                  key={app.id}
                  onClick={() => setActivePhoneApp(app.id as typeof activePhoneApp)}
                  className="flex flex-col items-center gap-1.5 group"
                >
                  <div className={`w-12 h-12 rounded-2xl ${app.color} flex items-center justify-center text-white shadow-lg group-hover:scale-105 transition`}>
                    <app.icon className="w-6 h-6" />
                  </div>
                  <span className="text-[10px] text-slate-300">{app.label}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {activePhoneApp === 'starkgram' && (
          <div className="space-y-3">
            <div className="text-xs font-bold text-rose-400 flex items-center gap-1.5">
              <Newspaper className="w-4 h-4" /> STARKGRAM & DAILY BUGLE
            </div>
            {photos.map((p) => (
              <div key={p.id} className="rounded-xl bg-slate-900 border border-slate-800 p-2.5 space-y-1.5">
                <div className="h-24 rounded-lg bg-gradient-to-tr from-slate-800 to-sky-900/40 flex items-center justify-center text-xs text-sky-300 font-mono border border-slate-700/60">
                  📸 {p.location.toUpperCase()} • {p.timestamp}
                </div>
                <div className="text-xs text-slate-200">{p.caption}</div>
              </div>
            ))}
          </div>
        )}

        {activePhoneApp === 'comms' && (
          <div className="flex flex-col h-full">
            <div className="text-xs font-bold text-emerald-400 mb-2 flex items-center justify-between">
              <span>COMMS / GIA ĐÌNH & JARVIS</span>
              <button
                onClick={() => audioEngine.speakComms('J.A.R.V.I.S. đang kết nối loa thoại với gia đình và đồng đội.')}
                className="px-2 py-0.5 rounded bg-emerald-500/20 border border-emerald-400/50 text-[10px] flex items-center gap-1"
              >
                <Phone className="w-3 h-3" /> Gọi Loa
              </button>
            </div>
            <div className="flex-1 space-y-2 overflow-y-auto pr-1">
              {chatHistory.map((m) => (
                <div key={m.id} className="rounded-xl bg-slate-900 border border-slate-800 p-2 text-[11px]">
                  <div className="flex justify-between text-sky-400 font-semibold text-[10px]">
                    <span>{m.sender}</span>
                    <span className="text-slate-500">{m.timestamp}</span>
                  </div>
                  <div className="text-slate-200 mt-0.5">{m.text}</div>
                </div>
              ))}
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault()
                if (!msgInput.trim()) return
                sendChatMessage('Bạn', msgInput.trim())
                setMsgInput('')
              }}
              className="mt-2 flex gap-1.5"
            >
              <input
                value={msgInput}
                onChange={(e) => setMsgInput(e.target.value)}
                placeholder="Nhắn tin cho Vợ/Con/JARVIS..."
                className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-sky-400"
              />
              <button type="submit" className="px-2.5 rounded-lg bg-sky-600 text-white">
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>
        )}

        {activePhoneApp === 'starkpay' && (
          <div className="space-y-3">
            <div className="text-xs font-bold text-sky-400">STARKPAY & DOANH THU</div>
            <div className="rounded-xl bg-slate-900 border border-sky-500/30 p-3 space-y-2">
              <div className="text-[11px] text-slate-400">Số dư Ví Credits</div>
              <div className="text-xl font-bold text-amber-300">{credits.toLocaleString()} CR</div>
              <div className="text-[11px] text-emerald-400">Doanh thu Công ty chờ nhận: +{companyRevenue} CR</div>
              <button
                onClick={collectCompanyRevenue}
                className="w-full py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold"
              >
                Thu Doanh Thu Công Ty
              </button>
            </div>
            <button
              onClick={() => {
                setPhoneOpen(false)
                setActiveModal('shop')
              }}
              className="w-full py-2 rounded-xl bg-sky-600/80 hover:bg-sky-500 text-white text-xs font-semibold"
            >
              Mở Siêu Thị & Showroom Online
            </button>
          </div>
        )}

        {activePhoneApp === 'summon' && (
          <div className="space-y-2.5">
            <div className="text-xs font-bold text-amber-400">SUMMON RIDE — GỌI XE / PHI THUYỀN</div>
            {ownedVehicles.map((v) => (
              <button
                key={v}
                onClick={() => summonRide(v)}
                className="w-full flex items-center justify-between p-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs text-slate-200"
              >
                <span className="font-semibold uppercase">{v}</span>
                <span className="text-amber-400 text-[11px]">Triệu hồi ngay →</span>
              </button>
            ))}
            <button
              onClick={() => summonRide('none' as VehicleType)}
              className="w-full py-1.5 rounded-lg bg-slate-800 text-slate-300 text-xs"
            >
              Xuống xe / Đi bộ
            </button>
          </div>
        )}

        {activePhoneApp === 'mapcam' && (
          <div className="space-y-3">
            <div className="text-xs font-bold text-indigo-400 flex items-center gap-1.5">
              <MapPin className="w-4 h-4" /> GPS & CAMERA 3D
            </div>
            <button
              onClick={() => {
                takePhoto(`Ảnh kỷ niệm tại ${location.toUpperCase()}`)
                setActivePhoneApp('starkgram')
              }}
              className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center justify-center gap-2"
            >
              <Camera className="w-4 h-4" /> Chụp Ảnh 3D Lưu Album
            </button>
            <button
              onClick={() => {
                setPhoneOpen(false)
                setActiveModal('world_map')
              }}
              className="w-full py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs"
            >
              Mở Bản Đồ Thế Giới & Vũ Trụ
            </button>
          </div>
        )}

        {activePhoneApp === 'music' && (
          <div className="space-y-2.5">
            <div className="text-xs font-bold text-purple-400">MUSIC APP — NHẠC NỀN</div>
            {[
              { id: 0, name: 'Tắt nhạc nền' },
              { id: 1, name: 'Stark Ambient Synth (110 Hz)' },
              { id: 2, name: 'Hometown Peaceful Lo-Fi' },
              { id: 3, name: 'Asgardian Heroic Theme' },
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => {
                  setMusicTrack(t.id)
                  audioEngine.playMusicTrack(t.id)
                }}
                className={`w-full text-left p-2.5 rounded-xl border text-xs ${
                  musicTrack === t.id
                    ? 'bg-purple-600/30 border-purple-400 text-white'
                    : 'bg-slate-900 border-slate-800 text-slate-300'
                }`}
              >
                {t.name}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Bottom Home Indicator */}
      <div className="h-9 bg-slate-950 border-t border-slate-800 flex items-center justify-center">
        <button
          onClick={() => setActivePhoneApp('home')}
          className="w-24 h-1.5 rounded-full bg-slate-600 hover:bg-sky-400 transition"
          title="Về màn hình chính"
        />
      </div>
    </div>
  )
}
