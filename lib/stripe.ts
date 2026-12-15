import 'server-only'
import Stripe from 'stripe'

let stripe: Stripe | null | undefined

export function getStripe(): Stripe | null {
  if (stripe !== undefined) return stripe
  const key = process.env.STRIPE_SECRET_KEY
  stripe = key ? new Stripe(key) : null
  return stripe
}

export function appOrigin(request: Request) {
  return process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, '') || new URL(request.url).origin
}
