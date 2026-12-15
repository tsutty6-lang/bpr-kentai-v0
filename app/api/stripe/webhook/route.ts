import { NextResponse } from 'next/server'
import type Stripe from 'stripe'
import { syncSubscription } from '@/lib/billing'
import { getStripe } from '@/lib/stripe'
import { getAdminClient } from '@/lib/supabase/admin'

const SUBSCRIPTION_EVENTS = new Set([
  'customer.subscription.created',
  'customer.subscription.updated',
  'customer.subscription.deleted',
  'customer.subscription.paused',
  'customer.subscription.resumed',
])

export async function POST(request: Request) {
  const stripe = getStripe()
  const admin = getAdminClient()
  const secret = process.env.STRIPE_WEBHOOK_SECRET
  if (!stripe || !admin || !secret) {
    return NextResponse.json({ error: 'not_configured' }, { status: 503 })
  }

  const signature = request.headers.get('stripe-signature')
  if (!signature) return NextResponse.json({ error: 'missing_signature' }, { status: 400 })

  let event: Stripe.Event
  try {
    event = stripe.webhooks.constructEvent(await request.text(), signature, secret)
  } catch {
    return NextResponse.json({ error: 'invalid_signature' }, { status: 400 })
  }

  try {
    if (SUBSCRIPTION_EVENTS.has(event.type)) {
      const subscription = event.data.object as Stripe.Subscription
      await syncSubscription(stripe, admin, subscription.id)
    } else if (event.type === 'checkout.session.completed') {
      const session = event.data.object as Stripe.Checkout.Session
      if (session.mode === 'subscription' && typeof session.subscription === 'string') {
        await syncSubscription(stripe, admin, session.subscription)
      }
    }
  } catch (err) {
    console.error('Webhook handling failed', event.type, err)
    return NextResponse.json({ error: 'handler_failed' }, { status: 500 })
  }

  return NextResponse.json({ received: true })
}
