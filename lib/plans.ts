export const FREE_MONTHLY_LIMIT = 5
export const PRO_MONTHLY_LIMIT = 100
export const PRO_PRICE_JPY = 500
export const PRO_PLAN_NAME = 'ひとこと日記 プラス'

export const ACTIVE_SUBSCRIPTION_STATUSES = ['active', 'trialing'] as const

export type Plan = 'free' | 'pro'

export function planFromStatus(status: string | null | undefined): Plan {
  return status && (ACTIVE_SUBSCRIPTION_STATUSES as readonly string[]).includes(status)
    ? 'pro'
    : 'free'
}

export function limitForPlan(plan: Plan) {
  return plan === 'pro' ? PRO_MONTHLY_LIMIT : FREE_MONTHLY_LIMIT
}

export function currentPeriodJst(date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Tokyo',
    year: 'numeric',
    month: '2-digit',
  }).formatToParts(date)
  const year = parts.find((p) => p.type === 'year')?.value
  const month = parts.find((p) => p.type === 'month')?.value
  return `${year}-${month}`
}
