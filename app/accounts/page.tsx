'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { createClient } from '../../lib/supabase'
import { ArrowLeft, Plus, Trash2, CheckCircle2 } from 'lucide-react'

const SUPPORTED_PLATFORMS = [
  { id: 'youtube', name: 'YouTube' },
  { id: 'facebook', name: 'Facebook Page' },
  { id: 'instagram', name: 'Instagram' },
  { id: 'tiktok', name: 'TikTok' },
  { id: 'x', name: 'X (Twitter)' },
  { id: 'linkedin', name: 'LinkedIn' },
  { id: 'twitch', name: 'Twitch' },
  { id: 'pinterest', name: 'Pinterest' },
]

type Account = {
  id: string
  provider: string
  account_name: string | null
  external_account_id: string
  is_active: boolean
}

export default function AccountsPage() {
  const [workspaceId, setWorkspaceId] = useState<string | null>(null)
  const [accounts, setAccounts] = useState<Account[]>([])
  const [provider, setProvider] = useState('youtube')
  const [accountName, setAccountName] = useState('')
  const [saving, setSaving] = useState(false)
  const [msg, setMsg] = useState<string | null>(null)

  const loadAccounts = async () => {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const { data: ws } = await supabase
      .from('workspaces')
      .select('id')
      .limit(1)
      .single()

    if (ws) {
      setWorkspaceId(ws.id)
      const { data } = await supabase
        .from('connected_accounts')
        .select('id, provider, account_name, external_account_id, is_active')
        .eq('workspace_id', ws.id)
        .order('created_at', { ascending: false })
      setAccounts(data ?? [])
    }
  }

  useEffect(() => {
    loadAccounts()
  }, [])

  const handleConnect = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!workspaceId) {
      setMsg('অ্যাকাউন্ট যুক্ত করতে আগে লগইন করো।')
      return
    }
    setSaving(true)
    setMsg(null)

    const supabase = createClient()
    const { error } = await supabase.from('connected_accounts').insert({
      workspace_id: workspaceId,
      provider,
      account_name: accountName.trim(),
      external_account_id: `demo_${provider}_${Date.now()}`,
      is_active: true,
    })

    if (error) {
      setMsg(`সমস্যা হয়েছে: ${error.message}`)
    } else {
      setAccountName('')
      setMsg('প্ল্যাটফর্ম অ্যাকাউন্ট যুক্ত হয়েছে!')
      await loadAccounts()
    }
    setSaving(false)
  }

  const handleRemove = async (id: string) => {
    const supabase = createClient()
    await supabase.from('connected_accounts').delete().eq('id', id)
    await loadAccounts()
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
          <h1 className="text-2xl font-bold">কানেক্টেড প্ল্যাটফর্ম</h1>
          <p className="text-sm text-zinc-400 mt-1">
            সব সোশ্যাল অ্যাকাউন্ট এক জায়গায় যুক্ত ও ম্যানেজ করো (OAuth সেটআপের আগে টেস্ট অ্যাকাউন্ট দিয়ে শুরু করো)।
          </p>
        </div>

        <form
          onSubmit={handleConnect}
          className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-zinc-300 mb-1">প্ল্যাটফর্ম বেছে নাও</label>
              <select
                value={provider}
                onChange={(e) => setProvider(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg bg-zinc-950 border border-zinc-800 focus:border-indigo-500 outline-none text-sm"
              >
                {SUPPORTED_PLATFORMS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm text-zinc-300 mb-1">চ্যানেল বা পেজের নাম</label>
              <input
                type="text"
                required
                value={accountName}
                onChange={(e) => setAccountName(e.target.value)}
                placeholder="যেমন: @AriyaanCreates"
                className="w-full px-3.5 py-2.5 rounded-lg bg-zinc-950 border border-zinc-800 focus:border-indigo-500 outline-none text-sm"
              />
            </div>
          </div>

          {msg && (
            <p className="text-sm px-3 py-2 rounded-lg bg-indigo-950/50 border border-indigo-800 text-indigo-200">
              {msg}
            </p>
          )}

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 font-medium text-sm transition cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            {saving ? 'যুক্ত হচ্ছে...' : 'অ্যাকাউন্ট যুক্ত করো'}
          </button>
        </form>

        <section className="space-y-3">
          <h2 className="text-lg font-semibold">যুক্ত অ্যাকাউন্টসমূহ ({accounts.length})</h2>
          {accounts.length === 0 ? (
            <p className="text-sm text-zinc-400">এখনো কোনো অ্যাকাউন্ট যুক্ত করোনি।</p>
          ) : (
            <div className="space-y-2.5">
              {accounts.map((acc) => (
                <div
                  key={acc.id}
                  className="p-4 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                    <div className="min-w-0">
                      <p className="font-medium truncate">{acc.account_name}</p>
                      <p className="text-xs text-zinc-400 uppercase">{acc.provider}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => handleRemove(acc.id)}
                    className="p-2 rounded-lg text-zinc-400 hover:text-red-400 hover:bg-zinc-800 transition cursor-pointer"
                    title="ডিসকানেক্ট করো"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  )
}