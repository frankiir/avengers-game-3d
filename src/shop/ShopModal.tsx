import React from 'react'
import { ShoppingBag, X } from 'lucide-react'
import { useGameStore, VehicleType } from '../store/useGameStore'

const SHOP_ITEMS = [
  { id: 'Phở Bò Ingredients', label: 'Nguyên liệu Phở Bò (Siêu thị Quê hương)', price: 250, cat: 'ingredient' as const },
  { id: 'Hoa Hồng & Quà Gia Đình', label: 'Hoa Hồng & Quà Gia Đình', price: 400, cat: 'gift' as const },
  { id: 'Vibranium Alloy', label: 'Hợp kim Vibranium (Xưởng chế tạo)', price: 1500, cat: 'part' as const },
  { id: 'Arc Core Cell', label: 'Lõi Arc Reactor Mini', price: 1800, cat: 'part' as const },
  { id: 'supercar', label: 'Siêu Xe Stark Roadster', price: 6500, cat: 'vehicle' as const },
  { id: 'benatar', label: 'Phi Thuyền Benatar (Guardians)', price: 12000, cat: 'vehicle' as const },
  { id: 'helicarrier', label: 'Tàu Sân Bay S.H.I.E.L.D. Helicarrier', price: 18000, cat: 'vehicle' as const },
  { id: 'chitauri_skiff', label: 'Phi Thuyền Chitauri Skiff', price: 9000, cat: 'vehicle' as const },
  { id: 'Tủ Trưng Bày Giáp Mark 1', label: 'Nội thất: Tủ Trưng Bày Giáp Mark 1', price: 2200, cat: 'furniture' as const },
  { id: 'Bàn Trà Ban Công Hà Nội', label: 'Nội thất: Bàn Trà Ban Công Hà Nội', price: 1200, cat: 'furniture' as const },
]

export const ShopModal: React.FC = () => {
  const { activeModal, setActiveModal, credits, buyItem, ownedVehicles, ownedFurniture, inventory } = useGameStore()

  if (activeModal !== 'shop') return null

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-2xl bg-slate-900 border border-slate-700 rounded-2xl p-5 space-y-4 max-h-[85vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-amber-400" />
            <div>
              <h2 className="text-lg font-bold text-white">Siêu Thị Quê Hương • Showroom Xe & Phi Thuyền</h2>
              <p className="text-xs text-amber-300 font-mono">Ví hiện có: {credits.toLocaleString()} CR</p>
            </div>
          </div>
          <button onClick={() => setActiveModal('none')} className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {SHOP_ITEMS.map((item) => {
            const isOwned =
              (item.cat === 'vehicle' && ownedVehicles.includes(item.id as VehicleType)) ||
              (item.cat === 'furniture' && ownedFurniture.includes(item.id))
            const count = inventory[item.id] || 0

            return (
              <div key={item.id} className="rounded-xl bg-slate-950/80 border border-slate-800 p-3 flex items-center justify-between gap-2">
                <div>
                  <div className="text-xs font-semibold text-slate-100">{item.label}</div>
                  <div className="text-[11px] text-amber-400 font-mono">
                    {item.price.toLocaleString()} CR {count > 0 ? `• Đang có: ${count}` : ''}
                  </div>
                </div>
                <button
                  disabled={isOwned || credits < item.price}
                  onClick={() => buyItem(item.id, item.price, item.cat)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                    isOwned
                      ? 'bg-emerald-900/40 text-emerald-300 border border-emerald-500/30'
                      : credits < item.price
                      ? 'bg-slate-800 text-slate-500'
                      : 'bg-sky-600 hover:bg-sky-500 text-white'
                  }`}
                >
                  {isOwned ? 'Đã sở hữu' : 'Mua'}
                </button>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
