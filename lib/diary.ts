import 'server-only'
import type { SupabaseClient } from '@supabase/supabase-js'
import { generateDiaryComment, isAiConfigured } from '@/lib/ai'
import { currentPeriodJst, limitForPlan, planFromStatus, type Plan } from '@/lib/plans'
import { getAdminClient } from '@/lib/supabase/admin'

export type Entry = {
  id: string
  body: string
  ai_comment: string | null
  created_at: string
}

export type Account = {
  plan: Plan
  used: number
  limit: number
  subscriptionStatus: string
  currentPeriodEnd: string | null
}

export type CommentStatus = 'commented' | 'quota_exceeded' | 'ai_unavailable' | 'ai_error'

export async function listEntries(supabase: SupabaseClient, limit = 30) {
  const { data, error } = await supabase
    .from('entries')
    .select('id, body, ai_comment, created_at')
    .order('created_at', { ascending: false })
    .limit(limit)
  if (error) throw error
  return (data ?? []) as Entry[]
}

export async function getAccount(supabase: SupabaseClient, userId: string): Promise<Account> {
  const [{ data: sub }, { data: usage }] = await Promise.all([
    supabase
      .from('subscriptions')
      .select('status, current_period_end')
      .eq('user_id', userId)
      .maybeSingle(),
    supabase
      .from('ai_usage')
      .select('used')
      .eq('user_id', userId)
      .eq('period', currentPeriodJst())
      .maybeSingle(),
  ])
  const plan = planFromStatus(sub?.status)
  return {
    plan,
    used: usage?.used ?? 0,
    limit: limitForPlan(plan),
    subscriptionStatus: sub?.status ?? 'none',
    currentPeriodEnd: sub?.current_period_end ?? null,
  }
}

export async function createEntryWithComment(
  supabase: SupabaseClient,
  userId: string,
  body: string,
): Promise<{ entry: Entry; commentStatus: CommentStatus }> {
  const { data, error } = await supabase
    .from('entries')
    .insert({ body })
    .select('id, body, ai_comment, created_at')
    .single()
  if (error) throw error
  const entry = data as Entry

  const admin = getAdminClient()
  if (!admin || !isAiConfigured()) return { entry, commentStatus: 'ai_unavailable' }

  const { plan } = await getAccount(supabase, userId)
  const { data: allowed, error: quotaError } = await admin.rpc('consume_ai_credit', {
    p_user_id: userId,
    p_limit: limitForPlan(plan),
  })
  if (quotaError) {
    console.error('consume_ai_credit failed', quotaError.message)
    return { entry, commentStatus: 'ai_error' }
  }
  if (!allowed) return { entry, commentStatus: 'quota_exceeded' }

  try {
    const comment = await generateDiaryComment(body)
    const { error: updateError } = await admin
      .from('entries')
      .update({ ai_comment: comment })
      .eq('id', entry.id)
      .eq('user_id', userId)
    if (updateError) throw updateError
    return { entry: { ...entry, ai_comment: comment }, commentStatus: 'commented' }
  } catch (err) {
    console.error('AI comment failed', err instanceof Error ? err.message : err)
    await admin.rpc('refund_ai_credit', { p_user_id: userId })
    return { entry, commentStatus: 'ai_error' }
  }
}
