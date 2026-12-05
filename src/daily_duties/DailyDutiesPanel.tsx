import React, { useState } from 'react'
import { GraduationCap, Shield, Sparkles, X } from 'lucide-react'
import { ALL_HEROES, useGameStore } from '../store/useGameStore'

const QUIZ_QUESTIONS = [
  {
    q: 'Định luật II Newton phát biểu công thức nào?',
    options: ['F = m * a', 'E = m * c^2', 'P = U * I'],
    answer: 0,
  },
  {
    q: 'Nguyên tố nào là nền tảng lõi phản ứng hồ quang (Arc Reactor) thế hệ mới của Tony Stark?',
    options: ['Sắt (Fe)', 'Palladium / Nguyên tố mới tổng hợp', 'Natri (Na)'],
    answer: 1,
  },
  {
    q: 'Độ bền kéo của tơ nhện tổng hợp (Web-Fluid) phụ thuộc chính vào yếu tố nào?',
    options: ['Cấu trúc polymer liên kết chéo', 'Nhiệt độ phòng', 'Màu sắc'],
    answer: 0,
  },
]

export const DailyDutiesPanel: React.FC = () => {
  const {
    activeModal,
    setActiveModal,
    activeHeroId,
    intelligence,
    studyQuizSuccess,
    webShooterLevel,
    upgradeWebShooter,
    completeDuty,
    completedDuties,
    collectCompanyRevenue,
    setLocation,
  } = useGameStore()

  const [quizIdx, setQuizIdx] = useState(0)
  const [quizFeedback, setQuizFeedback] = useState('')

  if (activeModal !== 'duties') return null

  const hero = ALL_HEROES.find((h) => h.id === activeHeroId) || ALL_HEROES[0]
  const currentQ = QUIZ_QUESTIONS[quizIdx % QUIZ_QUESTIONS.length]

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-2xl bg-slate-900 border border-slate-700 rounded-2xl p-5 space-y-4 max-h-[85vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div>
            <h2 className="text-lg font-bold text-sky-300">Nhiệm Vụ Hằng Ngày & Đời Sống Anh Hùng</h2>
            <p className="text-xs text-slate-400">
              Nhân vật hiện tại: <span className="text-white font-semibold">{hero.name}</span> — {hero.dailyDuty}
            </p>
          </div>
          <button onClick={() => setActiveModal('none')} className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Spider-Man School & Physics/Chemistry Quiz */}
        <div className="rounded-xl bg-slate-950/70 border border-rose-500/30 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-rose-400 font-bold text-sm">
              <GraduationCap className="w-4 h-4" /> Peter Parker: Đi Học Midtown High / ESU
            </div>
            <div className="text-xs text-sky-300">Trí tuệ: {intelligence} | Web-Shooter Lv.{webShooterLevel}</div>
          </div>
          <p className="text-xs text-slate-300">{currentQ.q}</p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {currentQ.options.map((opt, i) => (
              <button
                key={i}
                onClick={() => {
                  if (i === currentQ.answer) {
                    studyQuizSuccess(15)
                    setQuizFeedback('Chính xác! +15 Trí tuệ, +450 CR')
                    setQuizIdx((q) => q + 1)
                  } else {
                    setQuizFeedback('Chưa đúng, thử lại nhé!')
                  }
                }}
                className="p-2 rounded-lg bg-slate-800 hover:bg-sky-700/50 border border-slate-700 text-xs text-left"
              >
                {opt}
              </button>
            ))}
          </div>
          {quizFeedback && <div className="text-xs text-emerald-400">{quizFeedback}</div>}
          <div className="flex gap-2 pt-1">
            <button
              onClick={() => setLocation('school')}
              className="px-3 py-1.5 rounded-lg bg-rose-600/80 hover:bg-rose-500 text-xs font-semibold"
            >
              Tới Trường Midtown / ESU
            </button>
            <button
              onClick={upgradeWebShooter}
              className="px-3 py-1.5 rounded-lg bg-sky-600/80 hover:bg-sky-500 text-xs font-semibold"
            >
              Nâng cấp Máy bắn tơ (1,200 CR)
            </button>
          </div>
        </div>

        {/* Captain America Military Base */}
        <div className="rounded-xl bg-slate-950/70 border border-emerald-500/30 p-4 space-y-2">
          <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm">
            <Shield className="w-4 h-4" /> Captain America: Đi Lính & Doanh Trại S.H.I.E.L.D.
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setLocation('military_base')}
              className="px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-xs font-semibold"
            >
              Tới Doanh Trại Quân Đội
            </button>
            <button
              onClick={() => completeDuty('cap_drill', 800)}
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-xs"
            >
              Huấn luyện Tân binh (+800 CR) {completedDuties.includes('cap_drill') && '✓'}
            </button>
            <button
              onClick={() => completeDuty('cap_rescue', 1100)}
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-xs"
            >
              Tuần tra Mô tô & Giải cứu Con tin (+1,100 CR) {completedDuties.includes('cap_rescue') && '✓'}
            </button>
          </div>
        </div>

        {/* Thor Asgard & Other Heroes */}
        <div className="rounded-xl bg-slate-950/70 border border-amber-500/30 p-4 space-y-2">
          <div className="flex items-center gap-2 text-amber-400 font-bold text-sm">
            <Sparkles className="w-4 h-4" /> Thor (Asgard), Tony Stark (CEO) & Các Anh Hùng Khác
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setLocation('asgard')}
              className="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-xs font-semibold"
            >
              Qua Cầu Bifrost tới Asgard
            </button>
            <button
              onClick={() => completeDuty('thor_bifrost', 1200)}
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-xs"
            >
              Tuần tra Cổng Bifrost (+1,200 CR) {completedDuties.includes('thor_bifrost') && '✓'}
            </button>
            <button
              onClick={collectCompanyRevenue}
              className="px-3 py-1.5 rounded-lg bg-sky-700 hover:bg-sky-600 text-xs font-semibold"
            >
              Tony Stark: Điều hành Công ty (+Doanh thu)
            </button>
            <button
              onClick={() => completeDuty('cho_cradle', 950)}
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-xs"
            >
              Dr. Helen Cho: Vận hành Regeneration Cradle (+950 CR)
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
