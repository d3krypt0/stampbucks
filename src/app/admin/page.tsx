import { redirect } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { createServiceClient } from '@/lib/supabase/service'
import { getCafeFromRequest } from '@/lib/cafe-context'

export default async function AdminPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/admin/login')

  const cafe = await getCafeFromRequest()
  if (!cafe || cafe.owner_id !== user.id) redirect('/admin/login')

  const service = createServiceClient()
  const today = new Date().toISOString().split('T')[0]

  const { count: stampsToday } = await service
    .from('stamp_tokens')
    .select('*', { count: 'exact', head: true })
    .eq('cafe_id', cafe.id)
    .gte('used_at', `${today}T00:00:00Z`)

  const { count: totalCustomers } = await service
    .from('loyalty_cards')
    .select('*', { count: 'exact', head: true })
    .eq('cafe_id', cafe.id)

  const { count: totalRedemptions } = await service
    .from('redemptions')
    .select('*', { count: 'exact', head: true })
    .eq('loyalty_card_id', cafe.id)

  return (
    <main className="min-h-screen bg-gray-950 text-white p-6">
      <h1 className="text-xl font-bold mb-1">{cafe.name}</h1>
      <p className="text-gray-400 text-sm mb-6">Admin Dashboard</p>

      <div className="grid grid-cols-3 gap-3 mb-6">
        {[
          { label: 'Stamps today', value: stampsToday ?? 0 },
          { label: 'Redemptions', value: totalRedemptions ?? 0 },
          { label: 'Customers', value: totalCustomers ?? 0 },
        ].map(({ label, value }) => (
          <div key={label} className="bg-gray-800 rounded-xl p-3 text-center">
            <div className="text-2xl font-bold">{value}</div>
            <div className="text-xs text-gray-400 mt-1">{label}</div>
          </div>
        ))}
      </div>

      <nav className="flex flex-col gap-2">
        {[
          { href: '/admin/stamp', label: '+ Add Stamp', color: 'bg-green-700' },
          { href: '/admin/redeem', label: '🎁 Scan Redemption', color: 'bg-yellow-600' },
          { href: '/admin/settings', label: '⚙ Settings', color: 'bg-gray-700' },
        ].map(({ href, label, color }) => (
          <Link key={href} href={href} className={`${color} rounded-xl py-3 px-4 font-medium`}>{label}</Link>
        ))}
      </nav>
    </main>
  )
}
