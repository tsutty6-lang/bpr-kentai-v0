import { NextResponse } from 'next/server'
import { getAuthedContext } from '@/lib/auth'
import { PRO_PLAN_NAME, PRO_PRICE_JPY, planFromStatus } from '@/lib/plans'
import { appOrigin, getStripe } from '@/lib/stripe'
import { getAdminClient } from '@/lib/supabase/admin'

export async function POST(request: Request) {
  const ctx = await getAuthedContext(request)
  if (!ctx) return NextResponse.json({ error: 'unauthorized' }, { status: 401 })

  const stripe = getStripe()
  const admin = getAdminClient()
  if (!stripe || !admin) {
    return NextResponse.json({ error: '決済の設定がまだ完了していません' }, { status: 503 })
  }

  const { data: existing, error } = await admin
    .from('subscriptions')
    .select('stripe_customer_id, status')
    .eq('user_id', ctx.user.id)
    .maybeSingle()
  if (error) return NextResponse.json({ error: '決済を開始できませんでした' }, { status: 500 })

  if (planFromStatus(existing?.status) === 'pro') {
    return NextResponse.json({ error: 'すでにプラスプランに加入しています' }, { status: 409 })
  }

  let customerId = existing?.stripe_customer_id
  if (!customerId) {
    const customer = await stripe.customers.create(
      { email: ctx.user.email, metadata: { supabase_user_id: ctx.user.id } },
      { idempotencyKey: `customer-${ctx.user.id}` },
    )
    customerId = customer.id
    const { error: upsertError } = await admin
      .from('subscriptions')
      .upsert({ user_id: ctx.user.id, stripe_customer_id: customerId }, { onConflict: 'user_id' })
    if (upsertError) {
      return NextResponse.json({ error: '決済を開始できませんでした' }, { status: 500 })
    }
  }

  const priceId = process.env.STRIPE_PRICE_ID
  const origin = appOrigin(request)
  const session = await stripe.checkout.sessions.create({
    mode: 'subscription',
    ui_mode: 'hosted_page',
    customer: customerId,
    client_reference_id: ctx.user.id,
    line_items: [
      priceId
        ? { price: priceId, quantity: 1 }
        : {
            quantity: 1,
            price_data: {
              currency: 'jpy',
              unit_amount: PRO_PRICE_JPY,
              recurring: { interval: 'month' },
              product_data: { name: PRO_PLAN_NAME },
            },
          },
    ],
    subscription_data: { metadata: { supabase_user_id: ctx.user.id } },
    success_url: `${origin}/plan?checkout=success`,
    cancel_url: `${origin}/plan?checkout=cancel`,
  })

  return NextResponse.json({ url: session.url })
}
