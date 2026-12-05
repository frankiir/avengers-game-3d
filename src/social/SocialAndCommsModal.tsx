import React, { useState } from 'react'
import { Mic, Send, Users, Volume2, X } from 'lucide-react'
import { useGameStore } from '../store/useGameStore'
import { audioEngine } from '../engine/AudioEngine'

export const SocialAndCommsModal: React.FC = () => {
  const { activeModal, setActiveModal, friends, addFriendByTag, chatHistory, sendChatMessage, micActive, setMicActive } =
    useGameStore()
  const [tagInput, setTagInput] = useState('')
  const [chatInput, setChatInput] = useState('')

  if (activeModal !== 'social') return null

  const handleVoiceMic = () => {
    if (micActive) return
    setMicActive(true)
    audioEngine.startVoiceRecognition(
      (transcript) => {
        sendChatMessage('Bạn (Mic)', transcript, true)
        audioEngine.speakComms(`Đã nhận tín hiệu Comms: ${transcript}`)
      },
      () => setMicActive(false)
    )
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-2xl bg-slate-900 border border-slate-700 rounded-2xl p-5 space-y-4 max-h-[85vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-sky-400" />
            <h2 className="text-lg font-bold text-white">Kết Bạn (Player Tag) & Bộ Đàm Loa / Chat</h2>
          </div>
          <button onClick={() => setActiveModal('none')} className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Add Friend by Player Tag ID */}
        <form
          onSubmit={(e) => {
            e.preventDefault()
            addFriendByTag(tagInput)
            setTagInput('')
          }}
          className="flex gap-2"
        >
          <input
            value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
            placeholder="Nhập Player Tag ID (vd: WANDA#8888)..."
            className="flex-1 bg-slate-950 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white"
          />
          <button type="submit" className="px-4 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-xs font-semibold">
            Kết Bạn
          </button>
        </form>

        {/* Friends List */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {friends.map((f) => (
            <div key={f.tag} className="rounded-xl bg-slate-950/70 border border-slate-800 p-2.5 flex items-center justify-between">
              <div>
                <div className="text-xs font-bold text-white">{f.name}</div>
                <div className="text-[10px] font-mono text-slate-400">
                  {f.tag} • Thân thiết: {f.affinity}%
                </div>
              </div>
              <span className={`text-[10px] px-2 py-0.5 rounded-full ${f.online ? 'bg-emerald-500/20 text-emerald-300' : 'bg-slate-800 text-slate-400'}`}>
                {f.online ? 'Online • Co-op' : 'Offline'}
              </span>
            </div>
          ))}
        </div>

        {/* Comms Chat + Mic & Speaker */}
        <div className="rounded-xl bg-slate-950/80 border border-slate-800 p-3 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-emerald-400">KÊNH BỘ ĐÀM COMMS (Hỗ trợ Bong Bóng Thoại 3D)</span>
            <div className="flex gap-2">
              <button
                onClick={handleVoiceMic}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1 ${
                  micActive ? 'bg-rose-600 animate-pulse text-white' : 'bg-slate-800 hover:bg-slate-700 text-sky-300'
                }`}
              >
                <Mic className="w-3.5 h-3.5" /> {micActive ? 'Đang nghe...' : 'Nói Mic [V]'}
              </button>
              <button
                onClick={() => audioEngine.speakComms('Avengers tập hợp! Kênh liên lạc nội bộ đã sẵn sàng.')}
                className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-amber-300 flex items-center gap-1"
              >
                <Volume2 className="w-3.5 h-3.5" /> Phát Loa
              </button>
            </div>
          </div>

          <div className="h-36 overflow-y-auto space-y-1.5 pr-1">
            {chatHistory.map((m) => (
              <div key={m.id} className="text-xs bg-slate-900 rounded-lg px-2.5 py-1.5 border border-slate-800">
                <span className="text-sky-400 font-semibold">{m.sender}: </span>
                <span className="text-slate-200">{m.text}</span>
              </div>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault()
              if (!chatInput.trim()) return
              sendChatMessage('Bạn', chatInput.trim())
              setChatInput('')
            }}
            className="flex gap-2"
          >
            <input
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder="Gửi tin nhắn Comms (hiện bong bóng thoại 3D)..."
              className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white"
            />
            <button type="submit" className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-semibold flex items-center gap-1">
              <Send className="w-3.5 h-3.5" /> Gửi
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
