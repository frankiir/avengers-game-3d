import React, { useState } from 'react'
import { Film, Globe, PlusCircle, Rocket, X } from 'lucide-react'
import { useGameStore, WorldLocation } from '../store/useGameStore'

const WORLD_NODES: { id: WorldLocation; name: string; tier: string; desc: string }[] = [
  { id: 'stark_tower_hq', name: 'Bên Trong Tòa Nhà Stark Tower / HQ', tier: 'Blender Nội thất', desc: 'Đại sảnh đá cẩm thạch, Hall of Armor 7 buồng giáp & Bàn Hologram' },
  { id: 'hometown', name: 'Quê Hương: Việt Nam – Hà Nội', tier: 'Thành phố / Đất nước', desc: 'Nhà riêng, Công ty, Bảo tàng, Khu vui chơi & Hồ Hoàn Kiếm' },
  { id: 'malibu', name: 'Mỹ — Biệt Thự Malibu', tier: 'Đất nước', desc: 'Gara xe, Hall of Armor, Bãi đáp Quinjet' },
  { id: 'queens', name: 'Mỹ — Queens & Sanctum Sanctorum', tier: 'Thành phố', desc: 'Căn hộ Queens & Thánh đường Phép thuật' },
  { id: 'school', name: 'Trường Midtown High / ESU', tier: 'Địa điểm Nhiệm vụ', desc: 'Lớp học, Phòng Lab Vật lý/Hóa học, Nâng cấp Máy bắn tơ' },
  { id: 'military_base', name: 'Căn Cứ Quân Đội / S.H.I.E.L.D.', tier: 'Địa điểm Nhiệm vụ', desc: 'Huấn luyện tân binh, Tuần tra mô tô, Giải cứu con tin' },
  { id: 'compound', name: 'Avengers Compound (New York)', tier: 'Căn cứ', desc: 'Phòng Lab Gamma, Phòng Huấn luyện & Đấu trường' },
  { id: 'wakanda', name: 'Wakanda (Châu Phi)', tier: 'Đất nước', desc: 'Công nghệ Vibranium & Bảo vệ vương quốc' },
  { id: 'asgard', name: 'Asgard & Cầu Vồng Bifrost', tier: 'Vũ trụ / Jump Point', desc: 'Cung điện Hoàng gia Asgard & New Asgard (Na Uy)' },
  { id: 'titan', name: 'Hành Tinh Titan', tier: 'Vũ trụ / Jump Point', desc: 'Không gian vũ trụ, Tuần tra Benatar & Chiến đấu Thanos' },
  { id: 'deep_space', name: 'Vũ Trụ Sâu & Cổng Jump Gate', tier: 'Không gian Vũ Trụ', desc: 'Vành đai thiên thạch Blender 3D, hành tinh có vành đai & tinh vân' },
  { id: 'knowhere', name: 'Trạm Vũ Trụ Knowhere', tier: 'Không gian Vũ Trụ', desc: 'Căn cứ Guardians giữa dải ngân hà' },
  { id: 'vormir', name: 'Hành Tinh Vormir (Soul Realm)', tier: 'Không gian Vũ Trụ', desc: 'Thế giới vũ trụ huyền bí dưới bầu trời tinh vân tím' },
  { id: 'quantum_realm', name: 'Quantum Realm (Lượng Tử Giới)', tier: 'Đa Vũ Trụ', desc: 'Du hành thời gian & Nghiên cứu hạt Pym' },
]

export const WorldMapModal: React.FC = () => {
  const { activeModal, setActiveModal, location, setLocation, movies, hotPlugMovies } = useGameStore()
  const [newTitle, setNewTitle] = useState('')
  const [newYear, setNewYear] = useState('2028')

  if (activeModal !== 'world_map' && activeModal !== 'movies') return null

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-3xl bg-slate-900 border border-slate-700 rounded-2xl p-5 space-y-4 max-h-[88vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            {activeModal === 'world_map' ? <Globe className="w-5 h-5 text-sky-400" /> : <Film className="w-5 h-5 text-amber-400" />}
            <h2 className="text-lg font-bold text-white">
              {activeModal === 'world_map'
                ? 'Bản Đồ Đa Cấp Độ (Thành phố → Đất nước → Thế giới → Jump Point / Bifrost)'
                : 'Phim MCU & Nạp Nóng Phim Mới (movies_manifest.json)'}
            </h2>
          </div>
          <button onClick={() => setActiveModal('none')} className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700">
            <X className="w-4 h-4" />
          </button>
        </div>

        {activeModal === 'world_map' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {WORLD_NODES.map((node) => (
              <button
                key={node.id}
                onClick={() => {
                  setLocation(node.id)
                  setActiveModal('none')
                }}
                className={`text-left p-3 rounded-xl border transition ${
                  location === node.id
                    ? 'bg-sky-600/25 border-sky-400 text-white'
                    : 'bg-slate-950/80 border-slate-800 hover:border-slate-600 text-slate-200'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold">{node.name}</span>
                  <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-sky-300">{node.tier}</span>
                </div>
                <div className="text-[11px] text-slate-400 mt-1">{node.desc}</div>
              </button>
            ))}
          </div>
        ) : (
          <div className="space-y-3">
            {/* Hot-Plug Movie Form */}
            <form
              onSubmit={(e) => {
                e.preventDefault()
                if (!newTitle.trim()) return
                hotPlugMovies([
                  {
                    id: `hotplug_${Date.now()}`,
                    title: newTitle.trim(),
                    year: newYear,
                    category: 'Hot-Plug Custom',
                    featuredLocation: 'quantum_realm',
                    unlocks: ['iron_man_mk85'],
                    description: 'Phim mới được nạp nóng trực tiếp qua Hot-Plug Movie Update.',
                  },
                ])
                setNewTitle('')
              }}
              className="flex flex-wrap gap-2 bg-slate-950/70 p-3 rounded-xl border border-amber-500/30"
            >
              <input
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="Tên phim mới cần nạp nóng (vd: Avengers: Eternity)..."
                className="flex-1 min-w-[200px] bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white"
              />
              <input
                value={newYear}
                onChange={(e) => setNewYear(e.target.value)}
                placeholder="Ngày/Năm"
                className="w-28 bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white"
              />
              <button type="submit" className="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-xs font-semibold flex items-center gap-1">
                <PlusCircle className="w-3.5 h-3.5" /> Nạp Nóng Phim
              </button>
            </form>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {movies.map((m) => (
                <div key={m.id} className="rounded-xl bg-slate-950/80 border border-slate-800 p-3 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-amber-300">{m.title}</span>
                    <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-sky-300">{m.year}</span>
                  </div>
                  <p className="text-[11px] text-slate-400">{m.description}</p>
                  <button
                    onClick={() => {
                      setLocation(m.featuredLocation as WorldLocation)
                      setActiveModal('none')
                    }}
                    className="text-[11px] text-sky-400 hover:text-sky-300 flex items-center gap-1 pt-1"
                  >
                    <Rocket className="w-3 h-3" /> Tới bối cảnh: {m.featuredLocation.toUpperCase()}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
