'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { createClient } from '../../lib/supabase'
import { ArrowLeft, FolderOpen, Plus, Trash2, Image as ImageIcon, Video, Music, FileText } from 'lucide-react'

type MediaAsset = {
  id: string
  file_url: string
  media_type: 'image' | 'video' | 'audio' | 'document'
  created_at: string
}

export default function MediaPage() {
  const [workspaceId, setWorkspaceId] = useState<string | null>(null)
  const [userId, setUserId] = useState<string | null>(null)
  const [assets, setAssets] = useState<MediaAsset[]>([])
  const [fileUrl, setFileUrl] = useState('')
  const [mediaType, setMediaType] = useState<'image' | 'video' | 'audio' | 'document'>('image')
  const [saving, setSaving] = useState(false)
  const [msg, setMsg] = useState<string | null>(null)

  const loadAssets = async () => {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    setUserId(user.id)

    const { data: ws } = await supabase.from('workspaces').select('id').limit(1).single()
    if (!ws) return
    setWorkspaceId(ws.id)

    const { data } = await supabase
      .from('media_assets')
      .select('id, file_url, media_type, created_at')
      .eq('workspace_id', ws.id)
      .order('created_at', { ascending: false })
    setAssets((data as MediaAsset[]) ?? [])
  }

  useEffect(() => {
    loadAssets()
  }, [])

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!workspaceId || !userId) {
      setMsg('আগে লগইন করো।')
      return
    }
    setSaving(true)
    setMsg(null)

    const supabase = createClient()
    const { error } = await supabase.from('media_assets').insert({
      workspace_id: workspaceId,
      uploaded_by: userId,
      file_url: fileUrl.trim(),
      media_type: mediaType,
    })

    if (error) {
      setMsg(`সমস্যা হয়েছে: ${error.message}`)
    } else {
      setFileUrl('')
      setMsg('মিডিয়া লাইব্রেরিতে যুক্ত হয়েছে!')
      await loadAssets()
    }
    setSaving(false)
  }

  const handleDelete = async (id: string) => {
    const supabase = createClient()
    await supabase.from('media_assets').delete().eq('id', id)
    await loadAssets()
  }

  const getIcon = (type: MediaAsset['media_type']) => {
    if (type === 'image') return <ImageIcon className="w-5 h-5 text-pink-400" />
    if (type === 'video') return <Video className="w-5 h-5 text-red-400" />
    if (type === 'audio') return <Music className="w-5 h-5 text-cyan-400" />
    return <FileText className="w-5 h-5 text-amber-400" />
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
            <FolderOpen className="w-6 h-6 text-indigo-400" />
            Media Library
          </h1>
          <p className="text-sm text-zinc-400 mt-1">
            সব ভিডিও, ছবি, অডিও ও ডকুমেন্ট লিংক এক জায়গায় সাজিয়ে রাখো।
          </p>
        </div>

        <form
          onSubmit={handleAdd}
          className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-sm text-zinc-300 mb-1">ফাইল বা মিডিয়া লিংক (URL)</label>
              <input
                type="url"
                required
                value={fileUrl}
                onChange={(e) => setFileUrl(e.target.value)}
                placeholder="https://example.com/thumbnail.jpg"
                className="w-full px-3.5 py-2.5 rounded-lg bg-zinc-950 border border-zinc-800 focus:border-indigo-500 outline-none text-sm"
              />
            </div>

            <div>
              <label className="block text-sm text-zinc-300 mb-1">ফাইলের ধরন</label>
              <select
                value={mediaType}
                onChange={(e) => setMediaType(e.target.value as MediaAsset['media_type'])}
                className="w-full px-3.5 py-2.5 rounded-lg bg-zinc-950 border border-zinc-800 focus:border-indigo-500 outline-none text-sm"
              >
                <option value="image">Image (ছবি / থাম্বনেইল)</option>
                <option value="video">Video</option>
                <option value="audio">Audio</option>
                <option value="document">Document</option>
              </select>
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
            {saving ? 'যুক্ত হচ্ছে...' : 'লাইব্রেরিতে যুক্ত করো'}
          </button>
        </form>

        <section className="space-y-3">
          <h2 className="font-semibold">সংরক্ষিত মিডিয়া ({assets.length})</h2>
          {assets.length === 0 ? (
            <p className="text-sm text-zinc-400">এখনো কোনো মিডিয়া যুক্ত করোনি।</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {assets.map((asset) => (
                <div
                  key={asset.id}
                  className="p-4 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {getIcon(asset.media_type)}
                    <div className="min-w-0">
                      <a
                        href={asset.file_url}
                        target="_blank"
                        rel="noreferrer"
                        className="text-sm font-medium text-indigo-400 hover:underline truncate block"
                      >
                        {asset.file_url}
                      </a>
                      <p className="text-xs text-zinc-500 uppercase">{asset.media_type}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => handleDelete(asset.id)}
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