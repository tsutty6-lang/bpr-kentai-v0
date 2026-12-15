import { NextResponse } from 'next/server'
import { getAuthedContext } from '@/lib/auth'
import { appOrigin, getStripe } from '@/lib/stripe'

export async function POST(request: Request) {
  const ctx = await getAuthedContext(request)
  if (!ctx) return NextResponse.json({ error: 'unauthorized' }, { status: 401 })

  const stripe = getStripe()
  if (!stripe) {
    return NextResponse.json({ error: '決済の設定がまだ完了していません' }, { status: 503 })
  }

  const { data } = await ctx.supabase
    .from('subscriptions')
    .select('stripe_customer_id')
    .eq('user_id', ctx.user.id)
    .maybeSingle()
  if (!data?.stripe_customer_id) {
    return NextResponse.json({ error: '加入中のプランがありません' }, { status: 404 })
  }

  const session = await stripe.billingPortal.sessions.create({
    customer: data.stripe_customer_id,
    return_url: `${appOrigin(request)}/plan`,
  })
  return NextResponse.json({ url: session.url })
}
