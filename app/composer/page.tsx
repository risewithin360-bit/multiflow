'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { createClient } from '../../lib/supabase'
import { ArrowLeft, Calendar, Trash2, Send } from 'lucide-react'

type Post = {
  id: string
  title: string | null
  base_caption: string | null
  scheduled_at: string | null
  status: string
  created_at: string
}

export default function ComposerPage() {
  const [workspaceId, setWorkspaceId] = useState<string | null>(null)
  const [userId, setUserId] = useState<string | null>(null)
  const [posts, setPosts] = useState<Post[]>([])
  const [title, setTitle] = useState('')
  const [caption, setCaption] = useState('')
  const [scheduledAt, setScheduledAt] = useState('')
  const [saving, setSaving] = useState(false)
  const [msg, setMsg] = useState<string | null>(null)

  const loadData = async () => {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    setUserId(user.id)

    const { data: ws } = await supabase
      .from('workspaces')
      .select('id')
      .limit(1)
      .single()

    if (ws) {
      setWorkspaceId(ws.id)
      const { data: list } = await supabase
        .from('posts')
        .select('id, title, base_caption, scheduled_at, status, created_at')
        .eq('workspace_id', ws.id)
        .order('created_at', { ascending: false })
      setPosts(list ?? [])
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!workspaceId || !userId) {
      setMsg('পোস্ট সেভ করতে আগে লগইন করো।')
      return
    }
    setSaving(true)
    setMsg(null)

    const supabase = createClient()
    const status = scheduledAt ? 'scheduled' : 'draft'
    const { error } = await supabase.from('posts').insert({
      workspace_id: workspaceId,
      created_by: userId,
      title: title || null,
      base_caption: caption,
      scheduled_at: scheduledAt ? new Date(scheduledAt).toISOString() : null,
      status,
    })

    if (error) {
      setMsg(`সমস্যা হয়েছে: ${error.message}`)
    } else {
      setTitle('')
      setCaption('')
      setScheduledAt('')
      setMsg(status === 'scheduled' ? 'পোস্টটি সফলভাবে শিডিউল হয়েছে!' : 'ড্রাফট হিসেবে সেভ হয়েছে!')
      await loadData()
    }
    setSaving(false)
  }

  const handleDelete = async (id: string) => {
    const supabase = createClient()
    await supabase.from('posts').delete().eq('id', id)
    await loadData()
  }

  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-100 p-6 md:p-10">
      <div className="max-w-3xl mx-auto space-y-8">
        <div className="flex items-center justify-between border-b border-zinc-800 pb-5">
          <div>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-sm text-zinc-400 hover:text-zinc-200 mb-2"
            >
              <ArrowLeft className="w-4 h-4" />
              ড্যাশবোর্ডে ফিরে যাও
            </Link>
            <h1 className="text-2xl font-bold">Cross-Poster & Scheduler</h1>
          </div>
        </div>

        {/* নতুন পোস্ট ফর্ম */}
        <form
          onSubmit={handleSave}
          className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 space-y-4"
        >
          <div>
            <label className="block text-sm text-zinc-300 mb-1">পোস্টের টাইটেল</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="যেমন: আমার নতুন ভিডিও টিজার"
              className="w-full px-3.5 py-2.5 rounded-lg bg-zinc-950 border border-zinc-800 focus:border-indigo-500 outline-none text-sm"
            />
          </div>

          <div>
            <label className="block text-sm text-zinc-300 mb-1">ক্যাপশন / বর্ণনা</label>
            <textarea
              required
              rows={4}
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="সব প্ল্যাটফর্মের জন্য তোমার মূল ক্যাপশন এখানে লেখো..."
              className="w-full px-3.5 py-2.5 rounded-lg bg-zinc-950 border border-zinc-800 focus:border-indigo-500 outline-none text-sm resize-none"
            />
          </div>

          <div>
            <label className="block text-sm text-zinc-300 mb-1 inline-flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-indigo-400" />
              শিডিউল সময় (ঐচ্ছিক — খালি রাখলে ড্রাফট হবে)
            </label>
            <input
              type="datetime-local"
              value={scheduledAt}
              onChange={(e) => setScheduledAt(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg bg-zinc-950 border border-zinc-800 focus:border-indigo-500 outline-none text-sm"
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
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 font-medium text-sm transition cursor-pointer"
          >
            <Send className="w-4 h-4" />
            {saving ? 'সেভ হচ্ছে...' : scheduledAt ? 'শিডিউল করো' : 'ড্রাফট সেভ করো'}
          </button>
        </form>

        {/* সেভ করা পোস্টের তালিকা */}
        <section className="space-y-4">
          <h2 className="text-lg font-semibold">তোমার পোস্টগুলো ({posts.length})</h2>
          {posts.length === 0 ? (
            <p className="text-sm text-zinc-400">এখনো কোনো পোস্ট তৈরি করোনি। ওপর থেকে প্রথম পোস্টটি সেভ করো!</p>
          ) : (
            <div className="space-y-3">
              {posts.map((post) => (
                <div
                  key={post.id}
                  className="p-5 rounded-xl bg-zinc-900 border border-zinc-800 flex items-start justify-between gap-4"
                >
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-semibold">{post.title || 'শিরোনামহীন পোস্ট'}</h3>
                      <span
                        className={`text-xs px-2 py-0.5 rounded-full ${
                          post.status === 'scheduled'
                            ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                            : 'bg-zinc-800 text-zinc-300'
                        }`}
                      >
                        {post.status === 'scheduled' ? 'Scheduled' : 'Draft'}
                      </span>
                    </div>
                    <p className="text-sm text-zinc-400 whitespace-pre-wrap">{post.base_caption}</p>
                    {post.scheduled_at && (
                      <p className="text-xs text-zinc-500">
                        সময়: {new Date(post.scheduled_at).toLocaleString()}
                      </p>
                    )}
                  </div>
                  <button
                    onClick={() => handleDelete(post.id)}
                    className="p-2 rounded-lg text-zinc-400 hover:text-red-400 hover:bg-zinc-800 transition shrink-0 cursor-pointer"
                    title="ডিলিট করো"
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