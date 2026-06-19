'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'

export default function NewCafePage() {
  const router = useRouter()
  const [cafeName, setCafeName] = useState('')
  const [slug, setSlug] = useState('')
  const [ownerEmail, setOwnerEmail] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  async function create() {
    setSaving(true); setError('')
    const res = await fetch('/api/superadmin/create-cafe', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ cafeName, slug, ownerEmail }),
    })
    const data = await res.json()
    if (!res.ok) { setError(data.error); setSaving(false); return }
    router.push('/superadmin')
  }

  return (
    <main className="min-h-screen bg-gray-950 text-white p-6">
      <h1 className="text-xl font-bold mb-6">New Cafe</h1>
      <div className="flex flex-col gap-4 max-w-sm">
        <label className="flex flex-col gap-1 text-sm">
          Cafe name
          <input value={cafeName} onChange={e => setCafeName(e.target.value)} className="bg-gray-800 rounded-xl p-3" />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          Subdomain slug (e.g. <code>javahut</code>)
          <input value={slug} onChange={e => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''))}
            className="bg-gray-800 rounded-xl p-3" placeholder="javahut" />
          <span className="text-xs text-gray-500">{slug || 'slug'}.{process.env.NEXT_PUBLIC_APP_DOMAIN ?? 'stampbucks.app'}</span>
        </label>
        <label className="flex flex-col gap-1 text-sm">
          Owner email (gets invite)
          <input type="email" value={ownerEmail} onChange={e => setOwnerEmail(e.target.value)} className="bg-gray-800 rounded-xl p-3" />
        </label>
        {error && <p className="text-red-400 text-sm">{error}</p>}
        <button onClick={create} disabled={saving || !cafeName || !slug || !ownerEmail}
          className="bg-green-700 py-3 rounded-xl font-semibold disabled:opacity-50">
          {saving ? 'Creating...' : 'Create cafe + invite owner'}
        </button>
      </div>
    </main>
  )
}
