import { NextResponse } from 'next/server'
import { getAuthedContext } from '@/lib/auth'
import { getAccount } from '@/lib/diary'

export async function GET(request: Request) {
  const ctx = await getAuthedContext(request)
  if (!ctx) return NextResponse.json({ error: 'unauthorized' }, { status: 401 })

  const account = await getAccount(ctx.supabase, ctx.user.id)
  return NextResponse.json({ email: ctx.user.email, account })
}
