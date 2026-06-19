import { createServiceClient } from '@/lib/supabase/service'
import Link from 'next/link'

export default async function SuperAdminPage() {
  const service = createServiceClient()
  const { data: cafes } = await service
    .from('cafes')
    .select('*')
    .order('created_at', { ascending: false })

  return (
    <main className="min-h-screen bg-gray-950 text-white p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-xl font-bold">All Cafes</h1>
        <Link href="/superadmin/new" className="bg-green-700 px-4 py-2 rounded-xl text-sm font-medium">
          + New Cafe
        </Link>
      </div>
      <div className="flex flex-col gap-2">
        {cafes?.map(cafe => (
          <Link key={cafe.id} href={`/superadmin/${cafe.id}`}
            className="bg-gray-800 rounded-xl p-4 flex justify-between items-center">
            <div>
              <p className="font-medium">{cafe.name}</p>
              <p className="text-sm text-gray-400">{cafe.slug}.{process.env.NEXT_PUBLIC_APP_DOMAIN ?? 'stampbucks.app'}</p>
            </div>
            <span className={`text-xs px-2 py-1 rounded-full ${cafe.is_active ? 'bg-green-700' : 'bg-red-800'}`}>
              {cafe.is_active ? 'Active' : 'Paused'}
            </span>
          </Link>
        ))}
      </div>
    </main>
  )
}
