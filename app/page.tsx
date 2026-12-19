'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { createClient } from '../lib/supabase'
import {
  Video,
  Globe,
  Camera,
  Share2,
  Calendar,
  BarChart3,
  Sparkles,
  Inbox,
  CheckCircle2,
  FolderOpen,
  LogOut,
  LogIn,
  ArrowRight,
} from 'lucide-react'

const PLATFORMS = [
  { name: 'YouTube', desc: 'ভিডিও, শর্টস ও অ্যানালিটিক্স', icon: Video, color: 'text-red-500' },
  { name: 'Facebook', desc: 'পেজ পোস্ট, রিলস ও কমেন্ট', icon: Globe, color: 'text-blue-500' },
  { name: 'Instagram', desc: 'রিলস, স্টোরি ও ইনবক্স', icon: Camera, color: 'text-pink-500' },
  { name: 'TikTok', desc: 'শর্ট ভিডিও পাবলিশিং', icon: Share2, color: 'text-cyan-400' },
]

const TOOLS = [
  {
    name: 'Cross-Poster & Scheduler',
    desc: 'এক ক্লিকে সব প্ল্যাটফর্মে পোস্ট ও শিডিউল',
    icon: Calendar,
    href: '/composer',
    ready: true,
  },
  {
    name: 'Connected Platforms',
    desc: 'YouTube, Facebook, Instagram, TikTok ও আরও অ্যাকাউন্ট ম্যানেজ করো',
    icon: Share2,
    href: '/accounts',
    ready: true,
  },
  {
    name: 'AI Creator Studio',
    desc: 'স্ক্রিপ্ট, ক্যাপশন ও হ্যাশট্যাগ জেনারেটর',
    icon: Sparkles,
    href: '/studio',
    ready: true 
  },
  {
    name: 'Unified Analytics',
    desc: 'সব চ্যানেলের ভিউ ও ফলোয়ার এক ড্যাশবোর্ডে',
    icon: BarChart3,
    href: '/analytics',
    ready: true,
  },
  {
    name: 'Unified Inbox',
    desc: 'সব প্ল্যাটফর্মের কমেন্ট ও মেসেজ এক জায়গায়',
    icon: Inbox,
    href: '/inbox',
    ready: true,
  },
  {
    name: 'Media Library',
    desc: 'ছবি, ভিডিও ও থাম্বনেইল স্টোরেজ',
    icon: FolderOpen,
    href: '/media',
    ready: true,
  },
]

export default function Home() {
  const [userEmail, setUserEmail] = useState<string | null>(null)
  const [workspaceName, setWorkspaceName] = useState<string | null>(null)
  const [postCount, setPostCount] = useState(0)
  const [accountCount, setAccountCount] = useState(0)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadDashboard = async () => {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()

      if (user) {
        setUserEmail(user.email ?? null)
        const { data: ws } = await supabase
          .from('workspaces')
          .select('id, name')
          .limit(1)
          .single()

        if (ws) {
          setWorkspaceName(ws.name)
          const [{ count: posts }, { count: accs }] = await Promise.all([
            supabase.from('posts').select('*', { count: 'exact', head: true }).eq('workspace_id', ws.id),
            supabase.from('connected_accounts').select('*', { count: 'exact', head: true }).eq('workspace_id', ws.id),
          ])
          setPostCount(posts ?? 0)
          setAccountCount(accs ?? 0)
        }
      }
      setLoading(false)
    }
    loadDashboard()
  }, [])

  const handleLogout = async () => {
    const supabase = createClient()
    await supabase.auth.signOut()
    setUserEmail(null)
    setWorkspaceName(null)
    setPostCount(0)
    setAccountCount(0)
  }

  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-100 p-6 md:p-10">
      <div className="max-w-5xl mx-auto space-y-10">
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-800 pb-6">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">multiflow</h1>
            <p className="text-zinc-400 mt-1">
              {workspaceName ? workspaceName : 'অল-ইন-ওয়ান মাল্টিক্রিয়েটর ওয়ার্কস্পেস'}
            </p>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            {!loading && userEmail ? (
              <>
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs bg-zinc-900 border border-zinc-800 text-zinc-300">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  {userEmail}
                </span>
                <button
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 transition cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  লগআউট
                </button>
              </>
            ) : (
              <Link
                href="/login"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm bg-indigo-600 hover:bg-indigo-500 font-medium transition"
              >
                <LogIn className="w-4 h-4" />
                লগইন / সাইন-আপ
              </Link>
            )}
          </div>
        </header>

        {/* লাইভ স্ট্যাটাস */}
        {userEmail && (
          <section className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            <div className="p-5 rounded-xl bg-zinc-900 border border-zinc-800">
              <p className="text-xs text-zinc-400">কানেক্টেড অ্যাকাউন্ট</p>
              <p className="text-3xl font-bold mt-1">{accountCount}</p>
            </div>
            <div className="p-5 rounded-xl bg-zinc-900 border border-zinc-800">
              <p className="text-xs text-zinc-400">মোট পোস্ট / ড্রাফট</p>
              <p className="text-3xl font-bold mt-1">{postCount}</p>
            </div>
            <div className="p-5 rounded-xl bg-zinc-900 border border-zinc-800 col-span-2 sm:col-span-1">
              <p className="text-xs text-zinc-400">চালু টুলস</p>
              <p className="text-3xl font-bold mt-1 text-emerald-400">6 / 6</p>
            </div>
          </section>
        )}

        {/* প্ল্যাটফর্ম সেকশন */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">সাপোর্টেড প্ল্যাটফর্ম</h2>
            <Link href="/accounts" className="text-sm text-indigo-400 hover:text-indigo-300 inline-flex items-center gap-1">
              সব ম্যানেজ করো <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {PLATFORMS.map((p) => {
              const Icon = p.icon
              return (
                <Link
                  key={p.name}
                  href="/accounts"
                  className="p-5 rounded-xl bg-zinc-900 border border-zinc-800 hover:border-indigo-500/60 transition block"
                >
                  <Icon className={`w-7 h-7 ${p.color} mb-3`} />
                  <h3 className="font-semibold">{p.name}</h3>
                  <p className="text-xs text-zinc-400 mt-1">{p.desc}</p>
                </Link>
              )
            })}
          </div>
        </section>

        {/* ক্রিয়েটর টুলস সেকশন */}
        <section className="space-y-4">
          <h2 className="text-xl font-semibold">ক্রিয়েটর টুলস</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {TOOLS.map((t) => {
              const Icon = t.icon
              const content = (
                <>
                  <div className="flex items-center justify-between mb-3">
                    <Icon className="w-6 h-6 text-indigo-400" />
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full ${
                        t.ready
                          ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                          : 'bg-zinc-800 text-zinc-400'
                      }`}
                    >
                      {t.ready ? 'চালু আছে' : 'শীঘ্রই আসছে'}
                    </span>
                  </div>
                  <h3 className="font-semibold">{t.name}</h3>
                  <p className="text-sm text-zinc-400 mt-1">{t.desc}</p>
                </>
              )

              return t.ready ? (
                <Link
                  key={t.name}
                  href={t.href}
                  className="p-5 rounded-xl bg-zinc-900 border border-zinc-800 hover:border-indigo-500/60 transition block"
                >
                  {content}
                </Link>
              ) : (
                <div
                  key={t.name}
                  className="p-5 rounded-xl bg-zinc-900/60 border border-zinc-800/80 opacity-80"
                >
                  {content}
                </div>
              )
            })}
          </div>
        </section>
      </div>
    </main>
  )
}