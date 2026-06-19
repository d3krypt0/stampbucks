import { redirect } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { createServiceClient } from '@/lib/supabase/service'
import { getCafeFromRequest } from '@/lib/cafe-context'
import { StampGrid } from '@/components/stamp-grid'

export default async function CardPage() {
  const cafe = await getCafeFromRequest()
  if (!cafe) return <p className="p-8 text-center">No loyalty program found at this address.</p>

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/join')

  const service = createServiceClient()
  const { data: card } = await service
    .from('loyalty_cards')
    .select('*')
    .eq('customer_id', user.id)
    .eq('cafe_id', cafe.id)
    .single()

  const stampCount = card?.stamp_count ?? 0
  const isFull = stampCount >= cafe.stamps_required

  return (
    <main className="min-h-screen card-bg flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-sm text-white">
        {cafe.logo_url && <img src={cafe.logo_url} alt={cafe.name} className="h-12 mb-4" />}
        <h1 className="text-xl font-bold">{cafe.name}</h1>
        <p className="text-sm opacity-60 mb-6">Collect {cafe.stamps_required} stamps for {cafe.reward_name}</p>

        <div className="bg-white/10 rounded-2xl p-5 mb-4">
          <StampGrid
            stampCount={stampCount}
            stampsRequired={cafe.stamps_required}
            primaryColor={cafe.primary_color}
            secondaryColor={cafe.secondary_color}
          />
          <p className="text-center text-sm opacity-70 mt-3">
            {stampCount} / {cafe.stamps_required}
          </p>
        </div>

        {isFull ? (
          <Link
            href="/redeem"
            className="block w-full text-center py-3 rounded-xl font-bold"
            style={{ background: '#facc15', color: '#1a1a1a' }}
          >
            🎁 Redeem {cafe.reward_name}
          </Link>
        ) : (
          <div className="w-full text-center py-3 rounded-xl opacity-40 border border-white/30 text-sm">
            🎁 Redeem ({cafe.stamps_required - stampCount} more to go)
          </div>
        )}
      </div>
    </main>
  )
}
