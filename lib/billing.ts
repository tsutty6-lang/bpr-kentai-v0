import 'server-only'
import type Stripe from 'stripe'
import type { SupabaseClient } from '@supabase/supabase-js'

/** Re-reads the subscription from Stripe so out-of-order webhooks still converge on the latest state. */
export async function syncSubscription(
  stripe: Stripe,
  admin: SupabaseClient,
  subscriptionId: string,
) {
  const subscription = await stripe.subscriptions.retrieve(subscriptionId)
  const customerId =
    typeof subscription.customer === 'string' ? subscription.customer : subscription.customer.id

  const { data: row, error } = await admin
    .from('subscriptions')
    .select('user_id, stripe_subscription_id, status')
    .eq('stripe_customer_id', customerId)
    .maybeSingle()
  if (error) throw error
  if (!row) {
    console.warn('No user mapped to Stripe customer', customerId)
    return
  }

  // Ignore stale events for an older, already-ended subscription when a newer one is tracked.
  const isOtherSubscription =
    row.stripe_subscription_id && row.stripe_subscription_id !== subscription.id
  if (isOtherSubscription && ['active', 'trialing'].includes(row.status) && subscription.status !== 'active') {
    return
  }

  const periodEnd = subscription.items.data[0]?.current_period_end
  const { error: updateError } = await admin
    .from('subscriptions')
    .update({
      stripe_subscription_id: subscription.id,
      status: subscription.status,
      current_period_end: periodEnd ? new Date(periodEnd * 1000).toISOString() : null,
      updated_at: new Date().toISOString(),
    })
    .eq('user_id', row.user_id)
  if (updateError) throw updateError
}
