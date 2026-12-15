import 'server-only'
import { createClient as createSupabaseClient, type SupabaseClient, type User } from '@supabase/supabase-js'
import { SUPABASE_ANON_KEY, SUPABASE_URL, isSupabaseConfigured } from '@/lib/env'
import { createClient as createCookieClient } from '@/lib/supabase/server'

export type AuthedContext = { supabase: SupabaseClient; user: User }

/**
 * Web uses the session cookie; the Expo app sends `Authorization: Bearer <access_token>`.
 * Either way the returned client acts as the user, so RLS applies.
 */
export async function getAuthedContext(request: Request): Promise<AuthedContext | null> {
  if (!isSupabaseConfigured) return null

  const header = request.headers.get('authorization')
  if (header?.toLowerCase().startsWith('bearer ')) {
    const token = header.slice(7).trim()
    if (!token) return null
    const supabase = createSupabaseClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      global: { headers: { Authorization: `Bearer ${token}` } },
      auth: { persistSession: false, autoRefreshToken: false },
    })
    const { data, error } = await supabase.auth.getUser(token)
    if (error || !data.user) return null
    return { supabase, user: data.user }
  }

  const supabase = await createCookieClient()
  const { data, error } = await supabase.auth.getUser()
  if (error || !data.user) return null
  return { supabase, user: data.user }
}
