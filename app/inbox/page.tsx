'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ArrowLeft, Inbox, Send, CheckCircle2 } from 'lucide-react'

type Message = {
  id: string
  platform: 'YouTube' | 'Facebook' | 'Instagram' | 'TikTok'
  sender: string
  text: string
  reply?: string
}

const INITIAL_MESSAGES: Message[] = [
  { id: '1', platform: 'YouTube', sender: 'Rafi Ahmed', text: 'ভাই, ফ্রি ভিডিও এডিটিং নিয়ে আরও একটা টিউটোরিয়াল দিন!' },
  { id: '2', platform: 'Facebook', sender: 'Nusrat Jahan', text: 'খুব সুন্দর বুঝিয়েছেন, ধন্যবাদ।' },
  { id: '3', platform: 'Instagram', sender: '@tanvir_creates', text: 'এই অ্যাপটা কবে লাইভ হবে?' },
  { id: '4', platform: 'TikTok', sender: '@sadia_edits', text: 'নেক্সট পার্ট চাই!' },
]

export default function InboxPage() {
  const [messages, setMessages] = useState<Message[]>(INITIAL_MESSAGES)
  const [filter, setFilter] = useState<string>('All')
  const [activeId, setActiveId] = useState<string | null>(null)
  const [replyText, setReplyText] = useState('')

  const filtered = filter === 'All' ? messages : messages.filter((m) => m.platform === filter)

  const handleReply = (id: string) => {
    if (!replyText.trim()) return
    setMessages((prev) =>
      prev.map((m) => (m.id === id ? { ...m, reply: replyText.trim() } : m))
    )
    setReplyText('')
    setActiveId(null)
  }

  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-100 p-6 md:p-10">
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="border-b border-zinc-800 pb-5">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm text-zinc-400 hover:text-zinc-200 mb-2"
          >
            <ArrowLeft className="w-4 h-4" />
            ড্যাশবোর্ডে ফিরে যাও
          </Link>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Inbox className="w-6 h-6 text-indigo-400" />
            Unified Inbox
          </h1>
          <p className="text-sm text-zinc-400 mt-1">
            সব প্ল্যাটফর্মের কমেন্ট ও মেসেজ এক জায়গা থেকে রিপ্লাই দাও।
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {['All', 'YouTube', 'Facebook', 'Instagram', 'TikTok'].map((p) => (
            <button
              key={p}
              onClick={() => setFilter(p)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition cursor-pointer ${
                filter === p
                  ? 'bg-indigo-600 text-white'
                  : 'bg-zinc-900 border border-zinc-800 text-zinc-300 hover:border-zinc-700'
              }`}
            >
              {p}
            </button>
          ))}
        </div>

        <div className="space-y-3">
          {filtered.map((m) => (
            <div key={m.id} className="p-5 rounded-xl bg-zinc-900 border border-zinc-800 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-sm">{m.sender}</span>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-zinc-800 text-zinc-300">
                    {m.platform}
                  </span>
                </div>
                {m.reply && (
                  <span className="inline-flex items-center gap-1 text-xs text-emerald-400">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Replied
                  </span>
                )}
              </div>

              <p className="text-sm text-zinc-300">{m.text}</p>

              {m.reply && (
                <div className="text-sm px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 text-zinc-300">
                  <span className="text-indigo-400 font-medium">তোমার রিপ্লাই:</span> {m.reply}
                </div>
              )}

              {activeId === m.id ? (
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder="রিপ্লাই লেখো..."
                    className="flex-1 px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 focus:border-indigo-500 outline-none text-sm"
                  />
                  <button
                    onClick={() => handleReply(m.id)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-sm font-medium cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    পাঠাও
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setActiveId(m.id)}
                  className="text-xs text-indigo-400 hover:text-indigo-300 font-medium cursor-pointer"
                >
                  {m.reply ? 'আবার রিপ্লাই দাও' : 'রিপ্লাই দাও'}
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </main>
  )
}