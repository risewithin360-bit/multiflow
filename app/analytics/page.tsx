'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { createClient } from '../../lib/supabase'
import { ArrowLeft, BarChart3, Eye, Users, Heart, MessageCircle, Plus } from 'lucide-react'

type Account = {
  id: string
  provider: string
  account_name: string | null
}

type Snapshot = {
  id: string
  connected_account_id: string
  captured_date: string
  followers_count: number
  views_count: number
  likes_count: number
  comments_count: number
}

export default function AnalyticsPage() {
  const [accounts, setAccounts] = useState<Account[]>([])
  const [snapshots, setSnapshots] = useState<Snapshot[]>([])
  const [selectedAccountId, setSelectedAccountId] = useState('')
  const [followers, setFollowers] = useState('0')
  const [views, setViews] = useState('0')
  const [likes, setLikes] = useState('0')
  const [comments, setComments] = useState('0')
  const [saving, setSaving] = useState(false)
  const [msg, setMsg] = useState<string | null>(null)

  const loadData = async () => {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const { data: ws } = await supabase.from('workspaces').select('id').limit(1).single()
    if (!ws) return

    const { data: accs } = await supabase
      .from('connected_accounts')
      .select('id, provider, account_name')
      .eq('workspace_id', ws.id)

    const list = accs ?? []
    setAccounts(list)
    if (list.length > 0 && !selectedAccountId) {
      setSelectedAccountId(list[0].id)
    }

    if (list.length > 0) {
      const ids = list.map((a) => a.id)
      const { data: snaps } = await supabase
        .from('analytics_snapshots')
        .select('*')
        .in('connected_account_id', ids)
        .order('captured_date', { ascending: false })
      setSnapshots(snaps ?? [])
    }
  }

  useEffect(() => {
    loadData()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const handleAddStats = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedAccountId) {
      setMsg('আগে /accounts থেকে অন্তত একটি অ্যাকাউন্ট যুক্ত করো।')
      return
    }
    setSaving(true)
    setMsg(null)

    const supabase = createClient()
    const today = new Date().toISOString().split('T')[0]

    const { error } = await supabase
      .from('analytics_snapshots')
      .upsert(
        {
          connected_account_id: selectedAccountId,
          captured_date: today,
          followers_count: Number(followers) || 0,
          views_count: Number(views) || 0,
          likes_count: Number(likes) || 0,
          comments_count: Number(comments) || 0,
        },
        { onConflict: 'connected_account_id,captured_date' }
      )

    if (error) {
      setMsg(`সমস্যা হয়েছে: ${error.message}`)
    } else {
      setMsg('আজকের অ্যানালিটিক্স সেভ হয়েছে!')
      await loadData()
    }
    setSaving(false)
  }

  const totalFollowers = snapshots.reduce((s, r) => s + (r.followers_count || 0), 0)
  const totalViews = snapshots.reduce((s, r) => s + (r.views_count || 0), 0)
  const totalLikes = snapshots.reduce((s, r) => s + (r.likes_count || 0), 0)
  const totalComments = snapshots.reduce((s, r) => s + (r.comments_count || 0), 0)

  const getAccountLabel = (id: string) => {
    const acc = accounts.find((a) => a.id === id)
    return acc ? `${acc.account_name} (${acc.provider})` : 'অ্যাকাউন্ট'
  }

  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-100 p-6 md:p-10">
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="border-b border-zinc-800 pb-5">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm text-zinc-400 hover:text-zinc-200 mb-2"
          >
            <ArrowLeft className="w-4 h-4" />
            ড্যাশবোর্ডে ফিরে যাও
          </Link>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <BarChart3 className="w-6 h-6 text-indigo-400" />
            Unified Analytics
          </h1>
          <p className="text-sm text-zinc-400 mt-1">
            সব প্ল্যাটফর্মের ফলোয়ার, ভিউ, লাইক ও কমেন্ট এক ড্যাশবোর্ডে ট্র্যাক করো।
          </p>
        </div>

        {/* মোট KPI কার্ড */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-5 rounded-xl bg-zinc-900 border border-zinc-800">
            <Users className="w-5 h-5 text-indigo-400 mb-2" />
            <p className="text-xs text-zinc-400">মোট ফলোয়ার</p>
            <p className="text-2xl font-bold mt-1">{totalFollowers.toLocaleString()}</p>
          </div>
          <div className="p-5 rounded-xl bg-zinc-900 border border-zinc-800">
            <Eye className="w-5 h-5 text-emerald-400 mb-2" />
            <p className="text-xs text-zinc-400">মোট ভিউ</p>
            <p className="text-2xl font-bold mt-1">{totalViews.toLocaleString()}</p>
          </div>
          <div className="p-5 rounded-xl bg-zinc-900 border border-zinc-800">
            <Heart className="w-5 h-5 text-pink-400 mb-2" />
            <p className="text-xs text-zinc-400">মোট লাইক</p>
            <p className="text-2xl font-bold mt-1">{totalLikes.toLocaleString()}</p>
          </div>
          <div className="p-5 rounded-xl bg-zinc-900 border border-zinc-800">
            <MessageCircle className="w-5 h-5 text-amber-400 mb-2" />
            <p className="text-xs text-zinc-400">মোট কমেন্ট</p>
            <p className="text-2xl font-bold mt-1">{totalComments.toLocaleString()}</p>
          </div>
        </section>

        {/* স্ট্যাটস আপডেট ফর্ম */}
        <form
          onSubmit={handleAddStats}
          className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 space-y-4"
        >
          <h2 className="font-semibold">আজকের স্ট্যাটস যুক্ত / আপডেট করো</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <select
              value={selectedAccountId}
              onChange={(e) => setSelectedAccountId(e.target.value)}
              className="px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 text-sm outline-none focus:border-indigo-500 sm:col-span-2 lg:col-span-1"
            >
              {accounts.length === 0 ? (
                <option value="">কোনো অ্যাকাউন্ট নেই</option>
              ) : (
                accounts.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.account_name} ({a.provider})
                  </option>
                ))
              )}
            </select>
            <input
              type="number"
              min="0"
              value={followers}
              onChange={(e) => setFollowers(e.target.value)}
              placeholder="ফলোয়ার"
              className="px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 text-sm outline-none focus:border-indigo-500"
            />
            <input
              type="number"
              min="0"
              value={views}
              onChange={(e) => setViews(e.target.value)}
              placeholder="ভিউ"
              className="px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 text-sm outline-none focus:border-indigo-500"
            />
            <input
              type="number"
              min="0"
              value={likes}
              onChange={(e) => setLikes(e.target.value)}
              placeholder="লাইক"
              className="px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 text-sm outline-none focus:border-indigo-500"
            />
            <input
              type="number"
              min="0"
              value={comments}
              onChange={(e) => setComments(e.target.value)}
              placeholder="কমেন্ট"
              className="px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 text-sm outline-none focus:border-indigo-500"
            />
          </div>

          {msg && (
            <p className="text-sm px-3 py-2 rounded-lg bg-indigo-950/50 border border-indigo-800 text-indigo-200">
              {msg}
            </p>
          )}

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-sm font-medium transition cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            {saving ? 'সেভ হচ্ছে...' : 'স্ট্যাটস সেভ করো'}
          </button>
        </form>

        {/* স্ন্যাপশট তালিকা */}
        <section className="space-y-3">
          <h2 className="font-semibold">সাম্প্রতিক রিপোর্ট ({snapshots.length})</h2>
          {snapshots.length === 0 ? (
            <p className="text-sm text-zinc-400">এখনো কোনো অ্যানালিটিক্স ডাটা নেই। ওপরে থেকে প্রথম স্ট্যাটস যোগ করো!</p>
          ) : (
            <div className="space-y-2.5">
              {snapshots.map((snap) => (
                <div
                  key={snap.id}
                  className="p-4 rounded-xl bg-zinc-900 border border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm"
                >
                  <div>
                    <p className="font-medium">{getAccountLabel(snap.connected_account_id)}</p>
                    <p className="text-xs text-zinc-500">{snap.captured_date}</p>
                  </div>
                  <div className="flex flex-wrap gap-4 text-zinc-300">
                    <span>ফলোয়ার: {snap.followers_count.toLocaleString()}</span>
                    <span>ভিউ: {snap.views_count.toLocaleString()}</span>
                    <span>লাইক: {snap.likes_count.toLocaleString()}</span>
                    <span>কমেন্ট: {snap.comments_count.toLocaleString()}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  )
}