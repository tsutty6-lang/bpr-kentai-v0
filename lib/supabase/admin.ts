import 'server-only'
import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { SUPABASE_URL } from '@/lib/env'

let admin: SupabaseClient | null | undefined

export function getAdminClient(): SupabaseClient | null {
  if (admin !== undefined) return admin
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
  admin =
    SUPABASE_URL && serviceKey
      ? createClient(SUPABASE_URL, serviceKey, {
          auth: { persistSession: false, autoRefreshToken: false },
        })
      : null
  return admin
}
