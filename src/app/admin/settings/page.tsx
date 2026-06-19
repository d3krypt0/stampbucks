'use client'
import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'

export default function AdminSettingsPage() {
  const [name, setName] = useState('')
  const [primaryColor, setPrimaryColor] = useState('#2d6a4f')
  const [secondaryColor, setSecondaryColor] = useState('#52b788')
  const [stampsRequired, setStampsRequired] = useState(10)
  const [rewardName, setRewardName] = useState('Free Coffee')
  const [newPin, setNewPin] = useState('')
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const supabase = createClient()

  useEffect(() => {
    async function load() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return
      const { data: cafe } = await supabase.from('cafes').select('*').eq('owner_id', user.id).single()
      if (cafe) {
        setName(cafe.name); setPrimaryColor(cafe.primary_color)
        setSecondaryColor(cafe.secondary_color); setStampsRequired(cafe.stamps_required)
        setRewardName(cafe.reward_name)
      }
    }
    load()
  }, [])

  async function save() {
    setSaving(true); setMessage('')
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const updates: {
      name: string; primary_color: string; secondary_color: string
      stamps_required: number; reward_name: string; staff_pin_hash?: string
    } = { name, primary_color: primaryColor, secondary_color: secondaryColor, stamps_required: stampsRequired, reward_name: rewardName }

    if (newPin.length === 4) {
      const res = await fetch('/api/admin/hash-pin', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ pin: newPin }),
      })
      if (res.ok) {
        const { hash } = await res.json()
        updates.staff_pin_hash = hash
      }
    }

    const { error } = await supabase.from('cafes').update(updates).eq('owner_id', user.id)
    setMessage(error ? `Error: ${error.message}` : 'Saved!')
    setSaving(false)
  }

  return (
    <main className="min-h-screen bg-gray-950 text-white p-6">
      <h1 className="text-lg font-bold mb-6">Settings</h1>
      <div className="flex flex-col gap-4 max-w-sm">
        <label className="flex flex-col gap-1 text-sm">
          Cafe name
          <input value={name} onChange={e => setName(e.target.value)} className="bg-gray-800 rounded-xl p-3" />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          Reward name
          <input value={rewardName} onChange={e => setRewardName(e.target.value)} className="bg-gray-800 rounded-xl p-3" />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          Stamps required
          <input type="number" min={1} max={20} value={stampsRequired}
            onChange={e => setStampsRequired(Number(e.target.value))} className="bg-gray-800 rounded-xl p-3" />
        </label>
        <div className="flex gap-4">
          <label className="flex flex-col gap-1 text-sm flex-1">
            Primary color
            <input type="color" value={primaryColor} onChange={e => setPrimaryColor(e.target.value)} className="h-12 w-full rounded-xl" />
          </label>
          <label className="flex flex-col gap-1 text-sm flex-1">
            Secondary color
            <input type="color" value={secondaryColor} onChange={e => setSecondaryColor(e.target.value)} className="h-12 w-full rounded-xl" />
          </label>
        </div>
        <label className="flex flex-col gap-1 text-sm">
          New staff PIN (4 digits, leave blank to keep current)
          <input type="password" inputMode="numeric" maxLength={4} value={newPin}
            onChange={e => setNewPin(e.target.value)} className="bg-gray-800 rounded-xl p-3 tracking-widest" />
        </label>
        {message && <p className={message.startsWith('Error') ? 'text-red-400' : 'text-green-400'}>{message}</p>}
        <button onClick={save} disabled={saving} className="bg-green-700 py-3 rounded-xl font-semibold disabled:opacity-50">
          {saving ? 'Saving...' : 'Save changes'}
        </button>
      </div>
    </main>
  )
}
