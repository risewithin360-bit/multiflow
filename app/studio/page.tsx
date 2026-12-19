'use client'

import { useState } from 'react'
import Link from 'next/link'
import { createClient } from '../../lib/supabase'
import { ArrowLeft, Sparkles, Copy, Check, Send } from 'lucide-react'

type ContentType = 'caption' | 'script' | 'hashtags'

export default function StudioPage() {
  const [topic, setTopic] = useState('')
  const [platform, setPlatform] = useState('YouTube')
  const [contentType, setContentType] = useState<ContentType>('caption')
  const [output, setOutput] = useState('')
  const [copied, setCopied] = useState(false)
  const [saving, setSaving] = useState(false)
  const [msg, setMsg] = useState<string | null>(null)

  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault()
    const clean = topic.trim()
    if (!clean) return
    setMsg(null)

    if (contentType === 'caption') {
      setOutput(
        `🔥 ${clean} — এই ৩টা বিষয় জানলে তোমার কাজ অনেক সহজ হয়ে যাবে!\n\n` +
          `আজকের ${platform} ভিডিও/পোস্টে আমি দেখিয়েছি কীভাবে খুব সহজেই "${clean}" শুরু ও ভালো রেজাল্ট পাওয়া যায়।\n\n` +
          `তুমি কোনটা আগে ট্রাই করবে? কমেন্টে জানাও! 👇\n\n` +
          `#${clean.replace(/\s+/g, '')} #${platform} #CreatorTips #BanglaTech`
      )
    } else if (contentType === 'script') {
      setOutput(
        `🎬 ${platform} শর্ট ভিডিও স্ক্রিপ্ট: ${clean}\n\n` +
          `[0–3 সেকেন্ড | হুক]:\n"তুমি যদি এখনো পুরোনো উপায়ে ${clean} করে থাকো, তাহলে এই ৩০ সেকেন্ডের টিপসটা মিস কোরো না!"\n\n` +
          `[3–20 সেকেন্ড | মূল পয়েন্ট]:\n১) প্রথমে মূল লক্ষ্যটা ঠিক করো।\n২) সহজ ও দ্রুত কাজ করে এমন টুল বেছে নাও।\n৩) নিয়মিত প্র্যাকটিস ও ফলাফল ট্র্যাক করো।\n\n` +
          `[20–30 সেকেন্ড | কল টু অ্যাকশন]:\n"এরকম আরও টিপসের জন্য ফলো/সাবস্ক্রাইব করে রাখো!"`
      )
    } else {
      const slug = clean.replace(/\s+/g, '')
      setOutput(
        `#${slug} #${platform}Creator #ContentCreator #BanglaCreator #ViralTips #TrendingNow #SocialMediaGrowth #CreatorHub #DigitalBangladesh #multiflow`
      )
    }
  }

  const handleCopy = async () => {
    await navigator.clipboard.writeText(output)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  const handleSaveDraft = async () => {
    if (!output) return
    setSaving(true)
    setMsg(null)

    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      setMsg('সেভ করতে আগে লগইন করো।')
      setSaving(false)
      return
    }

    const { data: ws } = await supabase.from('workspaces').select('id').limit(1).single()
    if (!ws) {
      setMsg('ওয়ার্কস্পেস পাওয়া যায়নি।')
      setSaving(false)
      return
    }

    const { error } = await supabase.from('posts').insert({
      workspace_id: ws.id,
      created_by: user.id,
      title: `${platform} • ${topic.trim()}`,
      base_caption: output,
      status: 'draft',
    })

    if (error) {
      setMsg(`সমস্যা হয়েছে: ${error.message}`)
    } else {
      setMsg('ড্রাফট হিসেবে Cross-Poster-এ সেভ হয়েছে!')
    }
    setSaving(false)
  }

  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-100 p-6 md:p-10">
      <div className="max-w-3xl mx-auto space-y-8">
        <div className="border-b border-zinc-800 pb-5">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm text-zinc-400 hover:text-zinc-200 mb-2"
          >
            <ArrowLeft className="w-4 h-4" />
            ড্যাশবোর্ডে ফিরে যাও
          </Link>
          <h1 className="text-2xl font-bold">AI Creator Studio</h1>
          <p className="text-sm text-zinc-400 mt-1">
            এক ক্লিকে ক্যাপশন, ভিডিও স্ক্রিপ্ট ও হ্যাশট্যাগ তৈরি করে সরাসরি ড্রাফট হিসেবে সেভ করো।
          </p>
        </div>

        <form
          onSubmit={handleGenerate}
          className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 space-y-4"
        >
          <div>
            <label className="block text-sm text-zinc-300 mb-1">ভিডিও বা পোস্টের বিষয়</label>
            <input
              type="text"
              required
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="যেমন: মোবাইল দিয়ে ফ্রি ভিডিও এডিটিং"
              className="w-full px-3.5 py-2.5 rounded-lg bg-zinc-950 border border-zinc-800 focus:border-indigo-500 outline-none text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-zinc-300 mb-1">প্ল্যাটফর্ম</label>
              <select
                value={platform}
                onChange={(e) => setPlatform(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg bg-zinc-950 border border-zinc-800 focus:border-indigo-500 outline-none text-sm"
              >
                <option value="YouTube">YouTube</option>
                <option value="Facebook">Facebook</option>
                <option value="Instagram">Instagram</option>
                <option value="TikTok">TikTok</option>
                <option value="LinkedIn">LinkedIn</option>
              </select>
            </div>

            <div>
              <label className="block text-sm text-zinc-300 mb-1">কী তৈরি করবে</label>
              <select
                value={contentType}
                onChange={(e) => setContentType(e.target.value as ContentType)}
                className="w-full px-3.5 py-2.5 rounded-lg bg-zinc-950 border border-zinc-800 focus:border-indigo-500 outline-none text-sm"
              >
                <option value="caption">ক্যাপশন</option>
                <option value="script">শর্ট ভিডিও স্ক্রিপ্ট</option>
                <option value="hashtags">হ্যাশট্যাগ প্যাক</option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 font-medium text-sm transition cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            জেনারেট করো
          </button>
        </form>

        {output && (
          <section className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold">তৈরি হওয়া কনটেন্ট</h2>
              <button
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 transition cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'কপি হয়েছে' : 'কপি করো'}
              </button>
            </div>

            <textarea
              rows={8}
              value={output}
              onChange={(e) => setOutput(e.target.value)}
              className="w-full px-3.5 py-3 rounded-lg bg-zinc-950 border border-zinc-800 text-sm whitespace-pre-wrap outline-none focus:border-indigo-500"
            />

            {msg && (
              <p className="text-sm px-3 py-2 rounded-lg bg-emerald-950/50 border border-emerald-800 text-emerald-300">
                {msg}
              </p>
            )}

            <button
              onClick={handleSaveDraft}
              disabled={saving}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 font-medium text-sm transition cursor-pointer"
            >
              <Send className="w-4 h-4" />
              {saving ? 'সেভ হচ্ছে...' : 'ড্রাফট হিসেবে পোস্টে সেভ করো'}
            </button>
          </section>
        )}
      </div>
    </main>
  )
}