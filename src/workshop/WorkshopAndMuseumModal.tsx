import React from 'react'
import { Landmark, Volume2, Wrench, X } from 'lucide-react'
import { useGameStore } from '../store/useGameStore'
import { audioEngine } from '../engine/AudioEngine'

export const WorkshopAndMuseumModal: React.FC = () => {
  const { activeModal, setActiveModal, customSuit, updateCustomSuit, buildRegenerationCradle, credits } =
    useGameStore()

  if (activeModal !== 'workshop' && activeModal !== 'museum') return null

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-2xl bg-slate-900 border border-slate-700 rounded-2xl p-5 space-y-4 max-h-[85vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            {activeModal === 'workshop' ? <Wrench className="w-5 h-5 text-sky-400" /> : <Landmark className="w-5 h-5 text-amber-400" />}
            <h2 className="text-lg font-bold text-white">
              {activeModal === 'workshop'
                ? 'Xưởng Chế Tạo Tùy Biến & Regeneration Cradle (Dr. Helen Cho)'
                : 'Bảo Tàng Lịch Sử Avengers (Phần 1–4)'}
            </h2>
          </div>
          <button onClick={() => setActiveModal('none')} className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700">
            <X className="w-4 h-4" />
          </button>
        </div>

        {activeModal === 'workshop' ? (
          <div className="space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
              <label className="bg-slate-950/70 border border-slate-800 p-2.5 rounded-xl flex items-center justify-between">
                <span>Màu Ngực / Giáp</span>
                <input
                  type="color"
                  value={customSuit.chestColor}
                  onChange={(e) => updateCustomSuit({ chestColor: e.target.value, helmetColor: e.target.value, legsColor: e.target.value })}
                  className="w-7 h-6 rounded cursor-pointer"
                />
              </label>
              <label className="bg-slate-950/70 border border-slate-800 p-2.5 rounded-xl flex items-center justify-between">
                <span>Màu Tay / Điểm nhấn</span>
                <input
                  type="color"
                  value={customSuit.armsColor}
                  onChange={(e) => updateCustomSuit({ armsColor: e.target.value })}
                  className="w-7 h-6 rounded cursor-pointer"
                />
              </label>
              <label className="bg-slate-950/70 border border-slate-800 p-2.5 rounded-xl flex items-center justify-between">
                <span>Màu Arc Reactor</span>
                <input
                  type="color"
                  value={customSuit.arcColor}
                  onChange={(e) => updateCustomSuit({ arcColor: e.target.value })}
                  className="w-7 h-6 rounded cursor-pointer"
                />
              </label>
            </div>

            <div className="flex flex-wrap gap-3 text-xs">
              <button
                onClick={() => updateCustomSuit({ capeEnabled: !customSuit.capeEnabled })}
                className={`px-3 py-1.5 rounded-lg border ${
                  customSuit.capeEnabled ? 'bg-rose-600/30 border-rose-400 text-rose-200' : 'bg-slate-800 border-slate-700'
                }`}
              >
                Áo Choàng Vật Lý: {customSuit.capeEnabled ? 'BẬT' : 'TẮT'}
              </button>
              <button
                onClick={() => updateCustomSuit({ ironSpiderLegs: !customSuit.ironSpiderLegs })}
                className={`px-3 py-1.5 rounded-lg border ${
                  customSuit.ironSpiderLegs ? 'bg-amber-600/30 border-amber-400 text-amber-200' : 'bg-slate-800 border-slate-700'
                }`}
              >
                4 Chân Nhện Cơ Khí: {customSuit.ironSpiderLegs ? 'BẬT' : 'TẮT'}
              </button>
            </div>

            <div className="rounded-xl bg-slate-950/80 border border-sky-500/30 p-3 flex items-center justify-between">
              <div>
                <div className="text-xs font-bold text-sky-300">Thiết bị Tái Tạo Mô (Regeneration Cradle — Dr. Helen Cho)</div>
                <div className="text-[11px] text-slate-400">Hồi phục 100% HP & Thể lực ngay lập tức khi chế tạo (3,500 CR)</div>
              </div>
              <button
                disabled={credits < 3500}
                onClick={buildRegenerationCradle}
                className="px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 disabled:bg-slate-800 text-xs font-semibold"
              >
                {customSuit.regenerationCradleBuilt ? 'Kích Hoạt Hồi Máu' : 'Chế Tạo (3,500 CR)'}
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            {[
              {
                title: 'Khu Trưng Bày 1: Iron Man Mark 1 & The Avengers (2012)',
                text: 'Bộ giáp Mark 1 được Tony Stark chế tạo trong hang động năm 2008, khởi đầu cho kỷ nguyên siêu anh hùng và trận chiến New York 2012.',
              },
              {
                title: 'Khu Trưng Bày 2: Khiên Vibranium Thế Chiến II & Age of Ultron',
                text: 'Chiếc khiên huyền thoại của Đội trưởng Mỹ Steve Rogers, biểu tượng của lòng dũng cảm và công nghệ Wakanda.',
              },
              {
                title: 'Khu Trưng Bày 3: Infinity War & Endgame (Avengers 3–4)',
                text: 'Hành trình thu thập 6 Đá Vô cực qua Quantum Realm và khoảnh khắc "I am Iron Man" cứu toàn vũ trụ.',
              },
            ].map((ex, i) => (
              <div key={i} className="rounded-xl bg-slate-950/80 border border-amber-500/30 p-3 flex items-start justify-between gap-3">
                <div>
                  <div className="text-xs font-bold text-amber-300">{ex.title}</div>
                  <div className="text-[11px] text-slate-300 mt-1">{ex.text}</div>
                </div>
                <button
                  onClick={() => audioEngine.speakComms(ex.text)}
                  className="shrink-0 px-2.5 py-1.5 rounded-lg bg-amber-600/25 hover:bg-amber-600/45 border border-amber-400/50 text-amber-200 text-xs flex items-center gap-1"
                >
                  <Volume2 className="w-3.5 h-3.5" /> Thuyết minh Loa
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
