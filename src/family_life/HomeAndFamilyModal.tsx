import React from 'react'
import { BedDouble, ChefHat, Gift, Heart, Home, Utensils, X } from 'lucide-react'
import { useGameStore } from '../store/useGameStore'

export const HomeAndFamilyModal: React.FC = () => {
  const {
    activeModal,
    setActiveModal,
    family,
    updateFamilyMember,
    familyHappiness,
    stamina,
    hunger,
    sleepiness,
    cookMeal,
    eatMeal,
    sleepRest,
    giveGiftToFamily,
    ownedFurniture,
    placedFurniture,
    togglePlaceFurniture,
    location,
    setLocation,
  } = useGameStore()

  if (activeModal !== 'family_home') return null

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-3xl bg-slate-900 border border-slate-700 rounded-2xl p-5 space-y-4 max-h-[88vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <Home className="w-5 h-5 text-rose-400" />
            <div>
              <h2 className="text-lg font-bold text-white">Nhà Riêng & Gia Đình (Ăn – Ngủ – Nấu)</h2>
              <p className="text-xs text-slate-400">
                Hạnh phúc Gia đình: <span className="text-rose-400 font-bold">{familyHappiness}%</span> • Thể lực:{' '}
                {stamina}% • Đói: {hunger}% • Buồn ngủ: {sleepiness}%
              </p>
            </div>
          </div>
          <button onClick={() => setActiveModal('none')} className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Select Residence */}
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'hometown', label: 'Nhà Quê Hương (Hà Nội)' },
            { id: 'malibu', label: 'Biệt Thự Malibu (Gara & Hall of Armor)' },
            { id: 'queens', label: 'Căn Hộ Queens' },
            { id: 'compound', label: 'Avengers Compound' },
          ].map((h) => (
            <button
              key={h.id}
              onClick={() => setLocation(h.id as typeof location)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                location === h.id ? 'bg-rose-600 border-rose-400 text-white' : 'bg-slate-800 border-slate-700 text-slate-300'
              }`}
            >
              {h.label}
            </button>
          ))}
        </div>

        {/* 3 Daily Living Modes: Cook, Eat, Sleep (NO Bathroom/Shower) */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="rounded-xl bg-slate-950/70 border border-amber-500/30 p-3 space-y-2">
            <div className="flex items-center gap-1.5 text-amber-400 font-bold text-xs">
              <ChefHat className="w-4 h-4" /> NẤU ĂN (Bếp Gia Đình)
            </div>
            <button
              onClick={() => cookMeal('Phở Bò Đặc Biệt')}
              className="w-full py-1.5 rounded-lg bg-amber-600/80 hover:bg-amber-500 text-xs font-semibold"
            >
              Nấu Phở Bò (+Hạnh phúc)
            </button>
            <button
              onClick={() => cookMeal('Cơm Gia Đình Việt')}
              className="w-full py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs"
            >
              Nấu Cơm Tối (+3% Hạnh phúc)
            </button>
          </div>

          <div className="rounded-xl bg-slate-950/70 border border-emerald-500/30 p-3 space-y-2">
            <div className="flex items-center gap-1.5 text-emerald-400 font-bold text-xs">
              <Utensils className="w-4 h-4" /> ĂN UỐNG CÙNG GIA ĐÌNH
            </div>
            <button
              onClick={() => eatMeal(true)}
              className="w-full py-1.5 rounded-lg bg-emerald-600/80 hover:bg-emerald-500 text-xs font-semibold"
            >
              Ăn Cơm Chung (+8% Hạnh phúc, +25 Thể lực)
            </button>
            <button
              onClick={() => eatMeal(false)}
              className="w-full py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs"
            >
              Ăn Nhanh (Hồi 100% Đói)
            </button>
          </div>

          <div className="rounded-xl bg-slate-950/70 border border-sky-500/30 p-3 space-y-2">
            <div className="flex items-center gap-1.5 text-sky-400 font-bold text-xs">
              <BedDouble className="w-4 h-4" /> NGỦ NGHỈ (Tua Ngày/Đêm)
            </div>
            <button
              onClick={sleepRest}
              className="w-full py-1.5 rounded-lg bg-sky-600/80 hover:bg-sky-500 text-xs font-semibold"
            >
              Ngủ Phòng Master (Hồi 100% HP & Thể lực)
            </button>
          </div>
        </div>

        {/* Family Members Customization */}
        <div className="space-y-2">
          <div className="text-xs font-bold text-rose-300 flex items-center gap-1.5">
            <Heart className="w-4 h-4" /> Tùy Chỉnh Vợ / Người Yêu & Các Con
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {family.map((m) => (
              <div key={m.id} className="rounded-xl bg-slate-950/80 border border-slate-800 p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] uppercase font-mono text-sky-400">
                    {m.relation === 'partner' ? 'Vợ / Người yêu' : 'Con'}
                  </span>
                  <button
                    onClick={() => giveGiftToFamily(m.id)}
                    className="px-2 py-0.5 rounded bg-rose-600/30 hover:bg-rose-600/50 border border-rose-400/50 text-[10px] text-rose-200 flex items-center gap-1"
                  >
                    <Gift className="w-3 h-3" /> Tặng Quà
                  </button>
                </div>
                <input
                  value={m.name}
                  onChange={(e) => updateFamilyMember(m.id, { name: e.target.value })}
                  className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1 text-xs text-white"
                />
                <div className="flex items-center gap-3 text-[11px] text-slate-300">
                  <label className="flex items-center gap-1">
                    Trang phục:
                    <input
                      type="color"
                      value={m.outfitColor}
                      onChange={(e) => updateFamilyMember(m.id, { outfitColor: e.target.value })}
                      className="w-6 h-5 rounded bg-transparent cursor-pointer"
                    />
                  </label>
                  <label className="flex items-center gap-1">
                    Tóc:
                    <input
                      type="color"
                      value={m.hairColor}
                      onChange={(e) => updateFamilyMember(m.id, { hairColor: e.target.value })}
                      className="w-6 h-5 rounded bg-transparent cursor-pointer"
                    />
                  </label>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Home Furniture Arrangement */}
        <div className="space-y-2">
          <div className="text-xs font-bold text-slate-300">Bài Trí Nội Thất Đã Mua</div>
          <div className="flex flex-wrap gap-2">
            {ownedFurniture.map((f) => {
              const placed = placedFurniture.includes(f)
              return (
                <button
                  key={f}
                  onClick={() => togglePlaceFurniture(f)}
                  className={`px-2.5 py-1 rounded-lg text-xs border ${
                    placed ? 'bg-emerald-600/30 border-emerald-400 text-emerald-200' : 'bg-slate-800 border-slate-700 text-slate-400'
                  }`}
                >
                  {f} {placed ? '✓ Đang đặt' : '+ Đặt vào nhà'}
                </button>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
