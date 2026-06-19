import { createServiceClient } from '@/lib/supabase/service'
import { notFound } from 'next/navigation'
import Link from 'next/link'

export default async function ManageCafePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const service = createServiceClient()
  const { data: cafe } = await service.from('cafes').select('*').eq('id', id).single()
  if (!cafe) notFound()

  const { count: totalCustomers } = await service
    .from('loyalty_cards').select('*', { count: 'exact', head: true }).eq('cafe_id', id)

  const { count: totalRedemptions } = await service
    .from('redemptions').select('*', { count: 'exact', head: true })

  async function toggleActive() {
    'use server'
    const svc = createServiceClient()
    await svc.from('cafes').update({ is_active: !cafe!.is_active }).eq('id', id)
  }

  return (
    <main className="min-h-screen bg-gray-950 text-white p-6">
      <Link href="/superadmin" className="text-gray-400 text-sm mb-4 block">← All cafes</Link>
      <h1 className="text-xl font-bold mb-1">{cafe.name}</h1>
      <p className="text-gray-400 text-sm mb-6">{cafe.slug}.{process.env.NEXT_PUBLIC_APP_DOMAIN ?? 'stampbucks.app'}</p>

      <div className="grid grid-cols-2 gap-3 mb-6">
        <div className="bg-gray-800 rounded-xl p-3 text-center">
          <div className="text-2xl font-bold">{totalCustomers ?? 0}</div>
          <div className="text-xs text-gray-400">Customers</div>
        </div>
        <div className="bg-gray-800 rounded-xl p-3 text-center">
          <div className="text-2xl font-bold">{totalRedemptions ?? 0}</div>
          <div className="text-xs text-gray-400">Redemptions</div>
        </div>
      </div>

      <form action={toggleActive}>
        <button type="submit"
          className={`w-full py-3 rounded-xl font-semibold ${cafe.is_active ? 'bg-red-800' : 'bg-green-700'}`}>
          {cafe.is_active ? 'Pause cafe' : 'Activate cafe'}
        </button>
      </form>
    </main>
  )
}
